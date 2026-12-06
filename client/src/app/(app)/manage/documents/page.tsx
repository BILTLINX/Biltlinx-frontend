"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/shared/AppShell";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageStat } from "@/components/shared/ManageOverviewParts";
import { ManageTabs } from "@/components/shared/ManageTabs";
import { PageContainer } from "@/components/shared/PageContainer";
import { SelectField } from "@/components/shared/SelectField";
import { useSearchTerm } from "@/context/SearchContext";
import { comingSoonHref } from "@/lib/coming-soon";
import { DOCUMENT_TYPES, MANAGE_DOCUMENTS, type DocumentTone, type ManageDocument } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

type StatusTab = "all" | "unsigned" | "expiring" | "leases" | "receipts";

const TABS: { key: StatusTab; label: string; matches: (doc: ManageDocument) => boolean }[] = [
  { key: "all", label: "All", matches: () => true },
  { key: "unsigned", label: "Unsigned", matches: (doc) => doc.status.tone === "unsigned" },
  { key: "expiring", label: "Expiring", matches: (doc) => doc.status.tone === "urgent" || doc.status.tone === "later" },
  { key: "leases", label: "Leases", matches: (doc) => doc.type === "Lease" },
  { key: "receipts", label: "Receipts", matches: (doc) => doc.type === "Receipt" },
];

const TYPE_OPTIONS = [{ value: "all", label: "All types" }, ...DOCUMENT_TYPES.map((type) => ({ value: type, label: type }))];

const PILL: Record<DocumentTone, { box: string; dot: string }> = {
  unsigned: { box: "border-[#bfdbfe] bg-[#eff5ff] text-[#1465e6]", dot: "/icons/manage-doc-dot-unsigned.svg" },
  urgent: { box: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]", dot: "/icons/manage-doc-dot-urgent.svg" },
  later: { box: "border-[#e2e8f0] bg-[#f8fafc] text-[#475569]", dot: "/icons/manage-doc-dot-later.svg" },
  ok: { box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]", dot: "/icons/manage-doc-dot-ok.svg" },
};

/** The columns of the table, so the header and every row line up. */
const COLUMNS = "grid grid-cols-[320px_110px_160px_180px_100px_minmax(0,1fr)] items-center";

/** Manage · Documents (Figma node 1728:60310): leases, receipts and certificates in one place, with what needs a signature or a renewal. */
export default function ManageDocumentsPage() {
  const router = useRouter();
  const [tab, setTab] = useState<StatusTab>("all");
  const [type, setType] = useState("all");
  const comingSoon = (feature: string) => () => router.push(comingSoonHref(feature));

  const needle = useSearchTerm();
  const shown = useMemo(() => {
    const matches = TABS.find((item) => item.key === tab)?.matches ?? (() => true);
    return MANAGE_DOCUMENTS.filter((doc) => matches(doc) && (type === "all" || doc.type === type) && (!needle || `${doc.name} ${doc.subtitle} ${doc.meta}`.toLowerCase().includes(needle)));
  }, [needle, tab, type]);

  const unsigned = MANAGE_DOCUMENTS.filter((doc) => doc.status.tone === "unsigned").length;
  const expiring = MANAGE_DOCUMENTS.filter((doc) => doc.status.tone === "urgent" || doc.status.tone === "later").length;
  const checked = MANAGE_DOCUMENTS.filter((doc) => doc.status.label.startsWith("Checked")).length;
  const properties = new Set(MANAGE_DOCUMENTS.map((doc) => doc.property)).size;

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer className="gap-6">
        <ManageHeader />
        <ManageTabs active="documents" />

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Documents</h2>
              <p className="text-[13px] text-[#64748a]">Leases, receipts and certificates in one place</p>
            </div>
            {/* There is no documents API yet, so these figures come from sample documents. */}
            <span className="shrink-0 rounded-full bg-[#fef3c7] px-2 py-px text-[10px] font-medium leading-4 text-[#b45309]">Sample data</span>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <ManageStat label="Need a signature" hint="Waiting on tenants" value={unsigned} />
            <ManageStat label="Expiring soon" hint="In the next 60 days" value={expiring} />
            <ManageStat label="All documents" hint={`Across ${properties} properties`} value={MANAGE_DOCUMENTS.length} />
            <ManageStat label="Checked by Biltlinx" hint="Titles and permits" value={checked} />
          </div>
        </section>

        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
          <div className="flex items-start gap-3 px-6 pt-6">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Documents</h2>
              <p className="text-[13px] text-[#64748a]">{shown.length} shown</p>
            </div>
            <SelectField value={type} onChange={setType} options={TYPE_OPTIONS} aria-label="Document type" className="h-auto w-44 shrink-0 rounded-lg border-[#e2e8f0] py-2.5 pl-3.5 pr-3 text-sm font-medium text-[#0f172a]" />
          </div>

          <div role="tablist" aria-label="Show" className="no-scrollbar mt-3 flex gap-6 overflow-x-auto border-b border-[#e2e8f0] px-6">
            {TABS.map((item) => {
              const active = item.key === tab;
              const count = MANAGE_DOCUMENTS.filter(item.matches).length;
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
                  <span className={cn("rounded-full px-1.5 text-[11px] font-medium leading-[1.4]", active ? "bg-[#eff5ff] text-[#1465e6]" : "bg-[#f1f5f9] text-[#64748a]")}>{count}</span>
                </button>
              );
            })}
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[1180px]">
              <div className={cn(COLUMNS, "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]")}>
                <span>Document</span>
                <span>Status</span>
                <span>Type</span>
                <span>Expires</span>
                <span className="pr-8 text-right">Signed</span>
                <span />
              </div>

              {shown.map((doc, index) => (
                <div key={doc.id} className={cn(COLUMNS, "h-20 px-6 py-4", index > 0 && "border-t border-[#eef2f6]")}>
                  <div className="flex min-w-0 items-center gap-4 pr-4">
                    <span className="relative block size-14 shrink-0 overflow-hidden rounded-lg bg-[#eef2ff]">
                      <Image src={doc.thumbnail} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                    <button type="button" onClick={comingSoon("Document preview")} className="flex min-w-0 flex-1 flex-col items-start gap-px text-left leading-[1.4]">
                      <span className="w-full truncate text-[15px] font-medium text-[#0f172a]">{doc.name}</span>
                      <span className="w-full truncate text-[13px] text-[#64748a]">{doc.subtitle}</span>
                      <span className="w-full truncate text-xs text-[#94a3b8]">{doc.meta}</span>
                    </button>
                  </div>

                  <div>
                    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]", PILL[doc.status.tone].box)}>
                      <Image src={PILL[doc.status.tone].dot} alt="" width={6} height={6} />
                      <span className="whitespace-nowrap">{doc.status.label}</span>
                    </span>
                  </div>

                  <span className="text-[15px] font-medium text-[#0f172a]">{doc.type}</span>

                  <div className="flex flex-col gap-0.5 leading-[1.4]">
                    <span className="flex items-center gap-2">
                      <span className="whitespace-nowrap text-sm text-[#0f172a]">{doc.expires}</span>
                      {doc.badge && <span className="whitespace-nowrap rounded-full bg-[#fef3c7] px-2 py-0.5 text-[11px] font-medium text-[#b45309]">{doc.badge}</span>}
                    </span>
                    {doc.expiresNote && <span className="whitespace-nowrap text-xs text-[#64748a]">{doc.expiresNote}</span>}
                  </div>

                  <span className="pr-8 text-right text-[15px] font-medium text-[#0f172a]">—</span>

                  <div className="flex items-center justify-end gap-3">
                    <button type="button" onClick={comingSoon(doc.action)} className="whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50">
                      {doc.action}
                    </button>
                    <button type="button" aria-label={`More actions for ${doc.name}`} onClick={comingSoon("Document actions")} className="flex rounded-lg p-1.5 hover:bg-gray-50">
                      <Image src="/icons/manage-more.svg" alt="" width={20} height={20} />
                    </button>
                  </div>
                </div>
              ))}

              {shown.length === 0 && <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">No documents match.</p>}
            </div>
          </div>
        </section>
      </PageContainer>
    </AppShell>
  );
}
