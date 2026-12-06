"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { showSuccessToast } from "@/components/shared/AppToast";
import { AppShell } from "@/components/shared/AppShell";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageStat } from "@/components/shared/ManageOverviewParts";
import { PageContainer } from "@/components/shared/PageContainer";
import { useSearchTerm } from "@/context/SearchContext";
import { comingSoonHref } from "@/lib/coming-soon";
import { INVOICE_FILTERS, matchesInvoiceFilter, type ArtisanInvoice, type InvoiceFilterKey, type InvoiceKind, type MANAGE_ROLES } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

const ghs = (amount: number) => `GHS ${amount.toLocaleString("en-US")}`;

const STATUS_PILL: Record<InvoiceKind, { box: string; dot: string }> = {
  overdue: { box: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]", dot: "/icons/manage-doc-dot-urgent.svg" },
  held: { box: "border-[#fde68a] bg-[#fffbeb] text-[#b45309]", dot: "/icons/manage-doc-dot-later.svg" },
  payout: { box: "border-[#bfdbfe] bg-[#eff5ff] text-[#1465e6]", dot: "/icons/manage-doc-dot-unsigned.svg" },
  paid: { box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]", dot: "/icons/manage-doc-dot-ok.svg" },
};

/** The columns of the table, so the header and every row line up. */
const COLUMNS = "grid grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,1fr)_88px] items-center gap-x-6";
const BUTTON = "whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50 disabled:opacity-60";

interface PaymentsViewProps {
  role: (typeof MANAGE_ROLES)[number];
  /** The module tab row for this workspace. */
  tabs: ReactNode;
  available: number;
  /** The figures after "Available to pay out". */
  kpis: { id: string; label: string; value: string; note?: string }[];
  payoutPlan: { next: string; account: string; schedule: string };
  invoices: ArtisanInvoice[];
}

/** The Payments page of an artisan or professional workspace, laid out like the landlord's Listings: invoices, money held for work in progress and payouts. There is no payments API yet, so every figure is sample data. */
export function PaymentsView({ role, tabs, available: initialAvailable, kpis, payoutPlan, invoices: allInvoices }: PaymentsViewProps) {
  const router = useRouter();
  const needle = useSearchTerm().trim().toLowerCase();
  const [filter, setFilter] = useState<InvoiceFilterKey>("All");
  const [available, setAvailable] = useState(initialAvailable);
  const comingSoon = (feature: string) => () => router.push(comingSoonHref(feature));

  const searched = allInvoices.filter((invoice) => !needle || `${invoice.id} ${invoice.client.name} ${invoice.job}`.toLowerCase().includes(needle));
  const shown = searched.filter((invoice) => matchesInvoiceFilter(invoice, filter));

  function payOut() {
    showSuccessToast(`${ghs(available)} is on its way to ${payoutPlan.account}`);
    setAvailable(0);
  }

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer>
        <ManageHeader role={role} action={{ label: "New invoice", onClick: comingSoon("New invoice") }} />

        {tabs}

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Payment health</h2>
              <p className="text-[13px] text-[#64748a]">Invoices, money held for work in progress and payouts to your mobile money</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#fef3c7] px-2 py-px text-[10px] font-medium leading-4 text-[#b45309]">Sample data</span>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <ManageStat label="Available to pay out" hint="Ready to send" value={ghs(available)} />
            {kpis.map((kpi) => (
              <ManageStat key={kpi.id} label={kpi.label} hint={kpi.note ?? ""} value={kpi.value} />
            ))}
          </div>
          <div className="flex flex-col gap-3 rounded-xl border border-[#e2e8f0] bg-[#fbfcfe] p-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.4]">
              <p className="text-[15px] font-semibold text-[#0f172a]">Next automatic payout: {payoutPlan.next}</p>
              <p className="text-[13px] text-[#64748a]">
                To {payoutPlan.account} · {payoutPlan.schedule}
              </p>
            </div>
            <button type="button" onClick={comingSoon("Payout settings")} className={BUTTON}>
              Payout settings
            </button>
            <button type="button" onClick={payOut} disabled={available === 0} className={BUTTON}>
              {available === 0 ? "Nothing to pay out" : `Pay out ${ghs(available)} now`}
            </button>
          </div>
        </section>

        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
          <div className="flex flex-col gap-1 px-6 pt-6 leading-[1.4]">
            <h2 className="text-[17px] font-semibold text-[#0f172a]">All invoices</h2>
            <p className="text-[13px] text-[#64748a]">{shown.length} shown</p>
          </div>

          <div role="tablist" aria-label="Show" className="no-scrollbar mt-3 flex gap-6 overflow-x-auto border-b border-[#e2e8f0] px-6">
            {INVOICE_FILTERS.map((option) => {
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
                  <span className={cn("rounded-full px-1.5 text-[11px] font-medium leading-[1.4]", active ? "bg-[#eff5ff] text-[#1465e6]" : "bg-[#f1f5f9] text-[#64748a]")}>{searched.filter((invoice) => matchesInvoiceFilter(invoice, option)).length}</span>
                </button>
              );
            })}
          </div>

          <div className={cn(COLUMNS, "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]")}>
            <span>Invoice</span>
            <span>Client</span>
            <span>Status</span>
            <span>Amount</span>
            <span className="text-right">Due</span>
          </div>

          {shown.map((invoice, index) => {
            const pill = STATUS_PILL[invoice.status.kind];
            return (
              <div key={invoice.id + invoice.job} className={cn(COLUMNS, "h-20 px-6 py-4 hover:bg-[#fbfcfe]", index > 0 && "border-t border-[#eef2f6]")}>
                <div className="flex min-w-0 flex-col gap-px leading-[1.4]">
                  <span className="truncate text-[15px] font-medium text-[#0f172a]">{invoice.id}</span>
                  <span className="truncate text-[13px] text-[#64748a]">{invoice.job}</span>
                </div>
                <span className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-[#0f172a]">
                  {invoice.client.avatar && (
                    <span className="relative block size-8 shrink-0 overflow-hidden rounded-full bg-[#eef2ff]">
                      <Image src={invoice.client.avatar} alt="" fill className="object-cover" sizes="32px" />
                    </span>
                  )}
                  <span className="truncate">{invoice.client.name}</span>
                </span>
                <div>
                  <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]", pill.box)}>
                    <Image src={pill.dot} alt="" width={6} height={6} />
                    {invoice.status.label}
                  </span>
                </div>
                <span className="whitespace-nowrap text-[15px] font-medium text-[#0f172a]">{ghs(invoice.amount)}</span>
                <span className="whitespace-nowrap text-right text-sm text-[#0f172a]">{invoice.due}</span>
              </div>
            );
          })}

          {shown.length === 0 && <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">No invoices match.</p>}
        </section>
      </PageContainer>
    </AppShell>
  );
}
