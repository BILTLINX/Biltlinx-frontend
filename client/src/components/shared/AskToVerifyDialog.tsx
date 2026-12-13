"use client";

import { useMutation } from "@tanstack/react-query";
import Image from "next/image";
import { useRef, useState } from "react";
import { CenteredDialog } from "@/components/shared/CenteredDialog";
import { notifyError } from "@/lib/errors";
import { evidenceFileError, requestVerification, VERIFY_REQUEST_NOTE_MAX, VERIFY_REQUEST_REASONS, type VerifyRequestReason } from "@/lib/verification-api";
import { cn } from "@/lib/utils";

const BUTTON = "whitespace-nowrap rounded-lg border px-4 py-2.5 text-sm font-medium leading-[1.4] disabled:cursor-not-allowed disabled:opacity-50";

interface AskToVerifyDialogProps {
  accountId: string;
  name: string;
  /** The line under the name, such as "Quantity surveyor · East Legon, Accra · Not verified yet". */
  subtitle: string;
  avatar: string;
  onClose: () => void;
  onSent: () => void;
}

/** "Ask BiltLinx to verify" someone (Figma node 1856:62150): what we should check and why. They are never told who asked. */
export function AskToVerifyDialog({ accountId, name, subtitle, avatar, onClose, onSent }: AskToVerifyDialogProps) {
  const [reason, setReason] = useState<VerifyRequestReason>("identity");
  const [note, setNote] = useState("");
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const input = useRef<HTMLInputElement | null>(null);
  const firstName = name.split(" ")[0];

  const send = useMutation({
    mutationFn: () => requestVerification({ accountId, reason, note: note.trim(), screenshot }),
    onSuccess: onSent,
    onError: (error) => notifyError(error, "The request could not be sent."),
  });

  function pick(file: File | undefined) {
    if (!file) return;
    const problem = evidenceFileError(file);
    setFileError(problem ?? "");
    if (!problem) setScreenshot(file);
  }

  return (
    <CenteredDialog open onClose={onClose} labelledBy="ask-verify-title" className="max-w-[560px]" fit>
      <div className="flex items-center gap-3 px-6 pb-1 pt-4">
        <span className="relative block size-11 shrink-0 overflow-hidden rounded-full bg-[#eef2ff]">
          <Image src={avatar} alt="" fill className="object-cover" sizes="44px" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.3]">
          <h2 id="ask-verify-title" className="truncate text-xl font-bold text-[#0f172a]">
            Ask BiltLinx to verify {name}
          </h2>
          <p className="truncate text-xs text-[#64748b]">{subtitle}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="shrink-0 text-base text-[#64748b] hover:text-[#0f172a]">
          ✕
        </button>
      </div>

      <div className="flex flex-col gap-2 px-6 pb-4 pt-3">
        <p className="text-sm font-semibold text-[#0f172a]">What should we check?</p>
        <div role="radiogroup" aria-label="What should we check?" className="flex flex-col gap-2.5">
          {VERIFY_REQUEST_REASONS.map((option) => {
            const selected = option.key === reason;
            return (
              <button
                key={option.key}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setReason(option.key)}
                className={cn("flex items-start gap-3 rounded-xl px-4 py-2.5 text-left", selected ? "border-[1.5px] border-[#1465e6] bg-[#eff5ff]" : "border border-[#e2e8f0] bg-white hover:border-[#cbd5e1]")}
              >
                <Image src={`/icons/manage-pay-radio-${selected ? "on" : "off"}.svg`} alt="" width={18} height={18} className="shrink-0" />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.3]">
                  <span className="text-sm font-semibold text-[#0f172a]">{option.title}</span>
                  <span className="text-xs text-[#64748b]">{option.description}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-start pt-1.5 leading-[1.3]">
          <p className="flex-1 text-sm font-semibold text-[#0f172a]">Tell us why</p>
          <p className="text-xs font-medium text-[#64748b]">Required</p>
        </div>
        <label className="flex flex-col gap-2 rounded-xl border border-[#e2e8f0] bg-white px-3.5 py-3 focus-within:border-[1.5px] focus-within:border-[#1465e6]">
          <textarea
            aria-label="Tell us why"
            value={note}
            maxLength={VERIFY_REQUEST_NOTE_MAX}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
            className="resize-none bg-transparent text-sm leading-5 text-[#0f172a] focus:outline-none"
          />
          <span className="text-right text-[11px] font-medium text-[#94a3b8]">
            {note.length} / {VERIFY_REQUEST_NOTE_MAX}
          </span>
        </label>

        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" aria-label="Screenshot" className="hidden" onChange={(event) => { pick(event.target.files?.[0]); event.target.value = ""; }} />
        {screenshot ? (
          <p className="flex items-center gap-2 text-[13px] text-[#334155]">
            <span className="min-w-0 truncate font-medium">{screenshot.name}</span>
            <button type="button" onClick={() => setScreenshot(null)} className="shrink-0 font-medium text-[#64748b] hover:text-[#0f172a]">
              Remove
            </button>
          </p>
        ) : (
          <button type="button" onClick={() => input.current?.click()} className="self-start text-[13px] font-semibold text-[#1465e6] hover:underline">
            + Add a screenshot (optional)
          </button>
        )}
        {fileError && <p className="text-xs text-[#dc2626]">{fileError}</p>}

        <p className="rounded-lg bg-[#f1f5f9] px-3 py-2.5 text-xs leading-[1.4] text-[#475569]">
          {firstName} will not see your name. We ask them to verify, then tell you the outcome. Requests made in bad faith can limit your account.
        </p>
      </div>

      <div className="flex items-center gap-2.5 border-t border-[#e2e8f0] bg-[#f8fafc] px-6 py-3">
        <p className="flex-1 text-xs text-[#64748b]">Works on profiles only</p>
        <button type="button" onClick={onClose} className={cn(BUTTON, "border-[#e2e8f0] bg-white text-[#0f172a] hover:bg-gray-50")}>
          Cancel
        </button>
        <button type="button" disabled={!note.trim() || send.isPending} onClick={() => send.mutate()} className={cn(BUTTON, "border-[#1465e6] bg-[#1465e6] text-white enabled:hover:opacity-90")}>
          {send.isPending ? "Sending…" : "Send request"}
        </button>
      </div>
    </CenteredDialog>
  );
}
