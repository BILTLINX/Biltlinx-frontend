"use client";

import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shared/AppShell";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageStat } from "@/components/shared/ManageOverviewParts";
import { ManageTabs } from "@/components/shared/ManageTabs";
import { PageContainer } from "@/components/shared/PageContainer";
import { comingSoonHref } from "@/lib/coming-soon";
import { ANALYTICS_KPIS, ENQUIRY_SOURCES, INCOME_BY_MONTH, MOST_ASKED } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

const CARD = "flex min-w-0 flex-col rounded-2xl border border-[#e2e8f0] bg-white";
const TOP_SOURCES = 3;

/** Manage · Analytics (Figma node 1728:61532): income, views and enquiries, and where they come from. There is no analytics API yet, so every figure here is sample data. */
export default function ManageAnalyticsPage() {
  const router = useRouter();
  const mostAsked = Math.max(...MOST_ASKED.map((listing) => listing.enquiries));
  const topSources = ENQUIRY_SOURCES.slice(0, TOP_SOURCES);
  const rest = ENQUIRY_SOURCES.slice(TOP_SOURCES);

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer className="gap-6">
        <ManageHeader />
        <ManageTabs active="analytics" />

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">How you are doing</h2>
              <p className="text-[13px] text-[#64748a]">Compared with the month before</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#fef3c7] px-2 py-px text-[10px] font-medium leading-4 text-[#b45309]">Sample data</span>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {ANALYTICS_KPIS.map((kpi) => (
              <ManageStat key={kpi.id} label={kpi.label} hint={kpi.hint} value={kpi.value} trend={kpi.trend} />
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
          <section className={cn(CARD, "flex-1 gap-3 p-5")}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-bold leading-[23px] text-[#0f172a]">Income by month · GHS</h2>
              <button type="button" onClick={() => router.push(comingSoonHref("Income by property"))} className="shrink-0 whitespace-nowrap text-[13px] font-medium text-[#1465e6]">
                By property ▾ ›
              </button>
            </div>
            <div role="img" aria-label="Income by month from November to October, rising each month" className="flex h-[200px] items-end gap-1.5 sm:gap-2.5">
              {INCOME_BY_MONTH.map((item, index) => (
                <div key={item.month} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                  <span className={cn("block w-full max-w-[28px] rounded-md", index === INCOME_BY_MONTH.length - 1 ? "bg-[#1465e6]" : "bg-[#bfdbfe]")} style={{ height: item.height }} />
                  <span className="text-[11px] font-medium leading-4 text-[#64748a]">{item.month}</span>
                </div>
              ))}
            </div>
          </section>

          <section className={cn(CARD, "w-full shrink-0 gap-3 p-5 lg:w-[360px]")}>
            <h2 className="text-[15px] font-bold leading-[22px] text-[#0f172a]">Where enquiries come from</h2>
            {ENQUIRY_SOURCES.map((item) => (
              <div key={item.label} className="flex flex-col gap-1.5">
                <div className="flex items-start justify-between text-[13px] leading-[19px]">
                  <span className="font-medium text-[#334155]">{item.label}</span>
                  <span className="font-semibold text-[#0f172a]">{item.percent}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded bg-[#f1f5f9]">
                  <div className={cn("h-2", item.color)} style={{ width: `${item.percent}%` }} />
                </div>
              </div>
            ))}
          </section>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch lg:gap-6">
          <section className={cn(CARD, "flex-1 gap-5 p-6")}>
            <div className="flex flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Most asked about</h2>
              <p className="text-[13px] text-[#64748a]">Listings with the most enquiries, last 30 days</p>
            </div>
            <ol className="flex flex-col gap-4">
              {MOST_ASKED.map((listing, index) => (
                <li key={listing.id} className="flex items-start gap-4">
                  <span className="text-[13px] leading-[1.4] text-[#94a3b8]">{index + 1}</span>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex gap-2 text-sm leading-[1.4] text-[#0f172a]">
                      <span className="min-w-0 flex-1 truncate">{listing.title}</span>
                      <span className="shrink-0 font-medium">{listing.enquiries}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-[3px] bg-[#eef2f6]">
                      <div className="h-1.5 rounded-[3px] bg-[#1465e6]" style={{ width: `${(listing.enquiries / mostAsked) * 100}%` }} />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className={cn(CARD, "w-full shrink-0 gap-5 p-6 lg:w-[360px]")}>
            <div className="flex flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Where enquiries come from</h2>
              <p className="text-[13px] text-[#64748a]">Last 30 days, share of all enquiries</p>
            </div>
            {topSources.map((source, index) => (
              <div key={source.label} className="flex flex-col gap-5">
                {index > 0 && <div aria-hidden className="h-px bg-[#eef2f6]" />}
                <div className="flex flex-col gap-1 leading-[1.4]">
                  <p className="text-sm font-medium text-[#0f172a]">
                    {source.label} · {source.percent}%
                  </p>
                  <p className="text-[13px] text-[#64748a]">{index === topSources.length - 1 && rest.length > 0 ? `${rest.map((item) => `${item.label} ${item.percent}%`).join(" and ")} make up the rest` : source.about}</p>
                </div>
              </div>
            ))}
          </section>
        </div>
      </PageContainer>
    </AppShell>
  );
}
