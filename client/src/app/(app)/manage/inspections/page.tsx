"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/shared/AppShell";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageStat } from "@/components/shared/ManageOverviewParts";
import { ManageTabs } from "@/components/shared/ManageTabs";
import { PageContainer } from "@/components/shared/PageContainer";
import { RowMenu } from "@/components/shared/RowMenu";
import { SelectField } from "@/components/shared/SelectField";
import { useSearchTerm } from "@/context/SearchContext";
import { comingSoonHref } from "@/lib/coming-soon";
import { INSPECTION_TAB_COUNTS, MANAGE_INSPECTIONS, type DocumentTone, type InspectionFilterKey } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

const TABS: { key: InspectionFilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "booked", label: "Booked" },
  { key: "overdue", label: "Overdue" },
  { key: "unsigned", label: "Unsigned" },
  { key: "done", label: "Done" },
];

const PILL: Record<DocumentTone, { box: string; dot: string }> = {
  unsigned: { box: "border-[#bfdbfe] bg-[#eff5ff] text-[#1465e6]", dot: "/icons/manage-doc-dot-unsigned.svg" },
  urgent: { box: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]", dot: "/icons/manage-doc-dot-urgent.svg" },
  later: { box: "border-[#e2e8f0] bg-[#f8fafc] text-[#475569]", dot: "/icons/manage-doc-dot-later.svg" },
  ok: { box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]", dot: "/icons/manage-doc-dot-ok.svg" },
};

const COLUMNS = "grid grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1.5fr)_88px_190px] items-center gap-x-6";
const propertyOf = (unit: string) => unit.split(" · ")[0];
const PROPERTIES = [{ value: "all", label: "All properties" }, ...Array.from(new Set(MANAGE_INSPECTIONS.map((inspection) => propertyOf(inspection.unit)))).map((name) => ({ value: name, label: name }))];

/** Manage · Inspections (Figma node 1728:59690): visits coming up and reports to finish. There is no inspections API yet, so every figure here is sample data. */
export default function ManageInspectionsPage() {
  const router = useRouter();
  const [tab, setTab] = useState<InspectionFilterKey>("all");
  const [property, setProperty] = useState("all");
  const [menuId, setMenuId] = useState<string | null>(null);
  const comingSoon = (feature: string) => () => router.push(comingSoonHref(feature));

  const needle = useSearchTerm();
  const shown = useMemo(() => {
    return MANAGE_INSPECTIONS.filter((inspection) => (tab === "all" || inspection.stage === tab) && (property === "all" || propertyOf(inspection.unit) === property) && (!needle || `${inspection.unit} ${inspection.tenant} ${inspection.type}`.toLowerCase().includes(needle)));
  }, [needle, property, tab]);

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer className="gap-6">
        <ManageHeader />
        <ManageTabs active="inspections" />

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Inspections</h2>
              <p className="text-[13px] text-[#64748a]">Visits coming up and reports to finish</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#fef3c7] px-2 py-px text-[10px] font-medium leading-4 text-[#b45309]">Sample data</span>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <ManageStat label="Booked" hint="Next one on Tue 8 Dec" value={INSPECTION_TAB_COUNTS.booked} />
            <ManageStat label="Overdue" hint="Was due 30 Nov" value={INSPECTION_TAB_COUNTS.overdue} />
            <ManageStat label="Need a signature" hint="Tenant has not signed" value={INSPECTION_TAB_COUNTS.unsigned} />
            <ManageStat label="Issues found" hint="4 became repair jobs" value={9} />
          </div>
        </section>

        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
          <div className="flex items-start gap-3 px-6 pt-6">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Inspections</h2>
              <p className="text-[13px] text-[#64748a]">{shown.length} shown</p>
            </div>
            <SelectField value={property} onChange={setProperty} options={PROPERTIES} aria-label="Property" className="h-auto w-44 shrink-0 rounded-lg border-[#e2e8f0] py-2.5 pl-3.5 pr-3 text-sm font-medium text-[#0f172a]" />
          </div>

          <div role="tablist" aria-label="Show" className="no-scrollbar mt-3 flex gap-6 overflow-x-auto border-b border-[#e2e8f0] px-6">
            {TABS.map((item) => {
              const active = item.key === tab;
              return (
                <button key={item.key} type="button" role="tab" aria-selected={active} onClick={() => setTab(item.key)} className={cn("-mb-px flex shrink-0 items-center gap-2 border-b-2 px-1 pb-3 text-sm leading-[1.4]", active ? "border-[#1465e6] font-semibold text-[#0f172a]" : "border-transparent font-normal text-[#475569] hover:text-[#0f172a]")}>
                  {item.label}
                  <span className={cn("rounded-full px-1.5 text-[11px] font-medium leading-[1.4]", active ? "bg-[#eff5ff] text-[#1465e6]" : "bg-[#f1f5f9] text-[#64748a]")}>{INSPECTION_TAB_COUNTS[item.key]}</span>
                </button>
              );
            })}
          </div>

          <div className={cn(COLUMNS, "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]")}>
            <span>Unit</span>
            <span>Status</span>
            <span>Type</span>
            <span>Date</span>
            <span className="text-right">Issues</span>
            <span />
          </div>

          {shown.map((inspection, index) => (
            <div key={inspection.id} className={cn(COLUMNS, "h-20 px-6 py-4", index > 0 && "border-t border-[#eef2f6]")}>
              <div className="flex min-w-0 items-center gap-4 pr-4">
                <span className="relative block size-14 shrink-0 overflow-hidden rounded-lg bg-[#eef2ff]">
                  <Image src={inspection.image} alt="" fill sizes="56px" className="object-cover" />
                </span>
                <button type="button" onClick={comingSoon("Inspection report")} className="flex min-w-0 flex-1 flex-col items-start gap-px text-left leading-[1.4]">
                  <span className="w-full truncate text-[15px] font-medium text-[#0f172a]">{inspection.unit}</span>
                  <span className="w-full truncate text-[13px] text-[#64748a]">Tenant: {inspection.tenant}</span>
                  <span className="w-full truncate text-xs text-[#94a3b8]">Inspector: {inspection.inspector}</span>
                </button>
              </div>

              <div>
                <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]", PILL[inspection.status.tone].box)}>
                  <Image src={PILL[inspection.status.tone].dot} alt="" width={6} height={6} />
                  {inspection.status.label}
                </span>
              </div>

              <span className="whitespace-nowrap text-[15px] font-medium text-[#0f172a]">{inspection.type}</span>

              <div className="flex flex-col gap-0.5 leading-[1.4]">
                <span className="whitespace-nowrap text-sm text-[#0f172a]">{inspection.date}</span>
                {inspection.dateNote && <span className="whitespace-nowrap text-xs text-[#64748a]">{inspection.dateNote}</span>}
              </div>

              <span className="text-right text-[15px] font-medium text-[#0f172a]">{inspection.issues ?? "—"}</span>

              <div className="flex items-center justify-end gap-3">
                <button type="button" onClick={comingSoon(inspection.action)} className="whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50">
                  {inspection.action}
                </button>
                <RowMenu
                  open={menuId === inspection.id}
                  onToggle={() => setMenuId(menuId === inspection.id ? null : inspection.id)}
                  onClose={() => setMenuId(null)}
                  items={[
                    { label: "View inspection", run: comingSoon("Inspection report") },
                    { label: "Message tenant", run: comingSoon("Messaging tenants") },
                  ]}
                />
              </div>
            </div>
          ))}

          {shown.length === 0 && <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">{tab === "done" ? "Completed inspections aren’t in this sample." : "No inspections match."}</p>}
        </section>
      </PageContainer>
    </AppShell>
  );
}
