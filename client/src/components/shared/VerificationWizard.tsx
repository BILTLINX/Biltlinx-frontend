"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useRef, useState, type DragEvent } from "react";
import { CenteredDialog } from "@/components/shared/CenteredDialog";
import { SelectField } from "@/components/shared/SelectField";
import { VerificationStatusPill } from "@/components/shared/VerificationStatusPill";
import { VerifyConfirmationDialog } from "@/components/shared/VerifyConfirmationDialog";
import { useSession } from "@/context/SessionContext";
import { useMyProperties } from "@/hooks/useProperties";
import { notifyError } from "@/lib/errors";
import { describeVerification, kindOf, VERIFICATION_KINDS, type EvidenceNeed } from "@/lib/verification-flow";
import { latestByType, listVerifications, refreshVerifications, submitVerification, uploadEvidence, type VerificationType } from "@/lib/verification-api";
import { cn } from "@/lib/utils";
import type { EvidenceRequest } from "@/types/api/schema";

const BUTTON = "whitespace-nowrap rounded-lg border px-4 py-2.5 text-sm font-medium leading-[1.4] disabled:cursor-not-allowed disabled:opacity-50";
const LABEL = "text-[13px] font-semibold leading-[1.4] text-[#0f172a]";

interface Sent {
  evidence: EvidenceRequest;
  size: number;
}

const formatSize = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

/** One document the check needs: a drop zone until a file is added, then the file with a way to remove it. */
function EvidenceSlot({ need, sent, busy, onPick, onRemove }: { need: EvidenceNeed; sent?: Sent; busy: boolean; onPick: (file: File) => void; onRemove: () => void }) {
  const input = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  if (sent) {
    return (
      <div className="flex items-center gap-2.5 rounded-[10px] border border-[#e2e8f0] bg-white px-3 py-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-[#eff5ff]">
          <Image src="/icons/manage-verify-file.svg" alt="" width={18} height={18} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.4]">
          <span className="text-[13px] font-semibold text-[#0f172a]">{need.label}</span>
          <span className="truncate text-xs text-[#15803d]">
            {sent.evidence.name}  ·  {formatSize(sent.size)}  ·  Uploaded
          </span>
        </span>
        <button type="button" onClick={onRemove} className="shrink-0 text-xs font-medium text-[#64748b] hover:text-[#0f172a]">
          Remove
        </button>
      </div>
    );
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) onPick(file);
  }

  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        aria-label={need.label}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onPick(file);
        }}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={drop}
        className={cn("flex flex-col items-center gap-1 rounded-[10px] border border-dashed p-4 text-center leading-[1.4] disabled:opacity-60", dragging ? "border-[#1465e6] bg-[#eff5ff]" : "border-[#cbd5e1] bg-[#f8fafc]")}
      >
        <span className="text-[13px] font-semibold text-[#0f172a]">
          {need.label}
          {need.optional && "  (optional)"}
        </span>
        <span className="text-xs text-[#64748b]">{busy ? "Uploading…" : "Drop a file or browse. PDF, JPG or PNG, up to 10 MB."}</span>
      </button>
    </>
  );
}

interface VerificationWizardProps {
  /** The check to start on, when it was picked from a row. */
  initialType?: VerificationType;
  onClose: () => void;
}

/** Send something for verification, in three steps (Figma nodes 1755:59329, 1755:59471, 1755:59594 and 1858:62645): choose what, add the documents, check and send. The documents go to the verification service; only a reviewer opens them. */
export function VerificationWizard({ initialType, onClose }: VerificationWizardProps) {
  const queryClient = useQueryClient();
  const { user } = useSession();
  const verifications = useQuery({ queryKey: ["verifications"], queryFn: listVerifications });
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [type, setType] = useState<VerificationType | null>(initialType ?? null);
  const [subjectId, setSubjectId] = useState("");
  const [sent, setSent] = useState<Record<number, Sent>>({});
  const [uploading, setUploading] = useState<number | null>(null);
  const [declared, setDeclared] = useState(false);
  const [done, setDone] = useState<{ type: VerificationType; property: string } | null>(null);

  const kind = type ? kindOf(type) : undefined;
  const isProperty = type === "PropertyAuthority";
  const properties = useMyProperties({}, isProperty);
  const propertyOptions = properties.items.map((property) => ({ value: property.propertyId, label: property.name ?? "Untitled listing" }));
  // The first listing is chosen until another is, as in the design.
  const chosenProperty = subjectId || propertyOptions[0]?.value || "";
  const propertyName = propertyOptions.find((option) => option.value === chosenProperty)?.label ?? "";
  const identityApproved = latestByType(verifications.data ?? [], "Identity")?.status === "Verified";
  const files = kind ? kind.needs.flatMap((need, index) => (sent[index] ? [sent[index].evidence] : [])) : [];
  const ready = kind ? kind.needs.every((need, index) => need.optional || sent[index]) && (!isProperty || chosenProperty !== "") : false;

  function choose(next: VerificationType) {
    if (next === type) return;
    setType(next);
    setSent({});
    setSubjectId("");
    setDeclared(false);
  }

  const upload = useMutation({
    mutationFn: ({ index, file }: { index: number; file: File }) => uploadEvidence(file, (kind as NonNullable<typeof kind>).needs[index].classification).then((evidence) => ({ index, evidence, size: file.size })),
    onMutate: ({ index }) => setUploading(index),
    onSuccess: ({ index, evidence, size }) => setSent((current) => ({ ...current, [index]: { evidence, size } })),
    onError: (error) => notifyError(error, "The file could not be uploaded."),
    onSettled: () => setUploading(null),
  });

  const submit = useMutation({
    mutationFn: () => submitVerification({ type: type as string, subjectId: isProperty ? chosenProperty : undefined, title: isProperty ? propertyName : undefined, declarationAccepted: declared, evidence: files }),
    onSuccess: () => {
      refreshVerifications(queryClient);
      setDone({ type: type as VerificationType, property: propertyName });
    },
    onError: (error) => notifyError(error, "The verification could not be submitted."),
  });

  if (done) {
    const sentKind = kindOf(done.type);
    const another = { label: done.type === "PropertyAuthority" ? "Verify another listing" : "Verify something else", onClick: () => { setDone(null); setStep(1); setType(null); setSent({}); setSubjectId(""); setDeclared(false); } };
    return (
      <VerifyConfirmationDialog
        title="Sent for review"
        message={done.type === "PropertyAuthority" ? `We will check your documents for ${done.property} within 2 working days and let you know. Your listing stays live while we check.` : `We will check your ${sentKind?.title.toLowerCase()} documents within 2 working days and let you know.`}
        status="Status: In review"
        onDone={onClose}
        another={another}
      />
    );
  }

  const header = step === 1 ? "What do you want verified?" : step === 2 ? `Add evidence for ${kind?.title.toLowerCase()}` : "Check and send";
  const summary: [string, string][] = [
    ["Verifying", kind?.title ?? ""],
    ...(isProperty ? [["Property", propertyName] as [string, string]] : []),
    ["Documents", files.map((file) => file.name).join(", ")],
    ["Name on file", user ? `${user.username}${identityApproved ? " (verified)" : ""}` : ""],
  ];

  return (
    <CenteredDialog open onClose={onClose} labelledBy="verification-wizard-title" className="max-w-[560px]">
      <div className="flex items-start gap-3 pb-4 pl-6 pr-5 pt-5 leading-[1.4]">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-xs font-semibold text-[#1465e6]">Step {step} of 3</p>
          <h2 id="verification-wizard-title" className="text-lg font-bold text-[#0f172a]">
            {header}
          </h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="shrink-0 text-base font-medium text-[#64748b] hover:text-[#0f172a]">
          ✕
        </button>
      </div>

      <div className="flex gap-1.5 px-6" aria-hidden>
        {[1, 2, 3].map((n) => (
          <span key={n} className={cn("h-1 flex-1 rounded-sm", n <= step ? "bg-[#1465e6]" : "bg-[#e2e8f0]")} />
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-6 py-5">
        {step === 1 && (
          <>
            <div role="radiogroup" aria-label="What do you want verified?" className="flex flex-col gap-3">
              {VERIFICATION_KINDS.map((option) => {
                const standing = describeVerification(latestByType(verifications.data ?? [], option.type), option.hint);
                // One check of each kind at a time, except property, which is one per listing.
                const locked = option.type !== "PropertyAuthority" && standing.standing !== "none" && standing.flow !== "start";
                const selected = option.type === type;
                return (
                  <button
                    key={option.type}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={locked}
                    onClick={() => choose(option.type)}
                    className={cn("flex items-center gap-3 rounded-xl px-4 py-3.5 text-left", selected ? "border-[1.5px] border-[#1465e6] bg-[#eff6ff]" : "border border-[#e2e8f0] bg-white", locked ? "cursor-default" : "hover:border-[#cbd5e1]")}
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#eff5ff]">
                      <Image src={`/icons/manage-verify-${option.icon}.svg`} alt="" width={20} height={20} />
                    </span>
                    <span className={cn("flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.4]", locked && "text-[#64748b]")}>
                      <span className={cn("text-sm font-semibold", locked ? "text-[#64748b]" : "text-[#0f172a]")}>{option.title}</span>
                      <span className="text-xs text-[#64748b]">{locked ? (option.type === "Identity" && standing.standing === "approved" ? "Checked. Needed before the others." : standing.note) : option.choice}</span>
                    </span>
                    {locked ? <VerificationStatusPill standing={standing.standing} label={standing.label} className="shrink-0" /> : <Image src={`/icons/manage-pay-radio-${selected ? "on" : "off"}.svg`} alt="" width={18} height={18} className="shrink-0" />}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#64748b]">Free. Most checks take 2 working days. You can track each one on this page.</p>
          </>
        )}

        {step === 2 && kind && (
          <>
            {isProperty && (
              <div className="flex flex-col gap-1.5">
                <p className={LABEL}>Which property?</p>
                {properties.isPending ? (
                  <p className="text-xs text-[#64748b]">Loading your listings…</p>
                ) : propertyOptions.length === 0 ? (
                  <p className="rounded-[10px] bg-[#f8fafc] px-3 py-2.5 text-xs text-[#64748b]">You have no listings yet. Post a property first, then come back to verify it.</p>
                ) : (
                  <SelectField value={chosenProperty} onChange={setSubjectId} aria-label="Which property?" options={propertyOptions} className="h-10 rounded-[10px] font-medium" />
                )}
              </div>
            )}
            <div className="flex flex-col gap-2">
              <p className={LABEL}>What we need</p>
              <p className="text-xs text-[#64748b]">{kind.evidenceHint}</p>
              {kind.needs.map((need, index) => (
                <EvidenceSlot
                  key={need.label}
                  need={need}
                  sent={sent[index]}
                  busy={uploading === index}
                  onPick={(file) => upload.mutate({ index, file })}
                  onRemove={() => setSent((current) => Object.fromEntries(Object.entries(current).filter(([key]) => Number(key) !== index)))}
                />
              ))}
            </div>
            <p className="rounded-[10px] bg-[#fffbeb] px-3 py-2.5 text-xs leading-[18px] text-[#92400e]">
              The name on the document should match {identityApproved ? "your verified name" : "your name"}
              {user ? `, ${user.username}` : ""}.{isProperty && " If the property is in another name, add a signed letter of authority."}
            </p>
          </>
        )}

        {step === 3 && kind && (
          <>
            <dl className="flex flex-col overflow-hidden rounded-xl border border-[#e2e8f0] text-[13px] leading-[1.4]">
              {summary.map(([label, value]) => (
                <div key={label} className="flex gap-3 border-t border-[#e2e8f0] px-3.5 py-2.5 first:border-t-0">
                  <dt className="w-[120px] shrink-0 text-[#64748b]">{label}</dt>
                  <dd className="min-w-0 flex-1 break-words font-semibold text-[#0f172a]">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-col gap-1.5">
              <p className={LABEL}>What happens next</p>
              {["A reviewer checks your documents, usually within 2 working days.", "We tell you when it is approved, or what to fix if it is not.", kind.outcome].map((line, index) => (
                <p key={line} className="whitespace-pre-wrap text-xs text-[#475569]">{`${index + 1}.  ${line}`}</p>
              ))}
            </div>
            <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-[18px] text-[#475569]">
              <input type="checkbox" checked={declared} onChange={(event) => setDeclared(event.target.checked)} className="size-[18px] shrink-0 accent-[#1465e6]" />
              These documents are real and I have the right to share them. BiltLinx only uses them for this check.
            </label>
          </>
        )}
      </div>

      <div className="flex justify-end gap-2.5 border-t border-[#e2e8f0] bg-[#f8fafc] px-6 py-4">
        <button type="button" onClick={step === 1 ? onClose : () => setStep((step - 1) as 1 | 2)} className={cn(BUTTON, "border-[#e2e8f0] bg-white text-[#0f172a] hover:bg-gray-50")}>
          {step === 1 ? "Cancel" : "Back"}
        </button>
        {step < 3 ? (
          <button type="button" disabled={step === 1 ? !type : !ready || upload.isPending} onClick={() => setStep((step + 1) as 2 | 3)} className={cn(BUTTON, "border-[#1465e6] bg-[#1465e6] text-white enabled:hover:opacity-90")}>
            Continue
          </button>
        ) : (
          <button type="button" disabled={!declared || submit.isPending} onClick={() => submit.mutate()} className={cn(BUTTON, "border-[#1465e6] bg-[#1465e6] text-white enabled:hover:opacity-90")}>
            {submit.isPending ? "Sending…" : "Send for review"}
          </button>
        )}
      </div>
    </CenteredDialog>
  );
}
