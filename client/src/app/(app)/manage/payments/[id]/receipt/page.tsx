"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { showErrorToast, showSuccessToast } from "@/components/shared/AppToast";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { PaymentsFrame } from "@/components/shared/PaymentsFrame";
import { PaymentStatusPill } from "@/components/shared/PaymentStatusPill";
import { useSession } from "@/context/SessionContext";
import { usePaymentRecords } from "@/hooks/usePaymentRecords";
import type { PaymentRecord } from "@/lib/dummy-manage";

const BUTTON = "whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-4 py-2.5 text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50";

/** What the line under the title says about where the payment stands. */
function standing(record: PaymentRecord, to: string) {
  if (record.status === "paid") return `Confirmed by ${to}${record.confirmedAt ? `, ${record.confirmedAt}` : ""}`;
  if (record.status === "confirm") return `Not confirmed by ${to} yet`;
  if (record.status === "rejected") return record.rejection ? `Not accepted by ${to}: ${record.rejection.reason}` : (record.note?.text ?? "Not accepted");
  return record.note?.text ?? "Not paid yet";
}

function Party({ label, name, note }: { label: string; name: string; note: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 leading-[1.4]">
      <p className="text-[11px] font-semibold uppercase text-[#94a3b8]">{label}</p>
      <p className="break-words text-sm font-semibold text-[#0f172a]">{name}</p>
      <p className="text-xs text-[#64748a]">{note}</p>
    </div>
  );
}

/** Manage · Payments · receipt (Figma node 1758:60172). Until the other person confirms, it reads as a record of the payment rather than a receipt. */
export default function PaymentReceiptPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useSession();
  const record = usePaymentRecords().find((item) => item.id === id);

  if (!record) {
    return (
      <PaymentsFrame>
        <p className="rounded-2xl border border-[#e2e8f0] bg-white p-8 text-center text-sm text-[#64748a]">
          That payment isn’t here.{" "}
          <Link href="/manage/payments" className="font-medium text-brand-900">
            Back to payments
          </Link>
        </p>
      </PaymentsFrame>
    );
  }

  const paid = record.status === "paid";
  // `detail` reads "To Kofi Asante · 2-bed apartment, Adenta": the other person, then what it is for.
  const [first, ...rest] = record.detail.split(" · ");
  const other = first.replace(/^(To|From) /, "");
  const you = user?.username ?? "You";
  const from = record.incoming ? other : you;
  const to = record.incoming ? you : other;
  const amount = `GHS ${record.amount.toLocaleString("en-US")}`;
  const details = [
    ["Method", record.paidWith?.method],
    ["Reference", record.paidWith?.reference],
    [record.paidWith ? "Date paid" : "Date", record.date],
    ["Record ID", record.recordId],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: `${record?.title} · ${amount}`, url });
      else {
        await navigator.clipboard.writeText(url);
        showSuccessToast("Link copied");
      }
    } catch (error) {
      // Closing the share sheet is not a failure.
      if ((error as Error).name !== "AbortError") showErrorToast("Couldn’t share this. Try copying the address instead.");
    }
  }

  return (
    <PaymentsFrame>
      <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4">
        <Breadcrumbs crumbs={[{ label: "Payments", href: "/manage/payments" }, { label: record.title }]} />
        <div className="flex gap-2.5">
          {/* The browser's print dialog saves the receipt alone as a PDF. */}
          <button type="button" onClick={() => window.print()} className={BUTTON}>
            Download PDF
          </button>
          <button type="button" onClick={() => void share()} className={BUTTON}>
            Share
          </button>
        </div>

        <article className="print-area flex flex-col gap-7 rounded-xl border border-[#e2e8f0] bg-white p-6 sm:p-10">
          <header className="flex items-start justify-between gap-4">
            <span className="relative block h-10 w-20 shrink-0">
              <Image src="/images/splash/logo.png" alt="Biltlinx" fill loading="eager" sizes="80px" className="object-contain" />
            </span>
            <div className="flex flex-col items-end gap-1 leading-[1.4]">
              <h2 className="text-right text-2xl font-bold text-[#0f172a]">{paid ? "Receipt" : "Payment record"}</h2>
              {paid && record.receiptNumber && <p className="text-xs text-[#64748a]">No. {record.receiptNumber}</p>}
            </div>
          </header>

          <div className="flex flex-wrap items-center gap-2.5">
            <PaymentStatusPill status={record.status} className="px-3 py-1.5 text-[13px]" />
            <p className="text-[13px] text-[#334155]">{standing(record, to)}</p>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <Party label={paid ? "Received from" : "From"} name={from} note="Biltlinx member" />
            <Party label={paid ? "Paid to" : "To"} name={to} note={record.payeeNote ?? "Biltlinx member"} />
          </div>

          <div className="flex flex-col">
            <div className="flex justify-between gap-4 rounded-lg bg-[#f1f5f9] px-3 py-2.5 text-xs font-medium text-[#64748a]">
              <span>Description</span>
              <span>Amount</span>
            </div>
            <div className="flex items-start gap-6 border-b border-[#e2e8f0] p-3 leading-[1.4]">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="text-[13px] font-medium text-[#0f172a]">{record.title}</p>
                <p className="text-xs text-[#64748a]">{record.receiptLine ?? rest.join(" · ")}</p>
              </div>
              <p className="whitespace-nowrap text-[13px] font-medium text-[#0f172a]">{amount}</p>
            </div>
            <div className="flex items-center justify-between gap-4 px-3 py-3.5 text-[#0f172a]">
              <p className="text-sm font-semibold">{paid ? "Total paid" : "Total"}</p>
              <p className="whitespace-nowrap text-lg font-bold">{amount}</p>
            </div>
          </div>

          <div className="flex flex-col">
            <h3 className="text-[13px] font-semibold text-[#0f172a]">Payment details</h3>
            <dl className="flex flex-col text-[13px] leading-[1.4]">
              {details.map(([label, value]) => (
                <div key={label} className="flex gap-4 border-b border-[#e2e8f0] py-2.5 last:border-b-0">
                  <dt className="w-28 shrink-0 text-[#64748a] sm:w-[150px]">{label}</dt>
                  <dd className="min-w-0 flex-1 break-words font-medium text-[#0f172a]">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <p className="rounded-[10px] border border-[#e2e8f0] bg-[#f1f5f9] px-3 py-2.5 text-xs leading-[18px] text-[#334155]">
            {paid ? "This receipt records a payment made directly between the two people named above." : "This is not a receipt: the payment has not been confirmed."} Biltlinx did not take, hold or move this money.
          </p>
        </article>
      </div>
    </PaymentsFrame>
  );
}
