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
import { LEASE_DEPOSITS_HELD, LEASE_TAB_COUNTS, MANAGE_LEASES, type DocumentTone, type LeaseFilterKey } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

const TABS: { key: LeaseFilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "renewal", label: "Renewal due" },
  { key: "moving", label: "Moving out" },
  { key: "overdue", label: "Overdue" },
  { key: "past", label: "Past" },
];

const PILL: Record<DocumentTone, { box: string; dot: string }> = {
  unsigned: { box: "border-[#bfdbfe] bg-[#eff5ff] text-[#1465e6]", dot: "/icons/manage-doc-dot-unsigned.svg" },
  urgent: { box: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]", dot: "/icons/manage-doc-dot-urgent.svg" },
  later: { box: "border-[#e2e8f0] bg-[#f8fafc] text-[#475569]", dot: "/icons/manage-doc-dot-later.svg" },
  ok: { box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]", dot: "/icons/manage-doc-dot-ok.svg" },
};

const COLUMNS = "grid grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1.5fr)_88px_190px] items-center gap-x-6";
const PROPERTIES = [{ value: "all", label: "All properties" }, ...Array.from(new Set(MANAGE_LEASES.map((lease) => lease.unit.split(" · ")[0]))).map((name) => ({ value: name, label: name }))];
const ghs = (amount: number) => `GHS ${amount.toLocaleString("en-US")}`;

/** Manage · Tenancies (Figma node 1727:58712): leases, renewals and move-outs. There is no tenancies API yet, so every figure here is sample data. */
export default function ManageTenanciesPage() {
  const router = useRouter();
  const [tab, setTab] = useState<LeaseFilterKey>("all");
  const [property, setProperty] = useState("all");
  const [menuId, setMenuId] = useState<string | null>(null);
  const comingSoon = (feature: string) => () => router.push(comingSoonHref(feature));

  const needle = useSearchTerm();
  const shown = useMemo(() => {
    if (tab === "past") return [];
    return MANAGE_LEASES.filter((lease) => (tab === "all" || lease.filter === tab) && (property === "all" || lease.unit.startsWith(property)) && (!needle || `${lease.tenant} ${lease.unit} ${lease.details}`.toLowerCase().includes(needle)));
  }, [needle, property, tab]);

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer className="gap-6">
        <ManageHeader />
        <ManageTabs active="tenancies" />

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Lease health</h2>
              <p className="text-[13px] text-[#64748a]">Leases that need you soon</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#fef3c7] px-2 py-px text-[10px] font-medium leading-4 text-[#b45309]">Sample data</span>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <ManageStat label="Active leases" hint="Across 4 properties" value={LEASE_TAB_COUNTS.all} />
            <ManageStat label="Renewals due" hint="In the next 60 days" value={LEASE_TAB_COUNTS.renewal} />
            <ManageStat label="Moving out" hint="Leaves 31 Dec" value={LEASE_TAB_COUNTS.moving} />
            <ManageStat label="Deposits held" hint="Kept safe in Biltlinx escrow" value={ghs(LEASE_DEPOSITS_HELD)} />
          </div>
        </section>

        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
          <div className="flex items-start gap-3 px-6 pt-6">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Leases</h2>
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
                  <span className={cn("rounded-full px-1.5 text-[11px] font-medium leading-[1.4]", active ? "bg-[#eff5ff] text-[#1465e6]" : "bg-[#f1f5f9] text-[#64748a]")}>{LEASE_TAB_COUNTS[item.key]}</span>
                </button>
              );
            })}
          </div>

          <div className={cn(COLUMNS, "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]")}>
            <span>Tenant</span>
            <span>Status</span>
            <span>Rent</span>
            <span>Lease ends</span>
            <span className="text-right">Days left</span>
            <span />
          </div>

          {shown.map((lease, index) => (
            <div key={lease.id} className={cn(COLUMNS, "h-20 px-6 py-4", index > 0 && "border-t border-[#eef2f6]")}>
              <div className="flex min-w-0 items-center gap-4 pr-4">
                <span className="relative block size-14 shrink-0 overflow-hidden rounded-lg bg-[#eef2ff]">
                  <Image src={lease.image} alt="" fill sizes="56px" className="object-cover" />
                </span>
                <button type="button" onClick={comingSoon("Tenancy details")} className="flex min-w-0 flex-1 flex-col items-start gap-px text-left leading-[1.4]">
                  <span className="w-full truncate text-[15px] font-medium text-[#0f172a]">{lease.tenant}</span>
                  <span className="w-full truncate text-[13px] text-[#64748a]">{lease.unit}</span>
                  <span className="w-full truncate text-xs text-[#94a3b8]">{lease.details}</span>
                </button>
              </div>

              <div>
                <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]", PILL[lease.status.tone].box)}>
                  <Image src={PILL[lease.status.tone].dot} alt="" width={6} height={6} />
                  {lease.status.label}
                </span>
              </div>

              <span className="whitespace-nowrap text-[15px] font-medium text-[#0f172a]">{ghs(lease.rent)} / month</span>

              <div className="flex flex-col gap-0.5 leading-[1.4]">
                <span className="flex items-center gap-2">
                  <span className="whitespace-nowrap text-sm text-[#0f172a]">{lease.ends}</span>
                  {lease.badge && <span className="whitespace-nowrap rounded-full bg-[#fef3c7] px-2 py-0.5 text-[11px] font-medium text-[#b45309]">{lease.badge}</span>}
                </span>
                {lease.endsNote && <span className="whitespace-nowrap text-xs text-[#64748a]">{lease.endsNote}</span>}
              </div>

              <span className="text-right text-[15px] font-medium text-[#0f172a]">{lease.daysLeft ?? "—"}</span>

              <div className="flex items-center justify-end gap-3">
                <button type="button" onClick={comingSoon(lease.action)} className="whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50">
                  {lease.action}
                </button>
                <RowMenu
                  open={menuId === lease.id}
                  onToggle={() => setMenuId(menuId === lease.id ? null : lease.id)}
                  onClose={() => setMenuId(null)}
                  items={[
                    { label: "View lease", run: comingSoon("Tenancy details") },
                    { label: "Message tenant", run: comingSoon("Messaging tenants") },
                  ]}
                />
              </div>
            </div>
          ))}

          {shown.length === 0 && <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">{tab === "past" ? "Past leases aren’t in this sample." : "No leases match."}</p>}
        </section>
      </PageContainer>
    </AppShell>
  );
}
