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
import { useSearchTerm } from "@/context/SearchContext";
import { comingSoonHref } from "@/lib/coming-soon";
import { ARTISAN_WORK_ORDERS, ARTISAN_WORK_ORDER_KPIS, FEATURED_WORK_ORDER_REQUEST, type OrderPriority, type OrderStatus } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

type Filter = "all" | "new" | "progress" | "paid";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "new", label: "New" },
  { key: "progress", label: "In progress" },
  { key: "paid", label: "Paid" },
];

const PRIORITY_TONE: Record<OrderPriority, string> = {
  Urgent: "bg-[#fee2e2] text-[#b91c1c]",
  High: "bg-[#fef3c7] text-[#b45309]",
  Medium: "bg-[#f1f5f9] text-[#334155]",
  Low: "bg-[#f1f5f9] text-[#334155]",
};

const STATUS: Record<Exclude<OrderStatus, "declined">, { label: string; box: string; dot: string }> = {
  new: { label: "New", box: "border-[#bfdbfe] bg-[#eff5ff] text-[#1465e6]", dot: "/icons/manage-doc-dot-unsigned.svg" },
  progress: { label: "In progress", box: "border-[#fde68a] bg-[#fffbeb] text-[#b45309]", dot: "/icons/manage-doc-dot-later.svg" },
  paid: { label: "Paid", box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]", dot: "/icons/manage-doc-dot-ok.svg" },
};

/** The columns of the table, so the header and every row line up. */
const COLUMNS = "grid grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,1.2fr)_88px_190px] items-center gap-x-6";
const BUTTON = "whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50";

/** Manage · Artisan · Work orders (Figma node 1082:33388): jobs sent by landlords and property managers, laid out like the landlord's Listings. There is no work-order API yet, so the orders are sample data and the changes live only on this page. */
export default function ArtisanWorkOrdersPage() {
  const router = useRouter();
  const needle = useSearchTerm().trim().toLowerCase();
  const [filter, setFilter] = useState<Filter>("all");
  const [statuses, setStatuses] = useState<Record<string, OrderStatus>>(() => Object.fromEntries(ARTISAN_WORK_ORDERS.map((order) => [order.id, order.status])));
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const comingSoon = (feature: string) => () => router.push(comingSoonHref(feature));

  const open = ARTISAN_WORK_ORDERS.filter((order) => statuses[order.id] !== "declined");
  const searched = open.filter((order) => !needle || `${order.title} ${order.from.name} ${order.property}`.toLowerCase().includes(needle));
  const shown = searched.filter((order) => filter === "all" || statuses[order.id] === filter);

  function setStatus(id: string, status: OrderStatus, message: string) {
    setStatuses((current) => ({ ...current, [id]: status }));
    showSuccessToast(message);
  }

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer>
        <ManageHeader role="Artisan" action={{ label: "New quote", onClick: comingSoon("New quote") }} />

        <ArtisanTabs active="workOrders" />

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Work order health</h2>
              <p className="text-[13px] text-[#64748a]">Jobs sent to you by landlords and property managers you work with</p>
            </div>
            <button type="button" onClick={comingSoon("Clients I work for")} className={BUTTON}>
              Clients I work for
            </button>
            <span className="shrink-0 rounded-full bg-[#fef3c7] px-2 py-px text-[10px] font-medium leading-4 text-[#b45309]">Sample data</span>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {ARTISAN_WORK_ORDER_KPIS.map((kpi) => (
              <ManageStat key={kpi.id} label={kpi.label} hint={kpi.note ?? ""} value={kpi.value} />
            ))}
          </div>
        </section>

        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
          <div className="flex flex-col gap-1 px-6 pt-6 leading-[1.4]">
            <h2 className="text-[17px] font-semibold text-[#0f172a]">All work orders</h2>
            <p className="text-[13px] text-[#64748a]">{shown.length} shown</p>
          </div>

          <div role="tablist" aria-label="Show" className="no-scrollbar mt-3 flex gap-6 overflow-x-auto border-b border-[#e2e8f0] px-6">
            {FILTERS.map((option) => {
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
                    {searched.filter((order) => option.key === "all" || statuses[order.id] === option.key).length}
                  </span>
                </button>
              );
            })}
          </div>

          <div className={cn(COLUMNS, "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]")}>
            <span>Work order</span>
            <span>From</span>
            <span>Status</span>
            <span>Property</span>
            <span>Priority</span>
            <span />
          </div>

          {shown.map((order, index) => {
            const current = statuses[order.id] as keyof typeof STATUS;
            const status = STATUS[current];
            const isFeatured = order.id === FEATURED_WORK_ORDER_REQUEST.id;
            const callOut = FEATURED_WORK_ORDER_REQUEST.callOut;
            const accept = () => setStatus(order.id, "progress", `${order.id} accepted${isFeatured ? ` at ${callOut} call-out` : ""}`);
            return (
              <div key={order.id} className={cn(COLUMNS, "h-20 px-6 py-4 hover:bg-[#fbfcfe]", index > 0 && "border-t border-[#eef2f6]")}>
                <div className="flex min-w-0 flex-col gap-px leading-[1.4]">
                  <span className="truncate text-[15px] font-medium text-[#0f172a]">{order.title}</span>
                  <span className="truncate text-[13px] text-[#64748a]">{order.detail}</span>
                </div>
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="relative block size-8 shrink-0 overflow-hidden rounded-full bg-[#eef2ff]">
                    <Image src={order.from.avatar} alt="" fill className="object-cover" sizes="32px" />
                  </span>
                  <span className="flex min-w-0 flex-col leading-[1.4]">
                    <span className="truncate text-sm font-medium text-[#0f172a]">{order.from.name}</span>
                    <span className="truncate text-xs text-[#64748a]">{order.from.role}</span>
                  </span>
                </span>
                <div>
                  <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]", status.box)}>
                    <Image src={status.dot} alt="" width={6} height={6} />
                    {status.label}
                  </span>
                </div>
                <span className="truncate text-sm text-[#0f172a]">{order.property}</span>
                <div>
                  <span className={cn("whitespace-nowrap rounded-full px-2.5 py-[3px] text-[11px] font-medium leading-4", PRIORITY_TONE[order.priority])}>{order.priority}</span>
                </div>
                <div className="flex items-center justify-end gap-3 whitespace-nowrap">
                  {current === "new" && (
                    <>
                      <button type="button" onClick={accept} className={BUTTON}>
                        Accept
                      </button>
                      <RowMenu
                        open={menuFor === order.id}
                        onToggle={() => setMenuFor(menuFor === order.id ? null : order.id)}
                        onClose={() => setMenuFor(null)}
                        items={[
                          { label: "Send a quote", run: comingSoon("Send a quote") },
                          { label: "Ask a question", run: comingSoon("Ask a question") },
                          { label: "Decline", run: () => setStatus(order.id, "declined", `${order.id} declined`) },
                        ]}
                      />
                    </>
                  )}
                  {current === "progress" && (
                    <button type="button" onClick={comingSoon("Update work order")} className={BUTTON}>
                      Update
                    </button>
                  )}
                  {current === "paid" && (
                    <button type="button" onClick={comingSoon("Receipt")} className={BUTTON}>
                      Receipt
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {shown.length === 0 && <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">No work orders match.</p>}
        </section>
      </PageContainer>
    </AppShell>
  );
}
