"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { showSuccessToast } from "@/components/shared/AppToast";
import { AppShell } from "@/components/shared/AppShell";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageStat } from "@/components/shared/ManageOverviewParts";
import { ManageTabs } from "@/components/shared/ManageTabs";
import { PageContainer } from "@/components/shared/PageContainer";
import { RowMenu } from "@/components/shared/RowMenu";
import { SelectField } from "@/components/shared/SelectField";
import { Skeleton } from "@/components/ui/Skeleton";
import { STAY_KEY } from "@/hooks/useStay";
import { comingSoonHref } from "@/lib/coming-soon";
import { errorMessage, notifyError } from "@/lib/errors";
import { formatMoney, parseApiDate } from "@/lib/format";
import {
  listOperatorProperties,
  listReservations,
  pauseOperatorProperty,
  publishOperatorProperty,
  reservationAction,
  type ReservationAction,
} from "@/lib/stay-api";
import { FALLBACK_STAY_IMAGE, STAY_TYPE_LABEL } from "@/lib/stay-mapper";
import type { StayBookingDto, StayCardDto } from "@/types/api/schema";
import { cn } from "@/lib/utils";

const STAY_STATUS_TONE: Record<string, string> = {
  Published: "bg-[#dcfce7] text-[#16a34a]",
  Draft: "bg-[#f1f5f9] text-[#334155]",
  Paused: "bg-[#fef3c7] text-[#b45309]",
};

function Stays() {
  const queryClient = useQueryClient();
  const stays = useQuery({ queryKey: [...STAY_KEY, "operator"], queryFn: listOperatorProperties });
  const toggle = useMutation({
    mutationFn: ({ id, publish }: { id: string; publish: boolean }) => (publish ? publishOperatorProperty(id) : pauseOperatorProperty(id)),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({ queryKey: STAY_KEY });
      showSuccessToast(variables.publish ? "Your stay is live" : "Your stay is paused. Existing bookings stay valid.");
    },
    onError: (error) => notifyError(error, "That could not be done."),
  });

  if (stays.isPending) return <Skeleton className="h-28 w-full rounded-2xl" />;
  if (stays.isError) return <p className="text-sm text-[#dc2626]">{errorMessage(stays.error)}</p>;
  if (stays.data.length === 0) {
    return (
      <p className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
        You have not added a stay yet.{" "}
        <Link href="/manage/listings?create=stay" className="font-medium text-brand-900">
          Add your first one
        </Link>
      </p>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {stays.data.map((stay) => (
        <article key={stay.id} className="flex gap-4 rounded-2xl border border-gray-200 bg-white p-4">
          <span className="relative block h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-[#eef2ff]">
            <Image src={stay.coverUrl ?? FALLBACK_STAY_IMAGE} alt="" fill className="object-cover" sizes="112px" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <h2 className="min-w-0 flex-1 truncate text-[15px] font-bold text-[#0f172a]">{stay.name}</h2>
              <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium", STAY_STATUS_TONE[stay.status ?? ""] ?? STAY_STATUS_TONE.Draft)}>{stay.status}</span>
            </div>
            <p className="text-xs text-gray-500">
              {STAY_TYPE_LABEL[stay.type ?? ""] ?? stay.type} · {[stay.area, stay.city].filter(Boolean).join(", ")}
            </p>
            <div className="mt-auto flex flex-wrap items-center gap-3 text-[13px] font-medium">
              <Link href={`/manage/stay/${stay.id}`} className="text-brand-900">
                Edit rooms and rates
              </Link>
              {stay.status === "Published" ? (
                <button type="button" onClick={() => toggle.mutate({ id: stay.id, publish: false })} className="text-[#b45309]">
                  Pause
                </button>
              ) : (
                <button type="button" onClick={() => toggle.mutate({ id: stay.id, publish: true })} className="text-[#16a34a]">
                  Publish
                </button>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

type BookingTab = "all" | "upcoming" | "completed" | "cancelled";

const ACTIVE = ["Confirmed", "Modified"];
const CANCELLED = ["Cancelled", "NoShow", "Expired"];

const BOOKING_TABS: { key: BookingTab; label: string; matches: (booking: StayBookingDto) => boolean }[] = [
  { key: "all", label: "All", matches: () => true },
  { key: "upcoming", label: "Upcoming", matches: (booking) => ACTIVE.includes(booking.status ?? "") },
  { key: "completed", label: "Completed", matches: (booking) => booking.status === "Completed" },
  { key: "cancelled", label: "Cancelled", matches: (booking) => CANCELLED.includes(booking.status ?? "") },
];

/** The status pill of a booking (Figma "Status pill"), with the dots already used for documents. */
const PILL: Record<string, { label: string; box: string; dot: string }> = {
  active: { label: "Confirmed", box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]", dot: "/icons/manage-doc-dot-ok.svg" },
  held: { label: "Awaiting payment", box: "border-[#fde68a] bg-[#fffbeb] text-[#b45309]", dot: "/icons/manage-doc-dot-later.svg" },
  done: { label: "Done", box: "border-[#e2e8f0] bg-[#f8fafc] text-[#475569]", dot: "/icons/manage-doc-dot-later.svg" },
  cancelled: { label: "Cancelled", box: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]", dot: "/icons/manage-doc-dot-urgent.svg" },
};

function pillFor(status: string | null) {
  if (status && ACTIVE.includes(status)) return PILL.active;
  if (status === "Completed") return PILL.done;
  if (status === "NoShow") return { ...PILL.cancelled, label: "No-show" };
  if (status && CANCELLED.includes(status)) return PILL.cancelled;
  return PILL.held;
}

/** The columns of the table, so the header and every row line up. */
const COLUMNS = "grid grid-cols-[320px_130px_160px_200px_100px_minmax(0,1fr)] items-center";

const DAY = 86_400_000;
const nightsBetween = (from: Date, to: Date) => Math.max(0, Math.round((to.getTime() - from.getTime()) / DAY));

/** "9 – 12 Dec", or "28 Nov – 2 Dec" when the stay crosses a month. */
function dateRange(checkIn: string, checkOut: string) {
  const from = parseApiDate(checkIn);
  const to = parseApiDate(checkOut);
  const day = (date: Date) => date.getDate();
  const month = (date: Date) => date.toLocaleDateString("en-GB", { month: "short" });
  return from.getMonth() === to.getMonth() ? `${day(from)} – ${day(to)} ${month(to)}` : `${day(from)} ${month(from)} – ${day(to)} ${month(to)}`;
}

/** The small print under a booking: the guest's request, or how it ended. */
function bookingNote(booking: StayBookingDto) {
  if (booking.status === "Completed") return `Checked out ${parseApiDate(booking.checkOut).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}`;
  if (booking.status === "Cancelled") return booking.cancelledBy ? `Cancelled by ${booking.cancelledBy.toLowerCase()}` : "Cancelled";
  return booking.specialRequests || "No special requests";
}

function Bookings({ stays }: { stays: StayCardDto[] }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<BookingTab>("all");
  const [stayId, setStayId] = useState("all");
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const reservations = useQuery({ queryKey: [...STAY_KEY, "reservations", "manage"], queryFn: () => listReservations({ results: 100 }) });
  const act = useMutation({
    mutationFn: ({ id, action }: { id: string; action: ReservationAction }) => reservationAction(id, action, action === "cancel" ? "Cancelled by the host" : undefined),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: STAY_KEY });
      void queryClient.invalidateQueries({ queryKey: ["action-needed"] });
    },
    onError: (error) => notifyError(error),
  });

  const all = useMemo(() => reservations.data?.items ?? [], [reservations.data]);
  const covers = new Map(stays.map((stay) => [stay.id, stay.coverUrl]));

  const inStay = all.filter((booking) => stayId === "all" || booking.stayId === stayId);
  const shown = inStay.filter(BOOKING_TABS.find((item) => item.key === tab)?.matches ?? (() => true));

  // The figures cover the bookings loaded here, this month.
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const monthName = now.toLocaleDateString("en-GB", { month: "long" });
  const counted = all.filter((booking) => ACTIVE.includes(booking.status ?? "") || booking.status === "Completed");
  const nights = counted.reduce((sum, booking) => {
    const from = Math.max(parseApiDate(booking.checkIn).getTime(), monthStart.getTime());
    const to = Math.min(parseApiDate(booking.checkOut).getTime(), monthEnd.getTime());
    return sum + nightsBetween(new Date(from), new Date(Math.max(from, to)));
  }, 0);
  const earned = counted.filter((booking) => parseApiDate(booking.checkIn) >= monthStart && parseApiDate(booking.checkIn) < monthEnd).reduce((sum, booking) => sum + booking.price.total, 0);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const upcoming = all.filter((booking) => ACTIVE.includes(booking.status ?? "") && parseApiDate(booking.checkIn) >= today).sort((a, b) => parseApiDate(a.checkIn).getTime() - parseApiDate(b.checkIn).getTime());
  const next = upcoming[0] ? `Next arrives ${parseApiDate(upcoming[0].checkIn).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}` : "No arrivals booked";
  const live = stays.filter((stay) => stay.status === "Published").length;

  const loading = reservations.isPending;
  const comingSoon = (feature: string) => () => router.push(comingSoonHref(feature));

  return (
    <>
      <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
        <div className="flex flex-col gap-1 leading-[1.4]">
          <h2 className="text-[17px] font-semibold text-[#0f172a]">Stay health</h2>
          <p className="text-[13px] text-[#64748a]">Your stays and guests this month</p>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <ManageStat label="Live stays" hint="People can book them" value={live} loading={false} />
          <ManageStat label="Upcoming guests" hint={next} value={upcoming.length} loading={loading} />
          <ManageStat label="Nights booked" hint={`In ${monthName}`} value={nights} loading={loading} />
          <ManageStat label="Earned" hint={`In ${monthName}`} value={formatMoney(earned)} loading={loading} />
        </div>
      </section>

      <section className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
        <div className="flex items-start gap-3 px-6 pt-6">
          <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
            <h2 className="text-[17px] font-semibold text-[#0f172a]">Bookings</h2>
            <p className="text-[13px] text-[#64748a]">{shown.length} shown</p>
          </div>
          <SelectField
            value={stayId}
            onChange={setStayId}
            options={[{ value: "all", label: "All stays" }, ...stays.map((stay) => ({ value: stay.id, label: stay.name ?? "Untitled stay" }))]}
            aria-label="Stay"
            className="h-auto w-48 shrink-0 rounded-lg border-[#e2e8f0] py-2.5 pl-3.5 pr-3 text-sm font-medium text-[#0f172a]"
          />
        </div>

        <div role="tablist" aria-label="Status" className="no-scrollbar mt-3 flex gap-6 overflow-x-auto border-b border-[#e2e8f0] px-6">
          {BOOKING_TABS.map((item) => {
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
                <span className={cn("rounded-full px-1.5 text-[11px] font-medium leading-[1.4]", active ? "bg-[#eff5ff] text-[#1465e6]" : "bg-[#f1f5f9] text-[#64748a]")}>{inStay.filter(item.matches).length}</span>
              </button>
            );
          })}
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[1180px]">
            <div className={cn(COLUMNS, "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]")}>
              <span>Guest</span>
              <span>Status</span>
              <span>Total</span>
              <span>Dates</span>
              <span className="pr-8 text-right">Guests</span>
              <span />
            </div>

            {loading && (
              <div className="border-t border-[#eef2f6] p-4">
                <Skeleton className="h-12 w-full" />
              </div>
            )}

            {shown.map((booking, index) => {
              const pill = pillFor(booking.status);
              const active = ACTIVE.includes(booking.status ?? "");
              const depositHeld = booking.status === "Completed" && !booking.depositReleased && booking.price.deposit > 0;
              const nightCount = nightsBetween(parseApiDate(booking.checkIn), parseApiDate(booking.checkOut));
              const refunded = booking.status === "Cancelled" && booking.paid > 0 && booking.refunded >= booking.paid;
              return (
                <div key={booking.id} className={cn(COLUMNS, "h-20 px-6 py-4", index > 0 && "border-t border-[#eef2f6]")}>
                  <div className="flex min-w-0 items-center gap-4 pr-4">
                    <span className="relative block size-14 shrink-0 overflow-hidden rounded-lg bg-[#eef2ff]">
                      <Image src={covers.get(booking.stayId) ?? FALLBACK_STAY_IMAGE} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-px leading-[1.4]">
                      <span className="truncate text-[15px] font-medium text-[#0f172a]">{booking.guestName ?? booking.guestUsername ?? "Guest"}</span>
                      <span className="truncate text-[13px] text-[#64748a]">
                        {booking.propertyName} · {booking.roomName}
                      </span>
                      <span className="truncate text-xs text-[#94a3b8]">{bookingNote(booking)}</span>
                    </span>
                  </div>

                  <div>
                    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]", pill.box)}>
                      <Image src={pill.dot} alt="" width={6} height={6} />
                      {pill.label}
                    </span>
                  </div>

                  <span className="whitespace-nowrap text-[15px] font-medium text-[#0f172a]">{formatMoney(booking.price.total, booking.price.currency ?? "GHS")}</span>

                  <div className="flex flex-col gap-0.5 leading-[1.4]">
                    <span className="flex items-center gap-2">
                      <span className="whitespace-nowrap text-sm text-[#0f172a]">{dateRange(booking.checkIn, booking.checkOut)}</span>
                      {depositHeld && <span className="whitespace-nowrap rounded-full bg-[#fef3c7] px-2 py-0.5 text-[11px] font-medium text-[#b45309]">Deposit held</span>}
                    </span>
                    <span className="whitespace-nowrap text-xs text-[#64748a]">{refunded ? "Refunded in full" : `${nightCount} ${nightCount === 1 ? "night" : "nights"}`}</span>
                  </div>

                  <span className="pr-8 text-right text-[15px] font-medium text-[#0f172a]">{booking.guests}</span>

                  <div className="flex items-center justify-end gap-3">
                    {depositHeld ? (
                      <button type="button" disabled={act.isPending} onClick={() => act.mutate({ id: booking.id, action: "release-deposit" })} className="whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50 disabled:opacity-60">
                        Release deposit
                      </button>
                    ) : (
                      <button type="button" onClick={comingSoon(active ? "Messaging guests" : "Booking details")} className="whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50">
                        {active ? "Message" : "View"}
                      </button>
                    )}
                    {active && (
                      <RowMenu
                        open={menuFor === booking.id}
                        onToggle={() => setMenuFor(menuFor === booking.id ? null : booking.id)}
                        onClose={() => setMenuFor(null)}
                        items={[
                          { label: "Mark completed", run: () => act.mutate({ id: booking.id, action: "complete" }) },
                          { label: "No-show", run: () => act.mutate({ id: booking.id, action: "no-show" }) },
                          { label: "Cancel and refund guest", run: () => act.mutate({ id: booking.id, action: "cancel" }) },
                        ]}
                      />
                    )}
                  </div>
                </div>
              );
            })}

            {!loading && shown.length === 0 && <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">{reservations.isError ? errorMessage(reservations.error) : "No bookings yet."}</p>}
          </div>
        </div>
      </section>
    </>
  );
}

/** Manage · Stays (Figma node 1728:60928): how the host's stays are doing and who is booked in, with the stays themselves below. */
export default function ManageStayPage() {
  const stays = useQuery({ queryKey: [...STAY_KEY, "operator"], queryFn: listOperatorProperties });
  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer className="gap-6">
        <ManageHeader />
        <ManageTabs active="stay" />
        <Bookings stays={stays.data ?? []} />
        <section className="flex flex-col gap-4">
          <h2 className="text-[17px] font-semibold text-[#0f172a]">Your stays</h2>
          <Stays />
        </section>
      </PageContainer>
    </AppShell>
  );
}
