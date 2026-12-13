"use client";

import Image from "next/image";
import { CenteredDialog } from "@/components/shared/CenteredDialog";

interface VerifyConfirmationDialogProps {
  title: string;
  message: string;
  /** The small grey line under the message, such as "Status: In review". */
  status: string;
  onDone: () => void;
  /** An optional second way on, under Done. */
  another?: { label: string; onClick: () => void };
}

/** "Sent for review" (Figma "Verify/Confirmation dialog"): shown after sending a verification, or a request to verify someone's profile. */
export function VerifyConfirmationDialog({ title, message, status, onDone, another }: VerifyConfirmationDialogProps) {
  return (
    <CenteredDialog open onClose={onDone} labelledBy="verify-confirmation-title" className="max-w-[440px]">
      <div className="flex flex-col items-center gap-4 px-6 pb-7 pt-8 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-[#dcfce7]">
          <Image src="/icons/manage-verify-sent.svg" alt="" width={28} height={28} />
        </span>
        <h2 id="verify-confirmation-title" className="text-xl font-bold text-[#0f172a]">
          {title}
        </h2>
        <p className="text-sm leading-[1.5] text-[#475569]">{message}</p>
        <span className="rounded-lg bg-[#f1f5f9] px-3 py-1.5 text-xs font-medium text-[#475569]">{status}</span>
        <button type="button" onClick={onDone} className="w-full rounded-lg bg-[#1465e6] px-4 py-2.5 text-sm font-medium leading-[1.4] text-white hover:opacity-90">
          Done
        </button>
        {another && (
          <button type="button" onClick={another.onClick} className="text-[13px] font-semibold text-[#1465e6] hover:underline">
            {another.label}
          </button>
        )}
      </div>
    </CenteredDialog>
  );
}
