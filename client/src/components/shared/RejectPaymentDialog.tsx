"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { CenteredDialog } from "@/components/shared/CenteredDialog";
import type { PaymentRejection } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

const REASONS = ["The money hasn’t arrived", "The amount is different", "The reference doesn’t match", "Something else"];
const BUTTON = "whitespace-nowrap rounded-lg border px-4 py-2.5 text-sm leading-[1.4]";

interface RejectPaymentDialogProps {
  /** The first name of whoever says they paid. */
  payer: string;
  onClose: () => void;
  onReject: (rejection: PaymentRejection) => void;
}

/** "Reject this payment?" (Figma node 1757:60257): why you can't confirm money someone says they sent. They see the reason. */
export function RejectPaymentDialog({ payer, onClose, onReject }: RejectPaymentDialogProps) {
  const [reason, setReason] = useState(REASONS[0]);
  const [message, setMessage] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    onReject({ reason, message: message.trim() });
  }

  return (
    <CenteredDialog open onClose={onClose} labelledBy="reject-payment-title" className="max-w-[460px]" fit>
      <form onSubmit={submit} className="flex flex-col">
        <div className="flex flex-col gap-1 px-6 pb-2 pt-6">
          <h2 id="reject-payment-title" className="text-xl font-bold leading-[1.3] text-[#0f172a]">
            Reject this payment?
          </h2>
          <p className="text-[13px] leading-[19px] text-[#64748a]">
            Tell {payer} what’s wrong so it can be fixed. {payer} sees your reason.
          </p>
        </div>

        <div className="flex flex-col gap-4 px-6 pb-5 pt-3">
          <fieldset className="flex flex-col gap-2">
            <legend className="sr-only">Reason</legend>
            {REASONS.map((option) => {
              const selected = option === reason;
              return (
                <label key={option} className={cn("flex cursor-pointer items-center gap-2.5 rounded-[10px] border px-3 py-2.5 text-[13px] font-medium leading-[18px] text-[#0f172a] has-focus-visible:outline-2 has-focus-visible:outline-brand-900", selected ? "border-[#93c5fd] bg-[#eff6ff]" : "border-[#e2e8f0] bg-white hover:bg-gray-50")}>
                  <input type="radio" name="reason" value={option} checked={selected} onChange={() => setReason(option)} className="sr-only" />
                  <Image src={`/icons/manage-pay-radio-${selected ? "on" : "off"}.svg`} alt="" width={18} height={18} />
                  {option}
                </label>
              );
            })}
          </fieldset>

          <label className="flex flex-col gap-1.5 text-[13px] font-medium leading-[1.4] text-[#334155]">
            Message to {payer} (optional)
            <textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={3} className="min-h-[84px] w-full resize-none rounded-lg border border-[#e2e8f0] bg-white px-3 py-[11px] text-sm font-normal leading-5 text-[#0f172a] focus:border-brand-900 focus:outline-none" />
          </label>
        </div>

        <div className="flex justify-end gap-2.5 border-t border-[#e2e8f0] px-6 pb-5 pt-4">
          <button type="button" onClick={onClose} className={cn(BUTTON, "border-[#e2e8f0] bg-white font-medium text-[#0f172a] hover:bg-gray-50")}>
            Cancel
          </button>
          <button type="submit" className={cn(BUTTON, "border-[#dc2626] bg-[#dc2626] font-semibold text-white hover:opacity-90")}>
            Reject payment
          </button>
        </div>
      </form>
    </CenteredDialog>
  );
}
