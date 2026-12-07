import { useSyncExternalStore } from "react";
import { PAYMENT_RECORDS, type PaymentRecord, type PaymentRejection } from "@/lib/dummy-manage";

/* There is no API for recorded payments yet. The sample records live here so that confirming one shows on both the list and its page, until a reload. */
let records = PAYMENT_RECORDS;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function usePaymentRecords() {
  return useSyncExternalStore(
    subscribe,
    () => records,
    () => PAYMENT_RECORDS,
  );
}

function publish(next: PaymentRecord[]) {
  records = next;
  listeners.forEach((listener) => listener());
}

function update(id: string, changes: Partial<PaymentRecord>) {
  publish(records.map((record) => (record.id === id ? { ...record, ...changes } : record)));
}

interface Paid {
  amount: number;
  date: string;
  paidWith: NonNullable<PaymentRecord["paidWith"]>;
}

/** What a payment you have sent shows until the other person answers. */
const sent = (payee: string) => ({ status: "confirm" as const, rejection: undefined, note: { text: `Waiting for ${payee.split(" ")[0]} to confirm`, tone: "muted" as const }, action: { label: "Receipt" } });

/** Records that you paid something already listed, or paid it again after it was turned down. It now waits for them to confirm. */
export function recordPayment(id: string, paid: Paid) {
  const payee = records.find((record) => record.id === id)?.payee ?? "them";
  update(id, { ...paid, ...sent(payee) });
}

/** Records a payment that wasn't listed yet, at the top of the list. */
export function addPayment({ payee, title, ...paid }: Paid & { payee: string; title: string }) {
  const serial = String(Date.now() % 100000).padStart(5, "0");
  const record: PaymentRecord = { id: `new-${Date.now()}`, recordId: `BLX-T-${new Date().getFullYear()}-${serial}`, title, detail: `To ${payee}`, payee, icon: "home", ...paid, ...sent(payee) };
  publish([record, ...records]);
}

/** Marks money received as confirmed or, given why not, turns it down. */
export function answerPayment(id: string, rejection?: PaymentRejection) {
  update(
    id,
    rejection
      ? { status: "rejected", rejection, note: { text: `Not accepted: ${rejection.reason.charAt(0).toLowerCase()}${rejection.reason.slice(1)}`, tone: "danger" }, action: { label: "Receipt" } }
      : {
          status: "paid",
          note: undefined,
          action: { label: "Receipt" },
          confirmedAt: new Date().toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).replace(",", " at"),
        },
  );
}
