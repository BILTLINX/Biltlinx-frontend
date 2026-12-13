import Image from "next/image";
import type { Standing } from "@/lib/verification-flow";
import { cn } from "@/lib/utils";

const TONE: Record<Standing, string> = {
  approved: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]",
  review: "border-[#fde68a] bg-[#fffbeb] text-[#b45309]",
  rejected: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]",
  none: "border-[#e2e8f0] bg-[#f8fafc] text-[#475569]",
};

/** Where a verification stands (Figma "Verify/Status pill"), the same on the page and in the dialogs. */
export function VerificationStatusPill({ standing, label, className }: { standing: Standing; label: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium", TONE[standing], className)}>
      <Image src={`/icons/manage-verify-dot-${standing}.svg`} alt="" width={6} height={6} />
      {label}
    </span>
  );
}
