"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ManageStat } from "@/components/shared/ManageOverviewParts";
import { PaymentsFrame } from "@/components/shared/PaymentsFrame";
import { PaymentStatusPill } from "@/components/shared/PaymentStatusPill";
import { RecordPaymentDialog } from "@/components/shared/RecordPaymentDialog";
import { useSearchTerm } from "@/context/SearchContext";
import { usePaymentRecords } from "@/hooks/usePaymentRecords";
import type { PaymentRecord, PaymentRecordStatus } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

type StatusTab = "all" | Exclude<PaymentRecordStatus, "cancelled">;

const TABS: { key: StatusTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "awaiting", label: "Awaiting payment" },
  { key: "confirm", label: "Awaiting confirmation" },
  { key: "paid", label: "Paid" },
  { key: "rejected", label: "Rejected" },
];

const NOTE_TONE = { warning: "text-[#b45309]", danger: "text-[#b91c1c]", muted: "text-[#64748a]" };

/** The columns of the table, so the header and every row line up. */
const COLUMNS = "grid grid-cols-[minmax(0,2.6fr)_minmax(176px,1.1fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_160px] items-center gap-x-5";
const BUTTON = "w-40 whitespace-nowrap rounded-lg border px-3.5 py-[7px] text-sm font-medium leading-[1.4]";

const matches = (record: PaymentRecord, tab: StatusTab) => tab === "all" || record.status === tab;

/** The four figures at the top, counted from the records. */
function keyNumbers(records: PaymentRecord[]) {
  const stat = (label: string, found: PaymentRecord[], note: (first: PaymentRecord) => string, none: string) => ({ label, value: found.length, note: found[0] ? note(found[0]) : none });
  return [
    stat("To pay", records.filter((record) => record.status === "awaiting"), () => "Rent to Kofi Asante, due 10 Dec", "Nothing to pay"),
    stat("To confirm", records.filter((record) => record.status === "confirm" && record.incoming), () => "Yaw Boateng sent proof of a payment", "Nothing waiting on you"),
    stat("Paid, last 30 days", records.filter((record) => record.status === "paid" && record.recent), () => "Receipt ready to download", "Nothing yet"),
    stat("To fix", records.filter((record) => record.status === "rejected"), (first) => `${first.title} was not accepted`, "Nothing to fix"),
  ];
}

/** Manage · Payments (Figma node 1756:59676): a shared record of money paid directly between people, laid out like the other Manage lists. */
export default function ManagePaymentsPage() {
  const router = useRouter();
  const needle = useSearchTerm().trim().toLowerCase();
  const [tab, setTab] = useState<StatusTab>("all");
  /** The payment whose "I’ve paid" or "Fix" dialog is open. */
  const [paying, setPaying] = useState<PaymentRecord | null>(null);

  const records = usePaymentRecords();
  const searched = records.filter((record) => !needle || `${record.title} ${record.detail} ${record.note?.text ?? ""}`.toLowerCase().includes(needle));
  const shown = searched.filter((record) => matches(record, tab));

  function act(record: PaymentRecord) {
    if (record.status === "confirm" && record.review) return router.push(`/manage/payments/${record.id}`);
    if (record.action.label === "Receipt") return router.push(`/manage/payments/${record.id}/receipt`);
    // What is left, "I’ve paid" and "Fix", is for you to send.
    return setPaying(record);
  }

  return (
    <PaymentsFrame>

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Payments</h2>
              <p className="text-[13px] text-[#64748a]">Biltlinx doesn’t move money. Pay the other person directly, then record it here so you both have a record.</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#fef3c7] px-2 py-px text-[10px] font-medium leading-4 text-[#b45309]">Sample data</span>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {keyNumbers(records).map((kpi) => (
              <ManageStat key={kpi.label} label={kpi.label} hint={kpi.note} value={kpi.value} />
            ))}
          </div>
        </section>

        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
          <div className="flex flex-col gap-1 px-6 pt-6 leading-[1.4]">
            <h2 className="text-[17px] font-semibold text-[#0f172a]">All payments</h2>
            <p className="text-[13px] text-[#64748a]">{shown.length} shown</p>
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
                  <span className={cn("rounded-full px-1.5 text-[11px] font-medium leading-[1.4]", active ? "bg-[#eff5ff] text-[#1465e6]" : "bg-[#f1f5f9] text-[#64748a]")}>{searched.filter((record) => matches(record, item.key)).length}</span>
                </button>
              );
            })}
          </div>

          <div className={cn(COLUMNS, "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]")}>
            <span>Payment</span>
            <span>Status</span>
            <span>Amount</span>
            <span>Date</span>
            <span />
          </div>

          {shown.map((record, index) => (
            <div key={record.id} className={cn(COLUMNS, "min-h-20 px-6 py-3 hover:bg-[#fbfcfe]", index > 0 && "border-t border-[#eef2f6]")}>
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-[#f1f5f9]">
                  <Image src={`/icons/manage-pay-${record.icon}.svg`} alt="" width={20} height={20} />
                </span>
                <span className="flex min-w-0 flex-col gap-px leading-[1.4]">
                  <span className="truncate text-[15px] font-medium text-[#0f172a]">{record.title}</span>
                  <span className="truncate text-[13px] text-[#64748a]">{record.detail}</span>
                  {record.note && <span className={cn("truncate text-xs font-medium", NOTE_TONE[record.note.tone])}>{record.note.text}</span>}
                </span>
              </div>

              <div>
                <PaymentStatusPill status={record.status} />
              </div>

              <span className={cn("whitespace-nowrap text-[15px] font-medium", record.incoming ? "text-[#15803d]" : "text-[#0f172a]")}>
                {record.incoming && "+ "}GHS {record.amount.toLocaleString("en-US")}
              </span>
              <span className="whitespace-nowrap text-sm text-[#0f172a]">{record.date}</span>

              <div className="flex justify-end">
                <button type="button" onClick={() => act(record)} className={cn(BUTTON, record.action.primary ? "border-[#1465e6] bg-[#1465e6] text-white hover:opacity-90" : "border-[#e2e8f0] bg-white text-[#0f172a] hover:bg-gray-50")}>
                  {record.action.label}
                </button>
              </div>
            </div>
          ))}

          {shown.length === 0 && <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">No payments match.</p>}
        </section>
      {paying && <RecordPaymentDialog record={paying} onClose={() => setPaying(null)} />}
    </PaymentsFrame>
  );
}
