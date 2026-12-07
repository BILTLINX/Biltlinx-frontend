"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { showSuccessToast } from "@/components/shared/AppToast";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { CenteredDialog } from "@/components/shared/CenteredDialog";
import { PaymentStatusPill } from "@/components/shared/PaymentStatusPill";
import { PaymentsFrame } from "@/components/shared/PaymentsFrame";
import { RejectPaymentDialog } from "@/components/shared/RejectPaymentDialog";
import { useSession } from "@/context/SessionContext";
import { answerPayment, usePaymentRecords } from "@/hooks/usePaymentRecords";
import type { PaymentRejection } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

const CARD = "rounded-2xl border border-[#e2e8f0] bg-white";
const BUTTON = "whitespace-nowrap rounded-lg border px-4 py-2.5 text-sm font-medium leading-[1.4] disabled:cursor-not-allowed disabled:opacity-50";

/** Manage · Payments · one payment sent to you (Figma node 1757:59886): check the proof, then confirm the money arrived or turn it down. */
export default function ManagePaymentPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useSession();
  const [checked, setChecked] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const record = usePaymentRecords().find((item) => item.id === id);
  const review = record?.review;

  if (!record || !review) {
    return (
      <PaymentsFrame>
        <Breadcrumbs crumbs={[{ label: "Payments", href: "/manage/payments" }, { label: "Payment" }]} />
        <p className={cn(CARD, "p-8 text-center text-sm text-[#64748a]")}>
          There’s nothing to check for this payment.{" "}
          <Link href="/manage/payments" className="font-medium text-brand-900">
            Back to payments
          </Link>
        </p>
      </PaymentsFrame>
    );
  }

  const waiting = record.status === "confirm";
  const accepted = record.status === "paid";
  const amount = `GHS ${record.amount.toLocaleString("en-US")}`;
  const payerFirstName = review.paidBy.split(" ")[0];

  function confirm() {
    answerPayment(id);
    showSuccessToast(`Payment confirmed. You and ${payerFirstName} both get a receipt.`);
  }

  function reject(rejection: PaymentRejection) {
    answerPayment(id, rejection);
    setRejecting(false);
    showSuccessToast(`Payment rejected. ${payerFirstName} will see your reason.`);
  }

  const details = [
    ["Paid by", review.paidBy],
    ["Paid to", user ? `${user.username} (you)` : "You"],
    ["For", review.paidFor],
    ["Reference", record.paidWith?.reference],
    ["Date paid", record.date],
    ["Record ID", record.recordId],
  ];

  const history: { title: string; when?: string; step: "done" | "now" | "next" }[] = [
    { title: `Recorded by ${review.paidBy}`, when: review.recordedAt, step: "done" },
    { title: "Proof uploaded", when: review.proof.uploadedAt, step: "done" },
    waiting
      ? { title: "Waiting for you to confirm", when: "Now", step: "now" }
      : { title: accepted ? "You confirmed the payment" : "You didn’t accept the payment", when: "Just now", step: "done" },
    ...(record.status === "rejected" ? [] : [{ title: "Receipt sent to you both", step: accepted ? ("done" as const) : ("next" as const) }]),
  ];

  return (
    <PaymentsFrame>
      <div className={cn(CARD, "flex flex-col gap-4 p-6 sm:flex-row sm:items-end")}>
        <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
          <Breadcrumbs crumbs={[{ label: "Payments", href: "/manage/payments" }, { label: record.title }]} />
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-[22px] font-bold text-[#0f172a]">{record.title}</h2>
            <PaymentStatusPill status={record.status} className="text-[13px]" />
          </div>
          <p className="text-sm text-[#64748a]">
            From {review.paidBy} · Recorded {review.recorded}
          </p>
        </div>
        {!waiting && (
          <Link href={`/manage/payments/${record.id}/receipt`} className={cn(BUTTON, "shrink-0 border-[#e2e8f0] bg-white text-center text-[#0f172a] hover:bg-gray-50")}>
            Receipt
          </Link>
        )}
        {waiting && (
          <div className="flex shrink-0 gap-2.5">
            <button type="button" onClick={() => setRejecting(true)} className={cn(BUTTON, "border-[#e2e8f0] bg-white text-[#0f172a] hover:bg-gray-50")}>
              Reject
            </button>
            <button type="button" onClick={confirm} disabled={!checked} className={cn(BUTTON, "border-[#1465e6] bg-[#1465e6] text-white enabled:hover:opacity-90")}>
              Confirm payment
            </button>
          </div>
        )}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className={cn(CARD, "flex min-w-0 flex-col")}>
          <div className="flex flex-col gap-1 px-5 pb-2 pt-5 leading-[1.4]">
            <p className="text-xs text-[#64748a]">Amount</p>
            <p className="text-[32px] font-bold text-[#0f172a]">{amount}</p>
            <p className="text-[13px] text-[#334155]">{record.paidWith?.method}</p>
          </div>

          <dl className="flex flex-col px-5 py-2 text-[13px] leading-[1.4]">
            {details.map(([label, value]) => (
              <div key={label} className="flex gap-4 border-b border-[#e2e8f0] py-2.5 last:border-b-0">
                <dt className="w-28 shrink-0 text-[#64748a] sm:w-40">{label}</dt>
                <dd className="min-w-0 flex-1 break-words font-medium text-[#0f172a]">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-2 px-5 pb-5 pt-1">
            {waiting && (
              <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-[18px] text-[#334155]">
                <input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)} className="size-[18px] shrink-0 accent-[#1465e6]" />
                I checked my account and the money is there.
              </label>
            )}
            <p className="rounded-[10px] border border-[#bfdbfe] bg-[#eff6ff] px-3 py-2.5 text-xs leading-[18px] text-[#1e40af]">
              {waiting
                ? `Biltlinx doesn’t hold or move money. Check that ${amount} has reached your mobile money account before you confirm. Once you confirm, you and ${payerFirstName} both get a receipt.`
                : accepted
                  ? `You confirmed that ${amount} reached you. You and ${payerFirstName} both get a receipt.`
                  : `You didn’t accept this payment: “${record.rejection?.reason}”.${record.rejection?.message ? ` Your message: “${record.rejection.message}”` : ""} ${payerFirstName} can check the details and send it again.`}
            </p>
          </div>
        </section>

        <div className="flex min-w-0 flex-col gap-4">
          <section className={cn(CARD, "flex flex-col gap-4 p-5")}>
            <div className="flex items-start gap-3 leading-[1.4]">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <h2 className="text-[15px] font-semibold text-[#0f172a]">Proof of payment</h2>
                <p className="text-xs text-[#64748a]">
                  Uploaded by {review.paidBy}, {review.proof.uploadedAt}
                </p>
              </div>
              <button type="button" onClick={() => setPreviewing(true)} className="shrink-0 text-[13px] font-medium text-brand-900">
                Open
              </button>
            </div>
            <div className="flex flex-col gap-2.5">
              <div className="flex h-[190px] flex-col items-center justify-center gap-2 rounded-[10px] bg-[#e2e8f0]">
                <Image src="/icons/manage-pay-file.svg" alt="" width={28} height={28} />
                <p className="text-xs text-[#64748a]">{review.proof.name}</p>
              </div>
              <p className="text-xs text-[#64748a]">
                {review.proof.name} · {review.proof.size}
              </p>
            </div>
          </section>

          <section className={cn(CARD, "flex flex-col gap-2.5 px-5 pb-4 pt-5")}>
            <h2 className="text-[15px] font-semibold leading-[1.4] text-[#0f172a]">History</h2>
            <ol className="flex flex-col">
              {history.map((entry) => (
                <li key={entry.title} className="flex gap-3 py-1.5 leading-[1.4]">
                  <Image src={`/icons/manage-pay-step-${entry.step}.svg`} alt="" width={10} height={14} className="mt-0.5 h-3.5 shrink-0" />
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className={cn("text-[13px]", entry.step === "next" ? "text-[#64748a]" : "font-medium text-[#0f172a]")}>{entry.title}</span>
                    {entry.when && <span className="text-xs text-[#64748a]">{entry.when}</span>}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
      <CenteredDialog open={previewing} onClose={() => setPreviewing(false)} labelledBy="proof-title" className="max-w-[560px]">
        <div className="flex items-start gap-3 px-6 pb-3 pt-6 leading-[1.4]">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h2 id="proof-title" className="truncate text-lg font-bold text-[#0f172a]">
              {review.proof.name}
            </h2>
            <p className="text-xs text-[#64748a]">
              {review.proof.size} · uploaded by {review.paidBy}, {review.proof.uploadedAt}
            </p>
          </div>
          <button type="button" onClick={() => setPreviewing(false)} className="shrink-0 text-[13px] font-medium text-[#64748a] hover:text-[#0f172a]">
            Close
          </button>
        </div>
        {/* Sample payments come without a file, and the page says so rather than showing a made-up receipt. */}
        <div className="mx-6 mb-6 flex h-[320px] flex-col items-center justify-center gap-2 rounded-[10px] bg-[#e2e8f0] px-6 text-center">
          <Image src="/icons/manage-pay-file.svg" alt="" width={28} height={28} />
          <p className="text-[13px] text-[#64748a]">This is a sample payment, so there’s no file to show.</p>
        </div>
      </CenteredDialog>
      {rejecting && <RejectPaymentDialog payer={payerFirstName} onClose={() => setRejecting(false)} onReject={reject} />}
    </PaymentsFrame>
  );
}
