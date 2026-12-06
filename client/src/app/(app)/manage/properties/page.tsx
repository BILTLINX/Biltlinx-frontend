"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { showSuccessToast } from "@/components/shared/AppToast";
import { AppShell } from "@/components/shared/AppShell";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageStat } from "@/components/shared/ManageOverviewParts";
import { ManageTabs } from "@/components/shared/ManageTabs";
import { PageContainer } from "@/components/shared/PageContainer";
import { SelectField } from "@/components/shared/SelectField";
import { useSearchTerm } from "@/context/SearchContext";
import { comingSoonHref } from "@/lib/coming-soon";
import { COLLECTION_CHART, MANAGE_PROPERTIES, OVERDUE_TENANTS, type ManageProperty, type PropertyTone } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

type Tab = "all" | "vacancy" | "let" | "repair";

const TABS: { key: Tab; label: string; matches: (property: ManageProperty) => boolean }[] = [
  { key: "all", label: "All", matches: () => true },
  { key: "vacancy", label: "Has a vacancy", matches: (property) => property.let < property.units },
  { key: "let", label: "Fully let", matches: (property) => property.let === property.units },
  { key: "repair", label: "Under repair", matches: (property) => property.status.tone === "repair" },
];

/** The status pill of a property (Figma "Status pill"), with the dots already used for documents. */
const PILL: Record<PropertyTone, { box: string; dot: string }> = {
  vacancy: { box: "border-[#bfdbfe] bg-[#eff5ff] text-[#1465e6]", dot: "/icons/manage-doc-dot-unsigned.svg" },
  ok: { box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]", dot: "/icons/manage-doc-dot-ok.svg" },
  repair: { box: "border-[#e2e8f0] bg-[#f8fafc] text-[#475569]", dot: "/icons/manage-doc-dot-later.svg" },
};

/** The columns of the table, so the header and every row line up. */
const COLUMNS = "grid grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.3fr)_72px_190px] gap-x-6 items-center";

/** The tallest bar of the chart is this many pixels, for the tallest figure in it. */
const CHART_HEIGHT = 150;

const ghs = (amount: number) => `GHS ${amount.toLocaleString("en-US")}`;

/** Manage · Properties & units (Figma node 1727:57482): how the buildings are doing, rent collected against expected, who is late, and each property. There is no rentals API yet, so every figure is sample data. */
export default function ManagePropertiesPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("all");
  const [area, setArea] = useState("all");
  const comingSoon = (feature: string) => () => router.push(comingSoonHref(feature));

  const needle = useSearchTerm();
  const inArea = useMemo(() => MANAGE_PROPERTIES.filter((property) => (area === "all" || property.area === area) && (!needle || `${property.name} ${property.meta}`.toLowerCase().includes(needle))), [area, needle]);
  const shown = inArea.filter(TABS.find((item) => item.key === tab)?.matches ?? (() => true));
  const areas = [...new Set(MANAGE_PROPERTIES.map((property) => property.area))];

  const units = MANAGE_PROPERTIES.reduce((sum, property) => sum + property.units, 0);
  const unitsLet = MANAGE_PROPERTIES.reduce((sum, property) => sum + property.let, 0);
  const rent = MANAGE_PROPERTIES.reduce((sum, property) => sum + property.rent, 0);
  const overdue = OVERDUE_TENANTS.reduce((sum, tenant) => sum + tenant.amount, 0);
  const needLook = MANAGE_PROPERTIES.filter((property) => property.status.tone !== "ok").length;
  const chartMax = Math.max(...COLLECTION_CHART.flatMap((month) => [month.expected, month.collected]));
  const bar = (value: number) => `${(value / chartMax) * CHART_HEIGHT}px`;

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer className="gap-6">
        <ManageHeader />
        <ManageTabs active="properties" />

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Property health</h2>
              <p className="text-[13px] text-[#64748a]">How your rentals are doing</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#fef3c7] px-2 py-px text-[10px] font-medium leading-4 text-[#b45309]">Sample data</span>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <ManageStat label="Properties" hint="Buildings you manage" value={MANAGE_PROPERTIES.length} />
            <ManageStat label="Units let" hint={`${Math.round((unitsLet / units) * 100)}% of units are let`} value={`${unitsLet} of ${units}`} />
            <ManageStat label="Rent each month" hint={`${ghs(overdue)} of it is overdue`} value={`GHS ${(rent / 1000).toFixed(1)}k`} />
            <ManageStat label="Need a look" hint="A vacancy or a repair" value={needLook} />
          </div>
        </section>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
          <section className="flex min-w-0 flex-1 flex-col gap-3 rounded-2xl border border-[#e2e8f0] bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-bold leading-[23px] text-[#0f172a]">Collected vs expected · 2026</h2>
              <button type="button" onClick={comingSoon("Download")} className="shrink-0 whitespace-nowrap text-[13px] font-medium text-[#1465e6]">
                Download ›
              </button>
            </div>
            <div role="img" aria-label="Rent collected against rent expected, May to October" className="flex h-[180px] items-end gap-3.5">
              {COLLECTION_CHART.map((month) => (
                <div key={month.month} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                  <div className="flex items-end gap-1">
                    <span className="block w-[18px] rounded bg-[#dbeafe]" style={{ height: bar(month.expected) }} />
                    <span className="block w-[18px] rounded bg-[#1465e6]" style={{ height: bar(month.collected) }} />
                  </div>
                  <span className="text-xs font-medium leading-[17px] text-[#64748a]">{month.month}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-4 text-xs font-medium leading-[17px] text-[#64748a]">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-[#dbeafe]" />
                Expected
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-[#1465e6]" />
                Collected
              </span>
            </div>
          </section>

          <section className="flex w-full shrink-0 flex-col gap-3 rounded-2xl border border-[#e2e8f0] bg-white p-5 lg:w-[380px]">
            <h2 className="text-base font-bold leading-[23px] text-[#0f172a]">Overdue</h2>
            {OVERDUE_TENANTS.map((tenant) => (
              <div key={tenant.id} className="flex items-center gap-2.5">
                <Image src={tenant.avatar} alt="" width={36} height={36} className="size-9 shrink-0 rounded-full object-cover" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[13px] font-semibold leading-[19px] text-[#0f172a]">{tenant.name}</span>
                  <span className="truncate text-xs leading-[17px] text-[#dc2626]">{tenant.note}</span>
                </span>
                <span className="shrink-0 text-[13px] font-bold leading-[19px] text-[#0f172a]">{ghs(tenant.amount)}</span>
              </div>
            ))}
            <button type="button" onClick={() => showSuccessToast(`Reminders sent to ${OVERDUE_TENANTS.length} tenants`)} className="flex h-[38px] items-center justify-center rounded-[10px] bg-[#eff5ff] px-4 text-sm font-medium text-[#1465e6] hover:bg-[#e2edff]">
              Send reminders
            </button>
            <p className="text-xs leading-[17px] text-[#64748a]">Reminders go by SMS and in-app. Late fees follow the terms in each tenancy.</p>
          </section>
        </div>

        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
          <div className="flex items-start gap-3 px-6 pt-6">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Your properties</h2>
              <p className="text-[13px] text-[#64748a]">{shown.length} shown</p>
            </div>
            <SelectField
              value={area}
              onChange={setArea}
              options={[{ value: "all", label: "All areas" }, ...areas.map((name) => ({ value: name, label: name }))]}
              aria-label="Area"
              className="h-auto w-44 shrink-0 rounded-lg border-[#e2e8f0] py-2.5 pl-3.5 pr-3 text-sm font-medium text-[#0f172a]"
            />
          </div>

          <div role="tablist" aria-label="Show" className="no-scrollbar mt-3 flex gap-6 overflow-x-auto border-b border-[#e2e8f0] px-6">
            {TABS.map((item) => {
              const active = item.key === tab;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.key)}
                  className={cn("-mb-px flex shrink-0 items-center gap-2 border-b-2 px-1 pb-3 text-sm leading-[1.4]", active ? "border-[#1465e6] font-semibold text-[#0f172a]" : "border-transparent font-normal text-[#475569] hover:text-[#0f172a]")}
                >
                  {item.label}
                  <span className={cn("rounded-full px-1.5 text-[11px] font-medium leading-[1.4]", active ? "bg-[#eff5ff] text-[#1465e6]" : "bg-[#f1f5f9] text-[#64748a]")}>{inArea.filter(item.matches).length}</span>
                </button>
              );
            })}
          </div>

          <div>
            <div>
              <div className={cn(COLUMNS, "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]")}>
                <span>Property</span>
                <span>Status</span>
                <span>Rent / month</span>
                <span>Units let</span>
                <span className="text-right">Repairs</span>
                <span />
              </div>

              {shown.map((property, index) => {
                const pill = PILL[property.status.tone];
                return (
                  <div key={property.id} className={cn(COLUMNS, "h-20 px-6 py-4", index > 0 && "border-t border-[#eef2f6]")}>
                    <div className="flex min-w-0 items-center gap-4 pr-4">
                      <span className="relative block size-14 shrink-0 overflow-hidden rounded-lg bg-[#eef2ff]">
                        <Image src={property.image} alt="" fill sizes="56px" className="object-cover" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-px leading-[1.4]">
                        <span className="truncate text-[15px] font-medium text-[#0f172a]">{property.name}</span>
                        <span className="truncate text-[13px] text-[#64748a]">{property.meta}</span>
                        <span className="truncate text-xs text-[#94a3b8]">{property.details}</span>
                      </span>
                    </div>

                    <div>
                      <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]", pill.box)}>
                        <Image src={pill.dot} alt="" width={6} height={6} />
                        {property.status.label}
                      </span>
                    </div>

                    <span className="whitespace-nowrap text-[15px] font-medium text-[#0f172a]">{ghs(property.rent)}</span>

                    <div className="flex flex-col gap-0.5 leading-[1.4]">
                      <span className="flex items-center gap-2">
                        <span className="whitespace-nowrap text-sm text-[#0f172a]">
                          {property.let} of {property.units} let
                        </span>
                        {property.badge && <span className="whitespace-nowrap rounded-full bg-[#fef3c7] px-2 py-0.5 text-[11px] font-medium text-[#b45309]">{property.badge}</span>}
                      </span>
                      {property.letNote && <span className="whitespace-nowrap text-xs text-[#64748a]">{property.letNote}</span>}
                    </div>

                    <span className="text-right text-[15px] font-medium text-[#0f172a]">{property.repairs ?? "—"}</span>

                    <div className="flex items-center justify-end gap-3">
                      <button type="button" onClick={comingSoon(property.action)} className="whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50">
                        {property.action}
                      </button>
                      <button type="button" aria-label={`More actions for ${property.name}`} onClick={comingSoon("Property actions")} className="flex rounded-lg p-1.5 hover:bg-gray-50">
                        <Image src="/icons/manage-more.svg" alt="" width={20} height={20} />
                      </button>
                    </div>
                  </div>
                );
              })}

              {shown.length === 0 && <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">No properties match.</p>}
            </div>
          </div>
        </section>
      </PageContainer>
    </AppShell>
  );
}
