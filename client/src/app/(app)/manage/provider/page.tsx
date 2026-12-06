"use client";

import Image from "next/image";
import Link from "next/link";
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
import { Skeleton } from "@/components/ui/Skeleton";
import { useIncomingQuoteRequests, useIncomingServiceBookings, useMyOfferings, useMyProvider, useServicesMutations } from "@/hooks/useServices";
import { errorMessage } from "@/lib/errors";
import { formatDate, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";



type RequestStatus = "New" | "Quoted" | "Booked";
type RequestRow = {
  id: string;
  name: string;
  avatar: string | null;
  service: string;
  place: string | null;
  status: RequestStatus;
  budget: string;
  when: string;
  note: string | null;
  action: { label: string; run: () => void };
  menu: { label: string; run: () => void }[];
};

const STATUS_TABS: ("All" | RequestStatus)[] = ["All", "New", "Quoted", "Booked"];
const REQUEST_PILL: Record<RequestStatus, { box: string; dot: string }> = {
  New: { box: "border-[#bfdbfe] bg-[#eff5ff] text-[#1465e6]", dot: "/icons/manage-doc-dot-unsigned.svg" },
  Quoted: { box: "border-[#e2e8f0] bg-[#f8fafc] text-[#475569]", dot: "/icons/manage-doc-dot-later.svg" },
  Booked: { box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]", dot: "/icons/manage-doc-dot-ok.svg" },
};
const COLUMNS = "grid grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.3fr)_72px_190px] items-center gap-x-6";

/** Service health and the requests table: quote requests waiting for you and bookings, from the services API. */
function RequestsSection({ providerId }: { providerId: string }) {
  const router = useRouter();
  const offerings = useMyOfferings();
  const bookings = useIncomingServiceBookings();
  const requests = useIncomingQuoteRequests();
  const { bookingAction } = useServicesMutations();
  const [tab, setTab] = useState<"All" | RequestStatus>("All");
  const [service, setService] = useState("all");
  const [menuId, setMenuId] = useState<string | null>(null);
  const needle = useSearchTerm();

  const rows = useMemo<RequestRow[]>(() => {
    const out: RequestRow[] = [];
    for (const request of requests.data ?? []) {
      const mine = request.quotes?.find((quote) => quote.providerId === providerId);
      const booked = Boolean(mine && request.acceptedQuoteId === mine.id);
      if (request.status !== "Open" && !booked) continue;
      const open = () => router.push(`/request-board/${request.id}`);
      out.push({
        id: `request-${request.id}`,
        name: request.requester.username ?? "A client",
        avatar: request.requester.profilePicUrl,
        service: request.category ?? "Service request",
        place: request.title ?? request.city,
        status: booked ? "Booked" : mine ? "Quoted" : "New",
        budget: request.budget ? formatMoney(request.budget, request.currency ?? "GHS") : "Not given",
        when: request.preferredStart ? formatDate(request.preferredStart) : "Flexible",
        note: mine ? "Waiting on client" : request.preferredStart ? null : "Wants a start date",
        action: { label: booked ? "View" : mine ? "Follow up" : "Send quote", run: open },
        menu: [{ label: "View request", run: open }],
      });
    }
    for (const booking of bookings.data ?? []) {
      if (booking.status !== "Requested" && booking.status !== "Confirmed") continue;
      const requested = booking.status === "Requested";
      const act = (action: "confirm" | "decline" | "complete" | "cancel") => () => bookingAction.mutate({ id: booking.id, action });
      out.push({
        id: `booking-${booking.id}`,
        name: booking.requester.username ?? "A client",
        avatar: booking.requester.profilePicUrl,
        service: booking.offeringTitle ?? "Service booking",
        place: booking.notes,
        status: requested ? "New" : "Booked",
        budget: "Not given",
        when: formatDate(booking.date),
        note: requested ? "Needs your reply" : null,
        action: requested ? { label: "Confirm", run: act("confirm") } : { label: "Mark done", run: act("complete") },
        menu: requested ? [{ label: "Decline", run: act("decline") }] : [{ label: "Cancel booking", run: act("cancel") }],
      });
    }
    return out;
  }, [bookings.data, bookingAction, providerId, requests.data, router]);

  const services = useMemo(() => Array.from(new Set(rows.map((row) => row.service))).sort(), [rows]);
  const inScope = rows.filter((row) => (service === "all" || row.service === service) && (!needle || `${row.name} ${row.service} ${row.place ?? ""}`.toLowerCase().includes(needle)));
  const shown = tab === "All" ? inScope : inScope.filter((row) => row.status === tab);
  const count = (status: "All" | RequestStatus) => (status === "All" ? inScope.length : inScope.filter((row) => row.status === status).length);
  const live = (offerings.data ?? []).filter((offering) => offering.status === "Published").length;
  const loading = bookings.isPending || requests.isPending || offerings.isPending;
  const statCount = (status: RequestStatus) => rows.filter((row) => row.status === status).length;

  return (
    <>
      <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
        <div className="flex min-w-0 flex-col gap-1 leading-[1.4]">
          <h2 className="text-[17px] font-semibold text-[#0f172a]">Service health</h2>
          <p className="text-[13px] text-[#64748a]">Requests and jobs right now</p>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <ManageStat label="Live services" hint="People can book them" value={live} loading={loading} />
          <ManageStat label="New requests" hint="Need a quote or reply" value={statCount("New")} loading={loading} />
          <ManageStat label="Booked jobs" hint="Coming up" value={statCount("Booked")} loading={loading} />
          {/* The services API has no rating or review data yet. */}
          <ManageStat label="Rating" hint="No reviews yet" value="—" />
        </div>
      </section>

      <section className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
        <div className="flex items-start gap-3 px-6 pt-6">
          <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
            <h2 className="text-[17px] font-semibold text-[#0f172a]">Requests</h2>
            <p className="text-[13px] text-[#64748a]">{shown.length} shown</p>
          </div>
          <SelectField value={service} onChange={setService} options={[{ value: "all", label: "All services" }, ...services.map((item) => ({ value: item, label: item }))]} aria-label="Service" className="h-auto w-44 shrink-0 rounded-lg border-[#e2e8f0] py-2.5 pl-3.5 pr-3 text-sm font-medium text-[#0f172a]" />
        </div>

        <div role="tablist" aria-label="Show" className="no-scrollbar mt-3 flex gap-6 overflow-x-auto border-b border-[#e2e8f0] px-6">
          {STATUS_TABS.map((item) => {
            const active = item === tab;
            return (
              <button key={item} type="button" role="tab" aria-selected={active} onClick={() => setTab(item)} className={cn("-mb-px flex shrink-0 items-center gap-2 border-b-2 px-1 pb-3 text-sm leading-[1.4]", active ? "border-[#1465e6] font-semibold text-[#0f172a]" : "border-transparent font-normal text-[#475569] hover:text-[#0f172a]")}>
                {item}
                <span className={cn("rounded-full px-1.5 text-[11px] font-medium leading-[1.4]", active ? "bg-[#eff5ff] text-[#1465e6]" : "bg-[#f1f5f9] text-[#64748a]")}>{count(item)}</span>
              </button>
            );
          })}
        </div>

        <div>
          <div>
            <div className={cn(COLUMNS, "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]")}>
              <span>Client</span>
              <span>Status</span>
              <span>Budget</span>
              <span>When</span>
              <span className="text-right">Unread</span>
              <span />
            </div>

            {loading && <Skeleton className="m-6 h-14 w-[calc(100%-3rem)]" />}
            {(bookings.isError || requests.isError) && <p className="border-t border-[#eef2f6] px-6 py-6 text-sm text-[#dc2626]">{errorMessage(bookings.error ?? requests.error)}</p>}

            {shown.map((row, index) => (
              <div key={row.id} className={cn(COLUMNS, "h-20 px-6 py-4", index > 0 && "border-t border-[#eef2f6]")}>
                <div className="flex min-w-0 items-center gap-4 pr-4">
                  <span className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#eef2ff] text-lg font-semibold text-[#1465e6]">
                    {row.avatar ? <Image src={row.avatar} alt="" fill unoptimized sizes="56px" className="object-cover" /> : row.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-px leading-[1.4]">
                    <span className="w-full truncate text-[15px] font-medium text-[#0f172a]">{row.name}</span>
                    <span className="w-full truncate text-[13px] text-[#64748a]">{row.service}</span>
                    {row.place && <span className="w-full truncate text-xs text-[#94a3b8]">{row.place}</span>}
                  </span>
                </div>
                <div>
                  <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]", REQUEST_PILL[row.status].box)}>
                    <Image src={REQUEST_PILL[row.status].dot} alt="" width={6} height={6} />
                    {row.status}
                  </span>
                </div>
                <span className="text-[15px] font-medium text-[#0f172a]">{row.budget}</span>
                <div className="flex flex-col gap-0.5 leading-[1.4]">
                  <span className="whitespace-nowrap text-sm text-[#0f172a]">{row.when}</span>
                  {row.note && <span className="whitespace-nowrap text-xs text-[#64748a]">{row.note}</span>}
                </div>
                {/* The services API has no unread counts. */}
                <span className="text-right text-[15px] font-medium text-[#0f172a]">—</span>
                <div className="flex items-center justify-end gap-3">
                  <button type="button" onClick={row.action.run} className="whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50">
                    {row.action.label}
                  </button>
                  <RowMenu open={menuId === row.id} onToggle={() => setMenuId(menuId === row.id ? null : row.id)} onClose={() => setMenuId(null)} items={row.menu} />
                </div>
              </div>
            ))}

            {!loading && shown.length === 0 && <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">No requests yet.</p>}
          </div>
        </div>
      </section>
    </>
  );
}

/** Manage · Services (Figma node 1727:58094): service health and requests, then the profile, services and portfolio that feed them. */
export default function ManageProviderPage() {
  const provider = useMyProvider();

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer className="gap-6">
        <ManageHeader />
        <ManageTabs active="provider" />
        {provider.isPending && <Skeleton className="h-64 w-full rounded-2xl" />}
        {provider.isError && <p className="text-sm text-[#dc2626]">{errorMessage(provider.error)}</p>}
        {!provider.isPending && !provider.isError && (provider.data ? (
          <RequestsSection providerId={provider.data.id} />
        ) : (
          <p className="text-sm text-[#64748a]">
            Set up your provider profile first, then requests and bookings will show here.{" "}
            <Link href="/manage/provider/profile" className="font-medium text-[#1465e6]">
              Set up profile ›
            </Link>
          </p>
        ))}
      </PageContainer>
    </AppShell>
  );
}
