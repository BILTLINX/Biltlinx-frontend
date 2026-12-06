"use client";

import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shared/AppShell";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageCard, ManageStat } from "@/components/shared/ManageOverviewParts";
import { ProfessionalTabs } from "@/components/shared/ManageTabs";
import { ManageToolCards } from "@/components/shared/ManageToolCards";
import { ManageUpgradeBanner } from "@/components/shared/ManageUpgradeBanner";
import { PageContainer } from "@/components/shared/PageContainer";
import { comingSoonHref } from "@/lib/coming-soon";
import { PROFESSIONAL_APPOINTMENTS, PROFESSIONAL_KPIS, PROFESSIONAL_PIPELINE, PROFESSIONAL_PROFILE, PROFESSIONAL_PROFILE_STRENGTH, PROFESSIONAL_TOOLS, type AppointmentKind } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

const TAG_TONE: Record<AppointmentKind, string> = {
  video: "bg-[#eff5ff] text-[#1465e6]",
  site: "bg-[#dcfce7] text-[#16a34a]",
  paid: "bg-[#fef3c7] text-[#b45309]",
};

const LINK = "shrink-0 whitespace-nowrap text-[13px] font-medium text-[#1465e6] hover:underline";

/** Manage · Professional overview (Figma node 1083:33644), in the layout of the landlord workspace: next appointments, the leads pipeline and the professional's tools. There is no clients API yet, so every figure here is sample data. */
export default function ManageProfessionalPage() {
  const router = useRouter();
  const comingSoon = (feature: string) => () => router.push(comingSoonHref(feature));

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer className="gap-6">
        <ManageHeader role="Professional" action={{ label: "New quote", onClick: comingSoon("New quote") }} />
        <ProfessionalTabs active="overview" />

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">How your practice is doing</h2>
              <p className="text-[13px] text-[#64748a]">
                {PROFESSIONAL_PROFILE.name} · {PROFESSIONAL_PROFILE.trade} · your clients, appointments and fees
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-[#fef3c7] px-2 py-px text-[10px] font-medium leading-4 text-[#b45309]">Sample data</span>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {PROFESSIONAL_KPIS.map((kpi) => (
              <ManageStat key={kpi.id} label={kpi.label} hint={kpi.note} value={kpi.value} />
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
          <ManageCard
            title="Next appointments"
            subtitle="Calls, site visits and consultations"
            className="flex-1"
            action={
              <button type="button" onClick={comingSoon("Calendar")} className={LINK}>
                Open calendar
              </button>
            }
          >
            {PROFESSIONAL_APPOINTMENTS.map((appointment) => (
              <div key={appointment.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#eef2f6] px-5 py-3.5">
                <span className="w-[90px] shrink-0 whitespace-nowrap text-[13px] font-semibold text-[#0f172a]">{appointment.when}</span>
                <span className="flex min-w-0 flex-1 basis-44 flex-col gap-0.5 leading-[1.4]">
                  <span className="text-[15px] font-medium text-[#0f172a]">{appointment.title}</span>
                  <span className="text-[13px] text-[#64748a]">{appointment.who}</span>
                </span>
                <span className={cn("shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium", TAG_TONE[appointment.tag.kind])}>{appointment.tag.label}</span>
                <button
                  type="button"
                  onClick={comingSoon(appointment.action === "Join" ? "Join call" : "Appointment details")}
                  className="shrink-0 whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium text-[#0f172a] hover:bg-gray-50"
                >
                  {appointment.action}
                </button>
              </div>
            ))}
          </ManageCard>

          <div className="flex w-full shrink-0 flex-col gap-4 lg:w-[360px]">
            <ManageCard
              title="Leads pipeline"
              subtitle="Where your enquiries stand"
              action={
                <button type="button" onClick={comingSoon("Leads")} className={LINK}>
                  Open
                </button>
              }
            >
              <div className="flex flex-col gap-2 border-t border-[#eef2f6] px-5 py-4">
                {PROFESSIONAL_PIPELINE.map((stage) => (
                  <div key={stage.label} className="flex items-start justify-between text-[13px] leading-[19px]">
                    <span className="text-[#64748b]">{stage.label}</span>
                    <span className="font-medium text-[#0f172a]">{stage.count}</span>
                  </div>
                ))}
              </div>
            </ManageCard>

            <section className="flex flex-col gap-2 rounded-2xl border border-[#e2e8f0] bg-white p-5">
              <h2 className="text-[15px] font-bold text-[#0f172a]">Profile strength · {PROFESSIONAL_PROFILE_STRENGTH.percent}%</h2>
              <div role="progressbar" aria-valuenow={PROFESSIONAL_PROFILE_STRENGTH.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Profile strength" className="h-2 overflow-hidden rounded bg-[#e2e8f0]">
                <div className="h-2 bg-[#16a34a]" style={{ width: `${PROFESSIONAL_PROFILE_STRENGTH.percent}%` }} />
              </div>
              <p className="text-xs text-[#64748b]">{PROFESSIONAL_PROFILE_STRENGTH.hint}</p>
            </section>
          </div>
        </div>

        <h2 className="text-[17px] font-semibold text-[#0f172a]">Your tools</h2>
        <ManageToolCards tools={PROFESSIONAL_TOOLS} />

        <ManageUpgradeBanner title="Running a studio?" text="Business lets you set up Studio Horizon as an organisation, add staff and share clients." />
      </PageContainer>
    </AppShell>
  );
}
