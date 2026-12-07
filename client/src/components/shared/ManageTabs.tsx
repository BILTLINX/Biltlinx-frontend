"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { comingSoonHref } from "@/lib/coming-soon";
import { CREATE_ORGANISATION_HREF } from "@/lib/organisation-flow";
import { ARTISAN_TABS, PROFESSIONAL_TABS } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

/** The sections the landlord workspace shows as tabs (Figma nodes 1714:56543 and 1728:60310). */
const MAIN_TABS = [
  { key: "overview", label: "Overview", href: "/manage" },
  { key: "listings", label: "Listings", href: "/manage/listings" },
  { key: "enquiries", label: "Enquiries & leads", href: "/manage/enquiries" },
  { key: "properties", label: "Properties & units", href: "/manage/properties" },
  { key: "provider", label: "Services", href: "/manage/provider" },
] as const;

/** The rest of the workspace, under "More" (Figma node 1748:58834). The one you are on also shows as a tab. */
const MORE_TABS = [
  { key: "stay", label: "Stays", href: "/manage/stay", icon: "calendar" },
  { key: "tenancies", label: "Tenancies", href: "/manage/tenancies", icon: "home" },
  { key: "rent", label: "Rent & payments", href: "/manage/rent", icon: "wallet" },
  { key: "maintenance", label: "Maintenance", href: "/manage/maintenance", icon: "wrench" },
  { key: "inspections", label: "Inspections", href: "/manage/inspections", icon: "clipboard" },
  { key: "documents", label: "Documents", href: "/manage/documents", icon: "folder" },
  { key: "marketplace", label: "Marketplace", href: "/manage/marketplace", icon: "tag" },
  { key: "projects", label: "Projects", href: "/manage/projects", icon: "building" },
  { key: "analytics", label: "Analytics", href: "/manage/analytics", icon: "chart" },
] as const;

/** Account places that sit under "More" but are not part of the workspace. */
const MORE_ACCOUNT = [
  { key: "payments", label: "Payments", href: "/manage/payments", icon: "file" },
  { key: "verification", label: "Verification", href: comingSoonHref("Verification"), icon: "verified" },
  { key: "roles", label: "Roles & teams", href: "/account-settings?tab=teams", icon: "users" },
  { key: "organisation", label: "Organisation", href: CREATE_ORGANISATION_HREF, icon: "briefcase" },
] as const;

export const MANAGE_TABS = [...MAIN_TABS, ...MORE_TABS, ...MORE_ACCOUNT] as const;

interface Tab {
  key: string;
  label: string;
  href: string;
}

const TAB = "flex shrink-0 items-center whitespace-nowrap rounded-lg px-3 py-2 text-sm leading-[1.4]";
const TAB_ACTIVE = "border border-[#e2e8f0] bg-white font-semibold text-[#0f172a] shadow-[0_1px_1px_rgba(15,23,41,0.06)]";
const TAB_IDLE = "font-normal text-[#475569] hover:text-[#0f172a]";

type MenuItem = { key: string; label: string; href: string; icon: string };

function MenuLink({ item, onPick }: { item: MenuItem; onPick: () => void }) {
  return (
    <Link role="menuitem" href={item.href} onClick={onPick} className="flex h-10 items-center gap-2.5 rounded-[10px] px-2 hover:bg-[#f4f6f9]">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#ecf3ff]">
        <Image src={`/icons/manage-menu-${item.icon}.svg`} alt="" width={16} height={16} />
      </span>
      <span className="truncate text-sm font-medium text-[#0f1729]">{item.label}</span>
    </Link>
  );
}

/** The "More" tab and the menu of the other sections under it. */
function MoreMenu({ active }: { active: string }) {
  const [open, setOpen] = useState(false);
  // The section you are on has its own tab, so it is not listed again here.
  const work = MORE_TABS.filter((tab) => tab.key !== active);
  const account = MORE_ACCOUNT.filter((item) => item.key !== active);
  const close = () => setOpen(false);

  return (
    <div className="relative shrink-0">
      <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((current) => !current)} className={cn(TAB, "justify-between gap-2", TAB_IDLE)}>
        More
        <Image src="/icons/manage-chevron-down.svg" alt="" width={20} height={20} className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <>
          <button type="button" aria-hidden tabIndex={-1} onClick={close} className="fixed inset-0 z-10 cursor-default" />
          <div role="menu" className="absolute right-0 top-full z-20 mt-1.5 flex max-h-[80vh] w-[min(360px,calc(100vw-2rem))] flex-col gap-1.5 overflow-y-auto rounded-2xl border border-[#e3e8f0] bg-white p-2 shadow-[0_12px_32px_rgba(15,23,41,0.12)]">
            <div className="grid grid-cols-2 gap-x-1 gap-y-0.5">
              {work.map((item) => (
                <MenuLink key={item.key} item={item} onPick={close} />
              ))}
            </div>
            <div aria-hidden className="h-px bg-[#e3e8f0]" />
            <div className="grid grid-cols-2 gap-x-1 gap-y-0.5">
              {account.map((item) => (
                <MenuLink key={item.key} item={item} onPick={close} />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/** The pill row that holds a workspace's section tabs, with an optional trailing control such as More. */
function PillTabs({ tabs, active, trailing }: { tabs: readonly Tab[]; active: string; trailing?: ReactNode }) {
  return (
    <div role="tablist" aria-label="Manage sections" className="flex gap-0.5 rounded-xl bg-[#f1f5f9] p-1">
      <div className="no-scrollbar flex min-w-0 gap-0.5 overflow-x-auto">
        {tabs.map((tab) =>
          tab.key === active ? (
            <span key={tab.key} role="tab" aria-selected className={cn(TAB, TAB_ACTIVE)}>
              {tab.label}
            </span>
          ) : (
            <Link key={tab.key} role="tab" aria-selected={false} href={tab.href} className={cn(TAB, TAB_IDLE)}>
              {tab.label}
            </Link>
          ),
        )}
      </div>
      {trailing}
    </div>
  );
}

/** The sections of the landlord workspace: a pill row with the main ones, and the rest under More. A section from More shows as its own active tab while you are on it. */
export function ManageTabs({ active }: { active: (typeof MANAGE_TABS)[number]["key"] }) {
  const current = [...MORE_TABS, ...MORE_ACCOUNT].find((tab) => tab.key === active);
  const tabs: readonly Tab[] = current ? [...MAIN_TABS, current] : MAIN_TABS;
  return <PillTabs tabs={tabs} active={active} trailing={<MoreMenu active={active} />} />;
}

/** The module tabs of the artisan workspace. */
export function ArtisanTabs({ active }: { active: (typeof ARTISAN_TABS)[number]["key"] }) {
  return <PillTabs tabs={ARTISAN_TABS} active={active} />;
}

/** The module tabs of the professional workspace. */
export function ProfessionalTabs({ active }: { active: (typeof PROFESSIONAL_TABS)[number]["key"] }) {
  return <PillTabs tabs={PROFESSIONAL_TABS} active={active} />;
}
