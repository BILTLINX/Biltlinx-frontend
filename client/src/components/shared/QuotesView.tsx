"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AppShell } from "@/components/shared/AppShell";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageStat } from "@/components/shared/ManageOverviewParts";
import { PageContainer } from "@/components/shared/PageContainer";
import { useSearchTerm } from "@/context/SearchContext";
import { comingSoonHref } from "@/lib/coming-soon";
import { QUOTE_FILTERS, matchesQuoteFilter, type MANAGE_ROLES, type QuoteFilterKey, type QuoteKind } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

const ghs = (amount: number) => `GHS ${amount.toLocaleString("en-US")}`;

const STATUS_PILL: Record<QuoteKind, { box: string; dot: string }> = {
  viewed: { box: "border-[#fde68a] bg-[#fffbeb] text-[#b45309]", dot: "/icons/manage-doc-dot-later.svg" },
  waiting: { box: "border-[#e2e8f0] bg-[#f8fafc] text-[#475569]", dot: "/icons/manage-doc-dot-later.svg" },
  accepted: { box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]", dot: "/icons/manage-doc-dot-ok.svg" },
  expiring: { box: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]", dot: "/icons/manage-doc-dot-urgent.svg" },
  declined: { box: "border-[#e2e8f0] bg-[#f8fafc] text-[#475569]", dot: "/icons/manage-doc-dot-unsigned.svg" },
};

/** The columns of the table, so the header and every row line up. */
const COLUMNS = "grid grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,1fr)_72px_190px] items-center gap-x-6";
const BUTTON = "whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50";

export interface QuoteRow {
  id: string;
  title: string;
  detail: string;
  client: { name: string; avatar: string };
  amount: number;
  sent: string;
  status: { kind: QuoteKind; label: string };
  action: string;
}

interface QuotesViewProps {
  role: (typeof MANAGE_ROLES)[number];
  /** The module tab row for this workspace. */
  tabs: ReactNode;
  /** What the amount is called: "Amount" for a job quote, "Fee" for a fee proposal. */
  amountLabel: string;
  stats: { id: string; label: string; value: string; note?: string }[];
  quotes: QuoteRow[];
  onAct: (quote: QuoteRow) => void;
}

/** The Quotes page of an artisan or professional workspace, laid out like the landlord's Listings: quotes sent, who has seen them and which became work. There is no quotes API yet, so the quotes are sample data. */
export function QuotesView({ role, tabs, amountLabel, stats, quotes, onAct }: QuotesViewProps) {
  const router = useRouter();
  const needle = useSearchTerm().trim().toLowerCase();
  const [filter, setFilter] = useState<QuoteFilterKey>("All");
  const comingSoon = (feature: string) => () => router.push(comingSoonHref(feature));

  const searched = quotes.filter((quote) => !needle || `${quote.title} ${quote.detail} ${quote.client.name}`.toLowerCase().includes(needle));
  const shown = searched.filter((quote) => matchesQuoteFilter(quote, filter));

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer>
        <ManageHeader role={role} action={{ label: "New quote", onClick: comingSoon("New quote") }} />

        {tabs}

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Quote health</h2>
              <p className="text-[13px] text-[#64748a]">Quotes you’ve sent, and the ones that became work</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#fef3c7] px-2 py-px text-[10px] font-medium leading-4 text-[#b45309]">Sample data</span>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((stat) => (
              <ManageStat key={stat.id} label={stat.label} hint={stat.note ?? ""} value={stat.value} />
            ))}
          </div>
        </section>

        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
          <div className="flex items-start gap-3 px-6 pt-6">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">All quotes</h2>
              <p className="text-[13px] text-[#64748a]">{shown.length} shown</p>
            </div>
            <button type="button" onClick={comingSoon("Quote templates")} className={cn(BUTTON, "shrink-0")}>
              Templates
            </button>
          </div>

          <div role="tablist" aria-label="Show" className="no-scrollbar mt-3 flex gap-6 overflow-x-auto border-b border-[#e2e8f0] px-6">
            {QUOTE_FILTERS.map((option) => {
              const active = option === filter;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(option)}
                  className={cn("-mb-px flex shrink-0 items-center gap-2 border-b-2 px-1 pb-3 text-sm leading-[1.4]", active ? "border-[#1465e6] font-semibold text-[#0f172a]" : "border-transparent font-normal text-[#475569] hover:text-[#0f172a]")}
                >
                  {option}
                  <span className={cn("rounded-full px-1.5 text-[11px] font-medium leading-[1.4]", active ? "bg-[#eff5ff] text-[#1465e6]" : "bg-[#f1f5f9] text-[#64748a]")}>{searched.filter((quote) => matchesQuoteFilter(quote, option)).length}</span>
                </button>
              );
            })}
          </div>

          <div className={cn(COLUMNS, "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]")}>
            <span>Quote</span>
            <span>Client</span>
            <span>Status</span>
            <span>{amountLabel}</span>
            <span className="text-right">Sent</span>
            <span />
          </div>

          {shown.map((quote, index) => {
            const pill = STATUS_PILL[quote.status.kind];
            return (
              <div key={quote.id} className={cn(COLUMNS, "h-20 px-6 py-4 hover:bg-[#fbfcfe]", index > 0 && "border-t border-[#eef2f6]")}>
                <div className="flex min-w-0 flex-col gap-px leading-[1.4]">
                  <span className="truncate text-[15px] font-medium text-[#0f172a]">{quote.title}</span>
                  <span className="truncate text-[13px] text-[#64748a]">{quote.detail}</span>
                </div>
                <span className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-[#0f172a]">
                  <span className="relative block size-8 shrink-0 overflow-hidden rounded-full bg-[#eef2ff]">
                    <Image src={quote.client.avatar} alt="" fill className="object-cover" sizes="32px" />
                  </span>
                  <span className="truncate">{quote.client.name}</span>
                </span>
                <div>
                  <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]", pill.box)}>
                    <Image src={pill.dot} alt="" width={6} height={6} />
                    {quote.status.label}
                  </span>
                </div>
                <span className="whitespace-nowrap text-[15px] font-medium text-[#0f172a]">{ghs(quote.amount)}</span>
                <span className="whitespace-nowrap text-right text-sm text-[#0f172a]">{quote.sent}</span>
                <div className="flex items-center justify-end">
                  <button type="button" onClick={() => onAct(quote)} className={BUTTON}>
                    {quote.action}
                  </button>
                </div>
              </div>
            );
          })}

          {shown.length === 0 && <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">{filter === "Drafts" ? "You have no draft quotes." : "No quotes match."}</p>}
        </section>
      </PageContainer>
    </AppShell>
  );
}
