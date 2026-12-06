import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

/** One figure in a Manage summary (Figma "Manage/Stat"): a label, what it covers, and the number. It opens the page behind it. */
export function ManageStat({ label, hint, value, href, loading, trend }: { label: string; hint: string; value: number | string | undefined; href?: string; loading?: boolean; trend?: string }) {
  const body = (
    <>
      <span className="flex w-full items-start gap-2">
        <span className="min-w-0 flex-1 text-sm font-medium text-[#0f172a]">{label}</span>
        {trend && <span className="shrink-0 text-[11px] font-semibold text-[#16a34a]">{trend}</span>}
      </span>
      <span className="text-[11px] text-[#94a3b8]">{hint}</span>
      {loading ? <Skeleton className="mt-1 h-8 w-12" /> : <span className="text-[28px] font-semibold text-[#0f172a]">{value ?? "–"}</span>}
    </>
  );
  const box = "flex min-w-0 flex-col items-start gap-0.5 border-l-2 border-[#e2e8f0] py-0.5 pl-3.5 pr-2 leading-[1.4]";
  return href ? (
    <Link href={href} className={cn(box, "hover:border-brand-900")}>
      {body}
    </Link>
  ) : (
    <div className={box}>{body}</div>
  );
}

/** A card with a titled header, as the "What needs your attention" and "Your listings" cards on the Manage overview. */
export function ManageCard({ title, subtitle, action, className, children }: { title: string; subtitle: string; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={cn("flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white", className)}>
      <div className="flex items-start gap-3 px-5 pb-4 pt-5">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="text-[15px] font-bold text-[#0f172a]">{title}</h2>
          <p className="text-xs text-[#64748b]">{subtitle}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** A row in "What needs your attention" (Figma "Manage/To-do item"): what is waiting, why it matters, and one action. */
export function ManageTodoItem({ icon, title, detail, action, href }: { icon: string; title: string; detail: string; action: string; href: string }) {
  return (
    <div className="flex items-center gap-3 border-t border-[#e2e8f0] px-5 py-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#eff5ff]">
        <Image src={icon} alt="" width={20} height={20} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[13px] font-semibold text-[#0f172a]">{title}</span>
        <span className="text-xs text-[#64748b]">{detail}</span>
      </span>
      <Link href={href} className="shrink-0 whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-2.5 py-[5px] text-xs font-medium text-[#0f172a] hover:bg-gray-50">
        {action}
      </Link>
    </div>
  );
}

/** A status and how many listings are in it (Figma "Manage/Status count"). Each row opens Listings filtered to that status. */
export function ManageStatusCount({ dot, label, note, count, href, loading }: { dot: string; label: string; note: string; count: number; href: string; loading?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-lg py-2 hover:bg-[#f8fafc]">
      <Image src={dot} alt="" width={8} height={8} className="shrink-0" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[13px] font-medium text-[#0f172a]">{label}</span>
        <span className="text-xs text-[#64748b]">{note}</span>
      </span>
      {loading ? <Skeleton className="h-5 w-5" /> : <span className="text-[15px] font-semibold text-[#0f172a]">{count}</span>}
    </Link>
  );
}
