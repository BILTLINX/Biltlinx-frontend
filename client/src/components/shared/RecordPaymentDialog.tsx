"use client";

import Image from "next/image";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { showSuccessToast } from "@/components/shared/AppToast";
import { CenteredDialog } from "@/components/shared/CenteredDialog";
import { DatePickerField } from "@/components/shared/ViewingSlotPickers";
import { addPayment, recordPayment } from "@/hooks/usePaymentRecords";
import type { PaymentRecord } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

const METHODS = ["Bank transfer", "Mobile money", "Cash"] as const;
const PROOF_TYPES = ["image/jpeg", "image/png", "application/pdf"];
const PROOF_MAX_BYTES = 10 * 1024 * 1024;
const INPUT = "w-full rounded-lg border border-[#e2e8f0] bg-white px-3 py-[11px] text-sm leading-[18px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-brand-900 focus:outline-none";
const BUTTON = "whitespace-nowrap rounded-lg border px-4 py-2.5 text-sm font-medium leading-[1.4]";

/** Today as yyyy-mm-dd, in the reader's own time zone. */
const todayKey = () => new Date().toLocaleDateString("en-CA");

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[13px] font-medium leading-[1.4] text-[#334155]">{label}</span>
      {children}
      {error ? <span className="text-xs text-[#dc2626]">{error}</span> : hint && <span className="text-xs text-[#64748a]">{hint}</span>}
    </div>
  );
}

interface RecordPaymentDialogProps {
  /** The listed payment being recorded or fixed. Without one, you say who you paid and what for. */
  record?: PaymentRecord;
  onClose: () => void;
  onSent?: () => void;
}

/** "Record your payment" (Figma node 1757:60184): how, when and with what proof you paid someone directly, sent to them to confirm. */
export function RecordPaymentDialog({ record, onClose, onSent }: RecordPaymentDialogProps) {
  // A turned-down payment starts from what was sent, so only the wrong part has to be changed.
  const fixing = record?.status === "rejected";
  const [method, setMethod] = useState<(typeof METHODS)[number]>(() => METHODS.find((option) => record?.paidWith?.method.startsWith(option)) ?? "Mobile money");
  const [amount, setAmount] = useState(record?.amount.toLocaleString("en-US") ?? "");
  const [date, setDate] = useState(() => (fixing ? new Date(record.date).toLocaleDateString("en-CA") : todayKey()));
  const [reference, setReference] = useState((fixing && record.paidWith?.reference) || "");
  const [who, setWho] = useState("");
  const [what, setWhat] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [proofError, setProofError] = useState("");
  const [note, setNote] = useState("");
  const [dragging, setDragging] = useState(false);
  const [tried, setTried] = useState(false);
  const fileInput = useRef<HTMLInputElement | null>(null);

  const payee = record ? (record.payee ?? "them") : who.trim();
  const firstName = payee.split(" ")[0] || "They";
  // Cash leaves no transaction to point to, so the reference and proof are only asked for the other two.
  const needsProof = method !== "Cash";
  const paid = Number(amount.replace(/,/g, ""));
  const errors = {
    who: record || payee ? "" : "Enter who you paid.",
    what: record || what.trim() ? "" : "Enter what the payment was for.",
    amount: paid > 0 ? "" : "Enter the amount you paid.",
    date: date > todayKey() ? "The date can’t be in the future." : "",
    reference: needsProof && !reference.trim() ? "Enter the reference or transaction ID." : "",
    proof: needsProof && !proof ? "Add a screenshot, photo or PDF of the receipt." : "",
  };
  const shown = (key: keyof typeof errors) => (tried ? errors[key] : "");

  function pick(file: File | undefined) {
    if (!file) return;
    if (!PROOF_TYPES.includes(file.type)) return setProofError("Use a JPG, PNG or PDF file.");
    if (file.size > PROOF_MAX_BYTES) return setProofError("That file is over 10 MB. Choose a smaller one.");
    setProofError("");
    setProof(file);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setTried(true);
    if (Object.values(errors).some(Boolean)) return;
    const sent = { paidWith: { method, reference: reference.trim() || "None" }, amount: paid, date: new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) };
    if (record) recordPayment(record.id, sent);
    else addPayment({ ...sent, payee, title: what.trim() });
    showSuccessToast(`Sent to ${payee} to confirm`);
    onClose();
    onSent?.();
  }

  return (
    <CenteredDialog open onClose={onClose} labelledBy="record-payment-title" className="max-w-[560px]" fit>
      <form onSubmit={submit} noValidate className="flex flex-col">
        <div className="flex flex-col gap-1 px-6 pb-2 pt-6">
          <h2 id="record-payment-title" className="text-xl font-bold leading-[1.3] text-[#0f172a]">
            {fixing ? "Fix your payment" : "Record your payment"}
          </h2>
          <p className="text-[13px] leading-[19px] text-[#64748a]">
            {record ? `${record.title} · to ${payee} · GHS ${record.amount.toLocaleString("en-US")}${record.due ? ` due ${record.due}` : ""}` : "Money you paid someone directly"}
          </p>
        </div>

        <div className="flex flex-col gap-4 px-6 pb-5 pt-3">
          {fixing && record.note && <p className="rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-3 py-2.5 text-xs leading-[18px] text-[#b91c1c]">{record.note.text}</p>}

          {!record && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Who did you pay?" error={shown("who")}>
                <input aria-label="Who did you pay?" value={who} onChange={(event) => setWho(event.target.value)} className={INPUT} />
              </Field>
              <Field label="What was it for?" error={shown("what")}>
                <input aria-label="What was it for?" value={what} onChange={(event) => setWhat(event.target.value)} className={INPUT} />
              </Field>
            </div>
          )}

          <Field label="How did you pay?">
            <div role="radiogroup" aria-label="How did you pay?" className="flex gap-1 rounded-[10px] bg-[#f1f5f9] p-1">
              {METHODS.map((option) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={option === method}
                  onClick={() => setMethod(option)}
                  className={cn("min-w-0 flex-1 rounded-lg border px-2 py-2 text-[13px] leading-[18px]", option === method ? "border-[#e2e8f0] bg-white font-semibold text-[#0f172a]" : "border-transparent font-medium text-[#64748a] hover:text-[#0f172a]")}
                >
                  {option}
                </button>
              ))}
            </div>
          </Field>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Amount paid" error={shown("amount")}>
              <label className={cn(INPUT, "flex items-center gap-1 focus-within:border-brand-900")}>
                GHS
                <input inputMode="decimal" aria-label="Amount paid in GHS" value={amount} onChange={(event) => setAmount(event.target.value.replace(/[^\d.,]/g, ""))} className="min-w-0 flex-1 bg-transparent focus:outline-none" />
              </label>
            </Field>
            <Field label="Date paid" error={shown("date")}>
              <DatePickerField value={date} onChange={setDate} min={`${new Date().getFullYear() - 1}-01-01`} invalid={Boolean(shown("date"))} />
            </Field>
        </div>

        <Field label={needsProof ? "Reference or transaction ID" : "Reference (optional)"} error={shown("reference")} hint={needsProof ? "It’s in the SMS or receipt from your bank or mobile money." : undefined}>
          <input aria-label="Reference or transaction ID" value={reference} onChange={(event) => setReference(event.target.value)} className={INPUT} />
        </Field>


          <Field label={needsProof ? "Proof of payment" : "Proof of payment (optional)"} error={proofError || shown("proof")}>
            <input
              ref={fileInput}
              type="file"
              accept={PROOF_TYPES.join(",")}
              aria-label="Proof of payment"
              className="hidden"
              onChange={(event) => {
                pick(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
                        <button
              type="button"
              onClick={() => fileInput.current?.click()}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                pick(event.dataTransfer.files[0]);
              }}
              className={cn("flex flex-col items-center gap-1.5 rounded-xl border border-dashed px-4 py-5 text-center", dragging ? "border-brand-900 bg-[#eff5ff]" : "border-[#cbd5e1] bg-[#f8fafc]")}
            >
              <span className="flex size-9 items-center justify-center rounded-[10px] bg-white">
                <Image src="/icons/manage-pay-folder.svg" alt="" width={20} height={20} />
              </span>
              <span className="text-[13px] text-[#334155]">
                Drag a file here or <span className="font-semibold text-[#1465e6]">browse</span>
              </span>
              <span className="text-xs text-[#64748a]">Screenshot, photo or PDF of the receipt. Up to 10 MB.</span>
            </button>
            {proof && (
              <div className="flex items-center gap-3 rounded-[10px] border border-[#e2e8f0] bg-white px-3 py-2.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#eff6ff]">
                  <Image src="/icons/manage-pay-modal-file.svg" alt="" width={20} height={20} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.4]">
                  <span className="truncate text-[13px] font-medium text-[#0f172a]">{proof.name}</span>
                  <span className="text-xs text-[#64748a]">{Math.max(1, Math.round(proof.size / 1024)).toLocaleString("en-US")} KB · ready to send</span>
                </span>
                <button type="button" onClick={() => setProof(null)} className="shrink-0 text-[13px] font-medium text-[#64748a] hover:text-[#0f172a]">
                  Remove
                </button>
              </div>
            )}
          </Field>

          <Field label={`Note for ${payee ? firstName : "them"} (optional)`}>
            <textarea aria-label="Note for the person you paid" value={note} onChange={(event) => setNote(event.target.value)} rows={3} className={cn(INPUT, "min-h-[84px] resize-none leading-5")} />
          </Field>


          <p className="rounded-[10px] border border-[#bfdbfe] bg-[#eff6ff] px-3 py-2.5 text-xs leading-[18px] text-[#1e40af]">{firstName} will be asked to confirm the money arrived. You’ll both get a receipt once that’s done.</p>
        </div>

        <div className="flex justify-end gap-2.5 border-t border-[#e2e8f0] px-6 pb-5 pt-4">
          <button type="button" onClick={onClose} className={cn(BUTTON, "border-[#e2e8f0] bg-white text-[#0f172a] hover:bg-gray-50")}>
            Cancel
          </button>
          <button type="submit" className={cn(BUTTON, "border-[#1465e6] bg-[#1465e6] text-white hover:opacity-90")}>
            Send for confirmation
          </button>
        </div>
      </form>
    </CenteredDialog>
  );
}
