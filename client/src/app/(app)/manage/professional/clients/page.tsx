"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { showSuccessToast } from "@/components/shared/AppToast";
import { AppShell } from "@/components/shared/AppShell";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageStat } from "@/components/shared/ManageOverviewParts";
import { ProfessionalTabs } from "@/components/shared/ManageTabs";
import { NavIcon } from "@/components/shared/NavIcon";
import { PageContainer } from "@/components/shared/PageContainer";
import { useSearchTerm } from "@/context/SearchContext";
import { comingSoonHref } from "@/lib/coming-soon";
import { CLIENT_FILTERS, PROFESSIONAL_CLIENTS, type ClientFilterKey, type ClientStageKind, type MilestoneState } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

const STAGE_PILL: Record<ClientStageKind, { box: string; dot: string }> = {
  design: { box: "border-[#bfdbfe] bg-[#eff5ff] text-[#1465e6]", dot: "/icons/manage-doc-dot-unsigned.svg" },
  permit: { box: "border-[#fde68a] bg-[#fffbeb] text-[#b45309]", dot: "/icons/manage-doc-dot-later.svg" },
  build: { box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]", dot: "/icons/manage-doc-dot-ok.svg" },
  concept: { box: "border-[#bfdbfe] bg-[#eff5ff] text-[#1465e6]", dot: "/icons/manage-doc-dot-unsigned.svg" },
  accepted: { box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]", dot: "/icons/manage-doc-dot-ok.svg" },
};

const MILESTONE_TONE: Record<MilestoneState, string> = {
  done: "bg-[#dcfce7] text-[#15803d]",
  waiting: "bg-[#fef3c7] text-[#b45309]",
  todo: "bg-[#f1f5f9] text-[#334155]",
};

/** The columns of the table, so the header and every row line up. */
const COLUMNS = "grid grid-cols-[minmax(0,2.2fr)_minmax(0,1.5fr)_minmax(0,1.3fr)_88px] items-center gap-x-6";
const BUTTON = "whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50";

const ghs = (amount: number) => `GHS ${amount.toLocaleString("en-US")}`;

/** Manage · Professional · Clients (Figma node 1083:34004): everyone the professional works for, with a project panel for the selected client, laid out like the landlord's Listings. There is no clients API yet, so everything here is sample data. */
export default function ProfessionalClientsPage() {
  const router = useRouter();
  const needle = useSearchTerm().trim().toLowerCase();
  const [filter, setFilter] = useState<ClientFilterKey>("active");
  const [selectedId, setSelectedId] = useState("abena");
  const comingSoon = (feature: string) => () => router.push(comingSoonHref(feature));

  const searched = PROFESSIONAL_CLIENTS.filter((client) => !needle || `${client.name} ${client.project}`.toLowerCase().includes(needle));
  // Only the active clients are in the sample.
  const clients = filter === "past" ? [] : searched;
  const countFor = (key: ClientFilterKey) => (key === "past" ? 0 : searched.length);

  const selected = PROFESSIONAL_CLIENTS.find((client) => client.id === selectedId) ?? PROFESSIONAL_CLIENTS[0];
  const panel = selected.panel;
  const outstanding = PROFESSIONAL_CLIENTS.reduce((total, client) => total + client.balance, 0);

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer>
        <ManageHeader role="Professional" action={{ label: "Add client", onClick: comingSoon("Add client") }} />

        <ProfessionalTabs active="clients" />

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Client health</h2>
              <p className="text-[13px] text-[#64748a]">Everyone you work for, with their projects, files, invoices and notes</p>
            </div>
            <button type="button" onClick={comingSoon("Import contacts")} className={BUTTON}>
              Import contacts
            </button>
            <span className="shrink-0 rounded-full bg-[#fef3c7] px-2 py-px text-[10px] font-medium leading-4 text-[#b45309]">Sample data</span>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <ManageStat label="Active clients" hint="With a project open" value={PROFESSIONAL_CLIENTS.length} />
            <ManageStat label="Outstanding" hint="Invoiced and not yet paid" value={ghs(outstanding)} />
            <ManageStat label="With a balance" hint="Waiting on payment" value={PROFESSIONAL_CLIENTS.filter((client) => client.balance > 0).length} />
          </div>
        </section>

        <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
          <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
            <div className="flex flex-col gap-1 px-6 pt-6 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">All clients</h2>
              <p className="text-[13px] text-[#64748a]">{clients.length} shown</p>
            </div>

            <div role="tablist" aria-label="Show" className="no-scrollbar mt-3 flex gap-6 overflow-x-auto border-b border-[#e2e8f0] px-6">
              {CLIENT_FILTERS.map((option) => {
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
                    <span className={cn("rounded-full px-1.5 text-[11px] font-medium leading-[1.4]", active ? "bg-[#eff5ff] text-[#1465e6]" : "bg-[#f1f5f9] text-[#64748a]")}>{countFor(option.key)}</span>
                  </button>
                );
              })}
            </div>

            <div className={cn(COLUMNS, "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]")}>
              <span>Client</span>
              <span>Project</span>
              <span>Stage</span>
              <span className="text-right">Balance</span>
            </div>

            {clients.map((client, index) => {
              const pill = STAGE_PILL[client.stage.kind];
              return (
                <button
                  key={client.id}
                  type="button"
                  aria-pressed={client.id === selectedId}
                  onClick={() => setSelectedId(client.id)}
                  className={cn(COLUMNS, "h-20 px-6 py-4 text-left hover:bg-[#fbfcfe]", index > 0 && "border-t border-[#eef2f6]", client.id === selectedId && "bg-[#f8fafc]")}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="relative block size-10 shrink-0 overflow-hidden rounded-full bg-[#eef2ff]">
                      <Image src={client.avatar} alt="" fill className="object-cover" sizes="40px" />
                    </span>
                    <span className="flex min-w-0 flex-col leading-[1.4]">
                      <span className="truncate text-[15px] font-medium text-[#0f172a]">{client.name}</span>
                      <span className="truncate text-[13px] text-[#64748a]">{client.since}</span>
                    </span>
                  </span>
                  <span className="truncate text-sm text-[#0f172a]">{client.project}</span>
                  <span>
                    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]", pill.box)}>
                      <Image src={pill.dot} alt="" width={6} height={6} />
                      {client.stage.label}
                    </span>
                  </span>
                  <span className="whitespace-nowrap text-right text-[15px] font-medium text-[#0f172a]">{ghs(client.balance)}</span>
                </button>
              );
            })}

            {clients.length === 0 && <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">{filter === "past" ? "Past clients aren’t in this sample." : "No clients match."}</p>}
          </section>

          <section className="flex w-full shrink-0 flex-col gap-3 rounded-2xl border border-[#e2e8f0] bg-white p-6 xl:w-[400px]">
            <div className="flex items-center gap-3">
              <span className="relative block size-12 shrink-0 overflow-hidden rounded-full bg-[#eef2ff]">
                <Image src={panel?.avatar ?? selected.avatar} alt="" fill className="object-cover" sizes="48px" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.4]">
                <h2 className="truncate text-[17px] font-semibold text-[#0f172a]">{selected.name}</h2>
                <p className="truncate text-[13px] text-[#64748a]">{panel?.subtitle ?? selected.project}</p>
              </div>
            </div>

            {panel ? (
              <>
                <div className="flex flex-col gap-2">
                  <h3 className="text-[13px] font-semibold leading-[19px] text-[#0f172a]">Milestones</h3>
                  {panel.milestones.map((milestone) => (
                    <div key={milestone.label} className="flex items-start justify-between gap-3 text-[13px] leading-[19px] text-[#334155]">
                      <span>{milestone.label}</span>
                      <span className={cn("shrink-0 whitespace-nowrap rounded-full px-2.5 py-[3px] text-[11px] font-medium leading-4", MILESTONE_TONE[milestone.state])}>{milestone.note}</span>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-[13px] font-semibold leading-[19px] text-[#0f172a]">Files</h3>
                  {panel.files.map((file) => (
                    <button key={file} type="button" onClick={comingSoon("Open file")} className="flex items-center gap-1.5 text-left text-[13px] font-medium leading-[19px] text-[#1465e6] hover:underline">
                      <NavIcon icon="/icons/attachment-01.svg" size={14} className="shrink-0 bg-[#1465e6]" />
                      {file}
                    </button>
                  ))}
                </div>
                <dl className="flex flex-col gap-1.5 text-[13px] leading-[19px]">
                  <div className="flex justify-between">
                    <dt className="text-[#64748a]">Invoiced</dt>
                    <dd className="font-medium text-[#0f172a]">{ghs(panel.invoiced)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#64748a]">Paid</dt>
                    <dd className="font-medium text-[#0f172a]">{ghs(panel.paid)}</dd>
                  </div>
                  <div className="flex justify-between font-bold text-[#0f172a]">
                    <dt>Balance</dt>
                    <dd>{ghs(panel.invoiced - panel.paid)}</dd>
                  </div>
                </dl>
              </>
            ) : (
              <p className="rounded-xl bg-[#f8fafc] p-3.5 text-[13px] leading-[19px] text-[#64748a]">Milestones, files and billing for {selected.name} aren’t in this sample.</p>
            )}

            <div className="flex gap-2">
              <button type="button" onClick={comingSoon("Messages")} className={cn(BUTTON, "min-w-0 flex-1")}>
                Message
              </button>
              <button type="button" onClick={() => showSuccessToast(`Invoice sent to ${selected.name}`)} className={cn(BUTTON, "min-w-0 flex-1")}>
                Send invoice
              </button>
            </div>
          </section>
        </div>
      </PageContainer>
    </AppShell>
  );
}
