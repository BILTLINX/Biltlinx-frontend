"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppShell } from "@/components/shared/AppShell";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageCard, ManageStat } from "@/components/shared/ManageOverviewParts";
import { ArtisanTabs } from "@/components/shared/ManageTabs";
import { ManageToolCards } from "@/components/shared/ManageToolCards";
import { ManageUpgradeBanner } from "@/components/shared/ManageUpgradeBanner";
import { PageContainer } from "@/components/shared/PageContainer";
import { comingSoonHref } from "@/lib/coming-soon";
import { ARTISAN_KPIS, ARTISAN_NEW_REQUESTS, ARTISAN_PROFILE, ARTISAN_TODAY, ARTISAN_TOOLS, type VisitKind } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

const VISIT_TONE: Record<VisitKind, string> = {
  progress: "bg-[#eff5ff] text-[#1465e6]",
  confirmed: "bg-[#dcfce7] text-[#16a34a]",
  quote: "bg-[#fef3c7] text-[#b45309]",
};

const LINK = "shrink-0 whitespace-nowrap text-[13px] font-medium text-[#1465e6] hover:underline";

/** Manage · Artisan overview (Figma node 1081:32631), in the layout of the landlord workspace: today's visits, new requests and the artisan's tools. There is no jobs API yet, so every figure here is sample data. */
export default function ManageArtisanPage() {
  const router = useRouter();
  const [takingJobs, setTakingJobs] = useState(true);
  const comingSoon = (feature: string) => () => router.push(comingSoonHref(feature));

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer className="gap-6">
        <ManageHeader role="Artisan" action={{ label: "New quote", onClick: comingSoon("New quote") }} />
        <ArtisanTabs active="overview" />

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">How you are doing</h2>
              <p className="text-[13px] text-[#64748a]">
                {ARTISAN_PROFILE.name} · {ARTISAN_PROFILE.trade} · your jobs, quotes and money
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-[#fef3c7] px-2 py-px text-[10px] font-medium leading-4 text-[#b45309]">Sample data</span>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {ARTISAN_KPIS.map((kpi) => (
              <ManageStat key={kpi.id} label={kpi.label} hint={kpi.note} value={kpi.value} />
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
          <ManageCard
            title={ARTISAN_TODAY.heading}
            subtitle="Visits and jobs on your day"
            className="flex-1"
            action={
              <Link href="/manage/artisan/schedule" className={LINK}>
                Open schedule
              </Link>
            }
          >
            {ARTISAN_TODAY.visits.map((visit) => (
              <div key={visit.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#eef2f6] px-5 py-3.5">
                <span className="w-[70px] shrink-0 text-[13px] font-semibold text-[#0f172a]">{visit.time}</span>
                <span className="flex min-w-0 flex-1 basis-40 flex-col gap-0.5 leading-[1.4]">
                  <span className="text-[15px] font-medium text-[#0f172a]">{visit.title}</span>
                  <span className="text-[13px] text-[#64748a]">{visit.place}</span>
                </span>
                <span className={cn("shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium", VISIT_TONE[visit.status.kind])}>{visit.status.label}</span>
                <button type="button" onClick={comingSoon("Directions")} className="shrink-0 whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium text-[#0f172a] hover:bg-gray-50">
                  Directions
                </button>
              </div>
            ))}
          </ManageCard>

          <div className="flex w-full shrink-0 flex-col gap-4 lg:w-[360px]">
            <section className="flex flex-col gap-2.5 rounded-2xl border border-[#e2e8f0] bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[15px] font-bold text-[#0f172a]">Taking new jobs</h2>
                <button
                  type="button"
                  role="switch"
                  aria-checked={takingJobs}
                  aria-label="Taking new jobs"
                  onClick={() => setTakingJobs((on) => !on)}
                  className={cn("flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors", takingJobs ? "bg-[#1465e6]" : "bg-[#cbd5e1]")}
                >
                  <span className={cn("size-4 rounded-full bg-white transition-transform", takingJobs && "translate-x-4")} />
                </button>
              </div>
              <p className="text-xs text-[#64748b]">You show up in Artisans search and the Request Board. Turn off when you’re fully booked.</p>
            </section>

            <ManageCard
              title="New requests near you"
              subtitle="Jobs people want quotes for"
              action={
                <Link href="/request-board" className={LINK}>
                  Request Board
                </Link>
              }
            >
              {ARTISAN_NEW_REQUESTS.map((request) => (
                <Link key={request.id} href="/request-board" className="flex flex-col gap-0.5 border-t border-[#eef2f6] px-5 py-3 hover:bg-gray-50">
                  <span className="text-[13px] font-semibold text-[#0f172a]">{request.title}</span>
                  <span className="text-xs text-[#64748b]">{request.detail}</span>
                </Link>
              ))}
            </ManageCard>
          </div>
        </div>

        <h2 className="text-[17px] font-semibold text-[#0f172a]">Your tools</h2>
        <ManageToolCards tools={ARTISAN_TOOLS} />

        <ManageUpgradeBanner title="Growing a team?" text="Business lets you set up your company, add technicians and assign jobs to them." />
      </PageContainer>
    </AppShell>
  );
}
