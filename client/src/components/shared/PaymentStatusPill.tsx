import Image from "next/image";
import type { PaymentRecordStatus } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

const STATUS: Record<PaymentRecordStatus, { label: string; box: string }> = {
  awaiting: { label: "Awaiting payment", box: "border-[#fde68a] bg-[#fffbeb] text-[#b45309]" },
  confirm: { label: "Awaiting confirmation", box: "border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]" },
  paid: { label: "Paid", box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]" },
  rejected: { label: "Rejected", box: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]" },
  cancelled: { label: "Cancelled", box: "border-[#e2e8f0] bg-[#f8fafc] text-[#475569]" },
};

/** Where a recorded payment stands, as a dotted pill. */
export function PaymentStatusPill({ status, className }: { status: PaymentRecordStatus; className?: string }) {
  return (
    <span className={cn("inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]", STATUS[status].box, className)}>
      <Image src={`/icons/manage-pay-dot-${status}.svg`} alt="" width={6} height={6} />
      <span className="truncate">{STATUS[status].label}</span>
    </span>
  );
}
