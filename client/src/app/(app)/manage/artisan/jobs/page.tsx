"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { showSuccessToast } from "@/components/shared/AppToast";
import { AppShell } from "@/components/shared/AppShell";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageStat } from "@/components/shared/ManageOverviewParts";
import { ArtisanTabs } from "@/components/shared/ManageTabs";
import { PageContainer } from "@/components/shared/PageContainer";
import { RowMenu } from "@/components/shared/RowMenu";
import { SelectField } from "@/components/shared/SelectField";
import { useSearchTerm } from "@/context/SearchContext";
import { comingSoonHref } from "@/lib/coming-soon";
import { ARTISAN_JOBS, JOB_FILTERS, JOB_STAGES, matchesJobFilter, type ArtisanJob, type JobFilterKey, type JobStage } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

const ghs = (amount: number) => `GHS ${amount.toLocaleString("en-US")}`;

const STAGE_PILL: Record<JobStage, { box: string; dot: string }> = {
  booked: { box: "border-[#bfdbfe] bg-[#eff5ff] text-[#1465e6]", dot: "/icons/manage-doc-dot-unsigned.svg" },
  progress: { box: "border-[#fde68a] bg-[#fffbeb] text-[#b45309]", dot: "/icons/manage-doc-dot-later.svg" },
  awaiting: { box: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]", dot: "/icons/manage-doc-dot-urgent.svg" },
  paid: { box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]", dot: "/icons/manage-doc-dot-ok.svg" },
};

/** The columns of the table, so the header and every row line up. */
const COLUMNS = "grid grid-cols-[minmax(0,2.2fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.2fr)_72px_190px] items-center gap-x-6";

const BUTTON = "whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50";

/** Manage · Artisan · Jobs: every job from booked to paid, laid out like the landlord's Listings. There is no jobs API yet, so the jobs are sample data and the stage changes live only on this page. */
export default function ArtisanJobsPage() {
  const router = useRouter();
  const needle = useSearchTerm().trim().toLowerCase();
  const [filter, setFilter] = useState<JobFilterKey>("all");
  const [stageFilter, setStageFilter] = useState<JobStage | "all">("all");
  const [stages, setStages] = useState<Record<string, JobStage>>(() => Object.fromEntries(ARTISAN_JOBS.map((job) => [job.id, job.stage])));
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const comingSoon = (feature: string) => () => router.push(comingSoonHref(feature));

  const jobs = ARTISAN_JOBS.map((job) => ({ ...job, stage: stages[job.id] }));
  const searched = jobs.filter((job) => !needle || `${job.title} ${job.client}`.toLowerCase().includes(needle));
  const shown = searched.filter((job) => matchesJobFilter(job, filter) && (stageFilter === "all" || job.stage === stageFilter));
  const inStage = (...keys: JobStage[]) => jobs.filter((job) => keys.includes(job.stage));
  const sum = (list: ArtisanJob[]) => list.reduce((total, job) => total + job.amount, 0);

  function move(job: ArtisanJob, stage: JobStage, message: string) {
    setStages((current) => ({ ...current, [job.id]: stage }));
    showSuccessToast(message);
  }

  function primaryAction(job: ArtisanJob) {
    if (job.stage === "booked") return { label: "Start job", run: () => move(job, "progress", `${job.title} started`) };
    if (job.stage === "progress") return { label: "Done & invoice", run: () => move(job, "awaiting", `Invoice sent to ${job.client.split(" · ")[0]}`) };
    if (job.stage === "awaiting") return { label: "Send reminder", run: () => showSuccessToast(`Reminder sent to ${job.client.split(" · ")[0]}`) };
    return { label: "Receipt", run: comingSoon("Receipts") };
  }

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer>
        <ManageHeader role="Artisan" action={{ label: "Add job", onClick: comingSoon("Add job") }} />

        <ArtisanTabs active="jobs" />

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Job health</h2>
              <p className="text-[13px] text-[#64748a]">Every job from booked to paid</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#fef3c7] px-2 py-px text-[10px] font-medium leading-4 text-[#b45309]">Sample data</span>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <ManageStat label="Active jobs" hint="Booked or in progress" value={inStage("booked", "progress").length} />
            <ManageStat label="Awaiting payment" hint={`${inStage("awaiting").length} invoiced`} value={ghs(sum(inStage("awaiting")))} />
            <ManageStat label="Paid" hint="Jobs closed and paid" value={ghs(sum(inStage("paid")))} />
            <ManageStat label="Overdue" hint="Past their payment date" value={jobs.filter((job) => job.overdue && job.stage === "awaiting").length} />
          </div>
        </section>

        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
          <div className="flex items-start gap-3 px-6 pt-6">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">All jobs</h2>
              <p className="text-[13px] text-[#64748a]">{shown.length} shown</p>
            </div>
            <SelectField
              value={stageFilter}
              onChange={(value) => setStageFilter(value as JobStage | "all")}
              options={[{ value: "all", label: "All stages" }, ...JOB_STAGES.map((stage) => ({ value: stage.key, label: stage.label }))]}
              aria-label="Stage"
              className="h-auto w-48 shrink-0 rounded-lg border-[#e2e8f0] py-2.5 pl-3.5 pr-3 text-sm font-medium text-[#0f172a]"
            />
          </div>

          <div role="tablist" aria-label="Show" className="no-scrollbar mt-3 flex gap-6 overflow-x-auto border-b border-[#e2e8f0] px-6">
            {JOB_FILTERS.map((option) => {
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
                  <span className={cn("rounded-full px-1.5 text-[11px] font-medium leading-[1.4]", active ? "bg-[#eff5ff] text-[#1465e6]" : "bg-[#f1f5f9] text-[#64748a]")}>{searched.filter((job) => matchesJobFilter(job, option.key)).length}</span>
                </button>
              );
            })}
          </div>

          <div className={cn(COLUMNS, "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]")}>
            <span>Job</span>
            <span>Stage</span>
            <span>Amount</span>
            <span>When</span>
            <span className="text-right">Ref</span>
            <span />
          </div>

          {shown.map((job, index) => {
            const pill = STAGE_PILL[job.stage];
            const action = primaryAction(job);
            return (
              <div key={job.id} className={cn(COLUMNS, "h-20 px-6 py-4 hover:bg-[#fbfcfe]", index > 0 && "border-t border-[#eef2f6]")}>
                <div className="flex min-w-0 flex-col gap-px leading-[1.4]">
                  <span className="truncate text-[15px] font-medium text-[#0f172a]">{job.title}</span>
                  <span className="truncate text-[13px] text-[#64748a]">{job.client}</span>
                </div>
                <div>
                  <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]", pill.box)}>
                    <Image src={pill.dot} alt="" width={6} height={6} />
                    {JOB_STAGES.find((stage) => stage.key === job.stage)?.label}
                  </span>
                  {job.overdue && job.stage === "awaiting" && <span className="ml-2 whitespace-nowrap rounded-full bg-[#fee2e2] px-2 py-0.5 text-[11px] font-medium text-[#b91c1c]">Overdue</span>}
                </div>
                <span className="whitespace-nowrap text-[15px] font-medium text-[#0f172a]">{ghs(job.amount)}</span>
                <span className="truncate text-sm text-[#0f172a]">{job.when}</span>
                <span className="text-right text-[13px] text-[#64748a]">{job.id}</span>
                <div className="flex items-center justify-end gap-3 whitespace-nowrap">
                  <button type="button" onClick={action.run} className={cn(BUTTON, "w-36")}>
                    {action.label}
                  </button>
                  <RowMenu
                    open={menuFor === job.id}
                    onToggle={() => setMenuFor(menuFor === job.id ? null : job.id)}
                    onClose={() => setMenuFor(null)}
                    items={[
                      { label: "Job details", run: comingSoon("Job details") },
                      { label: "Message client", run: comingSoon("Messages") },
                    ]}
                  />
                </div>
              </div>
            );
          })}

          {shown.length === 0 && <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">No jobs match.</p>}
        </section>
      </PageContainer>
    </AppShell>
  );
}
