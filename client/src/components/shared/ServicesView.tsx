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
import type { ArtisanService, MANAGE_ROLES } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

const LINK = "shrink-0 whitespace-nowrap text-[13px] font-medium text-[#1465e6] hover:underline";
const BUTTON = "whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50";
/** The columns of the table, so the header and every row line up. */
const COLUMNS = "grid grid-cols-[minmax(0,2.2fr)_minmax(0,1.2fr)_minmax(0,1.2fr)_190px] items-center gap-x-6";

interface ServicesViewProps {
  role: (typeof MANAGE_ROLES)[number];
  /** The module tab row for this workspace. */
  tabs: ReactNode;
  services: ArtisanService[];
  portfolio: { total: number; projects: { id: string; title: string; detail: string; image: string }[] };
  credentials: { id: string; label: string; verified: boolean }[];
}

/** The Services & portfolio page of an artisan or professional workspace, laid out like the landlord's Listings: what they offer, their prices, past work and credentials. There is no services API for this workspace yet, so everything is sample data. */
export function ServicesView({ role, tabs, services, portfolio, credentials }: ServicesViewProps) {
  const router = useRouter();
  const needle = useSearchTerm().trim().toLowerCase();
  const [active, setActive] = useState<Record<string, boolean>>(() => Object.fromEntries(services.map((service) => [service.id, service.active])));
  const comingSoon = (feature: string) => () => router.push(comingSoonHref(feature));

  const shown = services.filter((service) => !needle || service.title.toLowerCase().includes(needle));
  const live = services.filter((service) => active[service.id]).length;

  function toggle(id: string, title: string) {
    const next = !active[id];
    setActive((current) => ({ ...current, [id]: next }));
    showSuccessToast(`${title} ${next ? "is live again" : "paused"}`);
  }

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer>
        <ManageHeader role={role} action={{ label: "Add service", onClick: comingSoon("Add service") }} />

        {tabs}

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Profile health</h2>
              <p className="text-[13px] text-[#64748a]">What you offer, your prices and photos of past work. This is what clients see on your profile.</p>
            </div>
            <button type="button" onClick={comingSoon("Public profile")} className={BUTTON}>
              View public profile
            </button>
            <span className="shrink-0 rounded-full bg-[#fef3c7] px-2 py-px text-[10px] font-medium leading-4 text-[#b45309]">Sample data</span>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <ManageStat label="Services live" hint="Clients can book them" value={live} />
            <ManageStat label="Paused" hint="Hidden from your profile" value={services.length - live} />
            <ManageStat label="Portfolio" hint="Projects with photos" value={portfolio.total} />
            <ManageStat label="Credentials" hint={`${credentials.length} added`} value={`${credentials.filter((credential) => credential.verified).length} verified`} />
          </div>
        </section>

        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
          <div className="flex items-start gap-3 px-6 py-6">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Services</h2>
              <p className="text-[13px] text-[#64748a]">{shown.length} shown</p>
            </div>
            <button type="button" onClick={comingSoon("Reorder services")} className={cn(LINK, "mt-1")}>
              Reorder
            </button>
          </div>

          <div className={cn(COLUMNS, "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]")}>
            <span>Service</span>
            <span>Status</span>
            <span>Price</span>
            <span />
          </div>

          {shown.map((service) => {
            const on = active[service.id];
            return (
              <div key={service.id} className={cn(COLUMNS, "h-20 px-6 py-4 hover:bg-[#fbfcfe]", "border-t border-[#eef2f6]")}>
                <div className="flex min-w-0 flex-col gap-px leading-[1.4]">
                  <span className="truncate text-[15px] font-medium text-[#0f172a]">{service.title}</span>
                  <span className="truncate text-[13px] text-[#64748a]">{service.detail}</span>
                </div>
                <div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]",
                      on ? "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]" : "border-[#e2e8f0] bg-[#f8fafc] text-[#475569]",
                    )}
                  >
                    <Image src={on ? "/icons/manage-doc-dot-ok.svg" : "/icons/manage-doc-dot-later.svg"} alt="" width={6} height={6} />
                    {on ? "Live" : "Paused"}
                  </span>
                </div>
                <span className="whitespace-nowrap text-[15px] font-medium text-[#0f172a]">{service.price}</span>
                <div className="flex items-center justify-end gap-3 whitespace-nowrap">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    aria-label={`${service.title} is ${on ? "live" : "paused"}`}
                    onClick={() => toggle(service.id, service.title)}
                    className={cn("flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors", on ? "bg-[#1465e6]" : "bg-[#cbd5e1]")}
                  >
                    <span className={cn("size-4 rounded-full bg-white transition-transform", on && "translate-x-4")} />
                  </button>
                  <button type="button" onClick={comingSoon("Edit service")} className={BUTTON}>
                    Edit
                  </button>
                </div>
              </div>
            );
          })}

          {shown.length === 0 && <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">No services match.</p>}
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Portfolio</h2>
              <p className="text-[13px] text-[#64748a]">{portfolio.total} projects</p>
            </div>
            <button type="button" onClick={comingSoon("Add project")} className={cn(LINK, "mt-1")}>
              Add project
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {portfolio.projects.map((project) => (
              <div key={project.id} className="flex min-w-0 flex-col gap-2">
                <span className="relative block h-[170px] overflow-hidden rounded-xl bg-[#eef2ff]">
                  <Image src={project.image} alt={project.title} fill className="object-cover" sizes="(min-width: 1024px) 25vw, 50vw" />
                </span>
                <p className="text-[13px] font-semibold leading-[19px] text-[#0f172a]">{project.title}</p>
                <p className="text-xs leading-[17px] text-[#64748a]">{project.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[17px] font-semibold text-[#0f172a]">Credentials</h2>
            <button type="button" onClick={comingSoon("Verification")} className={LINK}>
              Verification centre
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {credentials.map((credential) => (
              <span
                key={credential.id}
                className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]", credential.verified ? "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]" : "border-[#fde68a] bg-[#fffbeb] text-[#b45309]")}
              >
                <Image src={credential.verified ? "/icons/manage-doc-dot-ok.svg" : "/icons/manage-doc-dot-later.svg"} alt="" width={6} height={6} />
                {credential.label}
              </span>
            ))}
          </div>
        </section>
      </PageContainer>
    </AppShell>
  );
}
