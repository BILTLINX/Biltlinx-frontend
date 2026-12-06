"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppShell } from "@/components/shared/AppShell";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageStat } from "@/components/shared/ManageOverviewParts";
import { ProfessionalTabs } from "@/components/shared/ManageTabs";
import { PageContainer } from "@/components/shared/PageContainer";
import { useSearchTerm } from "@/context/SearchContext";
import { comingSoonHref } from "@/lib/coming-soon";
import { PROFESSIONAL_LEADS, PROFESSIONAL_LEAD_KPIS, PROFESSIONAL_LEAD_STAGES, type ProfessionalLeadStage } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

type Filter = "all" | ProfessionalLeadStage;

const STAGE_PILL: Record<ProfessionalLeadStage, { box: string; dot: string }> = {
  new: { box: "border-[#bfdbfe] bg-[#eff5ff] text-[#1465e6]", dot: "/icons/manage-doc-dot-unsigned.svg" },
  booked: { box: "border-[#fde68a] bg-[#fffbeb] text-[#b45309]", dot: "/icons/manage-doc-dot-later.svg" },
  quoted: { box: "border-[#e2e8f0] bg-[#f8fafc] text-[#475569]", dot: "/icons/manage-doc-dot-later.svg" },
  won: { box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]", dot: "/icons/manage-doc-dot-ok.svg" },
};

/** The columns of the table, so the header and every row line up. */
const COLUMNS = "grid grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)_minmax(0,1.8fr)_190px] items-center gap-x-6";
const BUTTON = "whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50";

/** Manage · Professional · Leads (Figma node 1083:34315): enquiries from the profile, services and posts, from first message to won, laid out like the landlord's Enquiries. There is no leads API yet, so everything here is sample data. */
export default function ProfessionalLeadsPage() {
  const router = useRouter();
  const needle = useSearchTerm().trim().toLowerCase();
  const [filter, setFilter] = useState<Filter>("all");
  const comingSoon = (feature: string) => () => router.push(comingSoonHref(feature));

  const searched = PROFESSIONAL_LEADS.filter((lead) => !needle || `${lead.name} ${lead.subject}`.toLowerCase().includes(needle));
  const shown = searched.filter((lead) => filter === "all" || lead.stage === filter);
  const filters: { key: Filter; label: string }[] = [{ key: "all", label: "All" }, ...PROFESSIONAL_LEAD_STAGES];
  const label = (stage: ProfessionalLeadStage) => PROFESSIONAL_LEAD_STAGES.find((item) => item.key === stage)?.label;

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer>
        <ManageHeader role="Professional" action={{ label: "Add lead", onClick: comingSoon("Add lead") }} />

        <ProfessionalTabs active="leads" />

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Lead health</h2>
              <p className="text-[13px] text-[#64748a]">Enquiries from your profile, services and posts. Book a consultation to move them forward.</p>
            </div>
            <button type="button" onClick={comingSoon("Export leads")} className={BUTTON}>
              Export
            </button>
            <span className="shrink-0 rounded-full bg-[#fef3c7] px-2 py-px text-[10px] font-medium leading-4 text-[#b45309]">Sample data</span>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {PROFESSIONAL_LEAD_KPIS.map((kpi) => (
              <ManageStat key={kpi.id} label={kpi.label} hint={kpi.note ?? ""} value={kpi.value} />
            ))}
          </div>
        </section>

        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
          <div className="flex flex-col gap-1 px-6 pt-6 leading-[1.4]">
            <h2 className="text-[17px] font-semibold text-[#0f172a]">All leads</h2>
            <p className="text-[13px] text-[#64748a]">{shown.length} shown</p>
          </div>

          <div role="tablist" aria-label="Stage" className="no-scrollbar mt-3 flex gap-6 overflow-x-auto border-b border-[#e2e8f0] px-6">
            {filters.map((option) => {
              const active = option.key === filter;
              return (
                <button
                  key={option.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(option.key)}
                  className={cn("-mb-px flex shrink-0 items-center gap-2 border-b-2 px-1 pb-3 text-sm leading-[1.4]", active ? "border-[#1465e6] font-semibold text-[#0f172a]" : "border-transparent font-normal text-[#475569] hover:text-[#0f172a]")}
                >
                  {option.label}
                  <span className={cn("rounded-full px-1.5 text-[11px] font-medium leading-[1.4]", active ? "bg-[#eff5ff] text-[#1465e6]" : "bg-[#f1f5f9] text-[#64748a]")}>
                    {searched.filter((lead) => option.key === "all" || lead.stage === option.key).length}
                  </span>
                </button>
              );
            })}
          </div>

          <div className={cn(COLUMNS, "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]")}>
            <span>Lead</span>
            <span>Stage</span>
            <span>Latest</span>
            <span />
          </div>

          {shown.map((lead, index) => {
            const pill = STAGE_PILL[lead.stage];
            return (
              <div key={lead.id} className={cn(COLUMNS, "h-20 px-6 py-4 hover:bg-[#fbfcfe]", index > 0 && "border-t border-[#eef2f6]")}>
                <span className="flex min-w-0 items-center gap-3">
                  <span className="relative block size-10 shrink-0 overflow-hidden rounded-full bg-[#eef2ff]">
                    <Image src={lead.avatar} alt="" fill className="object-cover" sizes="40px" />
                  </span>
                  <span className="flex min-w-0 flex-col leading-[1.4]">
                    <span className="truncate text-[15px] font-medium text-[#0f172a]">{lead.name}</span>
                    <span className="truncate text-[13px] text-[#64748a]">{lead.subject}</span>
                  </span>
                </span>
                <div>
                  <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]", pill.box)}>
                    <Image src={pill.dot} alt="" width={6} height={6} />
                    {label(lead.stage)}
                  </span>
                </div>
                <span className="truncate text-sm text-[#0f172a]">{lead.note}</span>
                <div className="flex justify-end">
                  <button type="button" onClick={comingSoon("Lead details")} className={BUTTON}>
                    Details
                  </button>
                </div>
              </div>
            );
          })}

          {shown.length === 0 && <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">No leads match.</p>}
        </section>
      </PageContainer>
    </AppShell>
  );
}
