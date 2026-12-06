"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { showSuccessToast } from "@/components/shared/AppToast";
import { AppShell } from "@/components/shared/AppShell";
import { CreateMarketplaceListingModal } from "@/components/shared/CreateMarketplaceListingModal";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageStat } from "@/components/shared/ManageOverviewParts";
import { ManageTabs } from "@/components/shared/ManageTabs";
import { PageContainer } from "@/components/shared/PageContainer";
import { RowMenu } from "@/components/shared/RowMenu";
import { SelectField } from "@/components/shared/SelectField";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSearchTerm } from "@/context/SearchContext";
import { useMarketListingMutations, useMarketOrderMutations, useMarketOrders, useMyMarketListings, useStaffMarketListings } from "@/hooks/useMarketplace";
import { errorMessage } from "@/lib/errors";
import { formatDateTime, formatMoney } from "@/lib/format";
import { getMarketListing } from "@/lib/marketplace-api";
import { LISTING_STATUS_LABEL, ORDER_STATUS_LABEL, unitSuffix } from "@/lib/market-listings";
import { cn } from "@/lib/utils";
import type { MarketListing, MarketListingStatus, MarketOrder, MarketOrderStatus, MyMarketListing } from "@/types/api/marketplace";

type View = "listings" | "orders";
type ListingFilter = "all" | Exclude<MarketListingStatus, "Removed">;
type OrderFilter = "all" | "new" | "active" | "done" | "closed";

const VIEWS: { value: View; label: string }[] = [
  { value: "listings", label: "My listings" },
  { value: "orders", label: "Orders to fulfil" },
];

const LISTING_FILTERS: { key: ListingFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "Live", label: "Live" },
  { key: "PendingReview", label: LISTING_STATUS_LABEL.PendingReview },
  { key: "Paused", label: LISTING_STATUS_LABEL.Paused },
  { key: "Rejected", label: LISTING_STATUS_LABEL.Rejected },
];

const ORDER_FILTERS: { key: OrderFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "new", label: "To accept" },
  { key: "active", label: "In progress" },
  { key: "done", label: "Completed" },
  { key: "closed", label: "Closed" },
];

/** Which order tab each status belongs to. */
const ORDER_GROUP: Record<MarketOrderStatus, Exclude<OrderFilter, "all">> = {
  Requested: "new",
  Accepted: "active",
  Paid: "active",
  Dispatched: "active",
  Completed: "done",
  Declined: "closed",
  Cancelled: "closed",
  Disputed: "closed",
  Refunded: "closed",
};

type Pill = { box: string; dot: string };
const GREEN: Pill = { box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]", dot: "/icons/manage-doc-dot-ok.svg" };
const AMBER: Pill = { box: "border-[#fde68a] bg-[#fffbeb] text-[#b45309]", dot: "/icons/manage-doc-dot-later.svg" };
const RED: Pill = { box: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]", dot: "/icons/manage-doc-dot-urgent.svg" };
const GREY: Pill = { box: "border-[#e2e8f0] bg-[#f8fafc] text-[#475569]", dot: "/icons/manage-doc-dot-later.svg" };
const BLUE: Pill = { box: "border-[#bfdbfe] bg-[#eff5ff] text-[#1465e6]", dot: "/icons/manage-doc-dot-unsigned.svg" };

const LISTING_PILL: Record<MarketListingStatus, Pill> = { Live: GREEN, PendingReview: AMBER, Rejected: RED, Paused: GREY, Removed: GREY };
const ORDER_PILL: Record<MarketOrderStatus, Pill> = { Requested: AMBER, Accepted: BLUE, Paid: BLUE, Dispatched: BLUE, Completed: GREEN, Declined: GREY, Cancelled: GREY, Disputed: RED, Refunded: GREY };

/** The columns of the table, so the header and every row line up. */
const COLUMNS = "grid grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1.5fr)_72px_190px] items-center gap-x-6";
const HEAD = "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]";
const ROW = "h-20 px-6 py-4 hover:bg-[#fbfcfe]";
const BUTTON = "whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50 disabled:opacity-60";

function StatusPill({ pill, label }: { pill: Pill; label: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]", pill.box)}>
      <Image src={pill.dot} alt="" width={6} height={6} />
      {label}
    </span>
  );
}

function Thumbnail({ url }: { url: string | null }) {
  return (
    <span className="relative block size-14 shrink-0 overflow-hidden rounded-lg bg-[#eef2ff]">
      {url && <Image src={url} alt="" fill unoptimized className="object-cover" sizes="56px" />}
    </span>
  );
}

function ListingRow({ item, first, menuOpen, onMenu, onEdit }: { item: MyMarketListing; first: boolean; menuOpen: boolean; onMenu: (open: boolean) => void; onEdit: () => void }) {
  const router = useRouter();
  const { pause, resume, remove } = useMarketListingMutations();
  const { offer } = item;
  const suffix = unitSuffix(offer.unit);
  const menu = [
    { label: "View listing", run: () => router.push(offer.detailRoute) },
    ...(item.status === "Live" ? [{ label: "Pause", run: () => pause.mutate(offer.id, { onSuccess: () => showSuccessToast("Listing paused") }) }] : []),
    ...(item.status === "Paused" ? [{ label: "Resume", run: () => resume.mutate(offer.id, { onSuccess: () => showSuccessToast("Listing is live again") }) }] : []),
    { label: "Remove", run: () => remove.mutate(offer.id, { onSuccess: () => showSuccessToast("Listing removed") }) },
  ];

  return (
    <div className={cn(COLUMNS, ROW, !first && "border-t border-[#eef2f6]")}>
      <Link href={offer.detailRoute} className="flex min-w-0 items-center gap-4">
        <Thumbnail url={offer.coverUrl} />
        <span className="flex min-w-0 flex-1 flex-col gap-px leading-[1.4]">
          <span className="truncate text-[15px] font-medium text-[#0f172a]">{offer.title}</span>
          <span className="truncate text-[13px] text-[#64748a]">{offer.category}</span>
          {item.rejectionReason && <span className="truncate text-xs text-[#b91c1c]">Not approved: {item.rejectionReason}</span>}
          {item.status === "PendingReview" && <span className="truncate text-xs text-[#94a3b8]">Buyers cannot see it yet</span>}
        </span>
      </Link>
      <div>
        <StatusPill pill={LISTING_PILL[item.status]} label={LISTING_STATUS_LABEL[item.status]} />
      </div>
      <span className="whitespace-nowrap text-[15px] font-medium text-[#0f172a]">
        {formatMoney(offer.price, offer.currency)}
        {suffix ? <span className="text-[13px] font-normal text-[#64748a]"> / {suffix}</span> : null}
      </span>
      <span className="truncate text-sm text-[#0f172a]">{offer.location}</span>
      <span className="text-right text-[15px] font-medium text-[#0f172a]">{offer.stock !== null && offer.category !== "Land" ? offer.stock.toLocaleString("en-GH") : "—"}</span>
      <div className="flex items-center justify-end gap-3 whitespace-nowrap">
        <button type="button" onClick={onEdit} className={BUTTON}>
          Edit
        </button>
        <RowMenu open={menuOpen} onToggle={() => onMenu(!menuOpen)} onClose={() => onMenu(false)} items={menu} />
      </div>
    </div>
  );
}

function OrderRow({ order, first }: { order: MarketOrder; first: boolean }) {
  const mutations = useMarketOrderMutations();
  const suffix = unitSuffix(order.unit) ?? "item";
  const busy = mutations.accept.isPending || mutations.dispatch.isPending;
  const can = (action: string) => (order.actions as string[]).includes(action);

  return (
    <div className={cn(COLUMNS, ROW, !first && "border-t border-[#eef2f6]")}>
      <Link href={`/marketplace/orders/${order.id}`} className="flex min-w-0 items-center gap-4">
        <Thumbnail url={order.coverUrl} />
        <span className="flex min-w-0 flex-1 flex-col gap-px leading-[1.4]">
          <span className="truncate text-[15px] font-medium text-[#0f172a]">{order.title}</span>
          <span className="truncate text-[13px] text-[#64748a]">Buyer: {order.buyer.name}</span>
          <span className="truncate text-xs text-[#94a3b8]">{order.wantsDelivery ? "Delivery" : "Pickup"}</span>
        </span>
      </Link>
      <div>
        <StatusPill pill={ORDER_PILL[order.status]} label={ORDER_STATUS_LABEL[order.status]} />
      </div>
      <span className="whitespace-nowrap text-[15px] font-medium text-[#0f172a]">{formatMoney(order.total, order.currency)}</span>
      <span className="truncate text-sm text-[#0f172a]">{formatDateTime(order.createdAt)}</span>
      <span className="whitespace-nowrap text-right text-[15px] font-medium text-[#0f172a]" title={`${order.quantity} ${suffix}`}>
        {order.quantity.toLocaleString("en-GH")}
      </span>
      <div className="flex items-center justify-end gap-3 whitespace-nowrap">
        <Link href={`/marketplace/orders/${order.id}`} className="text-sm font-medium text-[#1465e6] hover:underline">
          View
        </Link>
        {can("Accept") && (
          <button type="button" disabled={busy} onClick={() => mutations.accept.mutate(order.id, { onSuccess: () => showSuccessToast("Order accepted") })} className={BUTTON}>
            Accept
          </button>
        )}
        {can("Dispatch") && (
          <button type="button" disabled={busy} onClick={() => mutations.dispatch.mutate(order.id, { onSuccess: () => showSuccessToast("Marked as sent") })} className={BUTTON}>
            Mark as sent
          </button>
        )}
      </div>
    </div>
  );
}

/** Manage · Marketplace: what you sell and the orders on it, laid out like Listings (real data). New and changed listings are reviewed before buyers see them; an accepted order is paid into escrow and released when the buyer confirms delivery. */
function Workspace() {
  const router = useRouter();
  const view: View = useSearchParams().get("tab") === "orders" ? "orders" : "listings";
  const needle = useSearchTerm().trim().toLowerCase();
  const listings = useMyMarketListings();
  const orders = useMarketOrders("seller");
  const staff = useStaffMarketListings(undefined);
  const [listingFilter, setListingFilter] = useState<ListingFilter>("all");
  const [orderFilter, setOrderFilter] = useState<OrderFilter>("all");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<MarketListing | undefined>(undefined);
  const [menuFor, setMenuFor] = useState<string | null>(null);

  const allListings = (listings.data?.items ?? []).filter((item) => item.status !== "Removed");
  const allOrders = orders.data?.items ?? [];
  const matches = (text: string) => !needle || text.toLowerCase().includes(needle);
  const searchedListings = allListings.filter((item) => matches(item.offer.title));
  const searchedOrders = allOrders.filter((order) => matches(order.title) || matches(order.buyer.name));
  const shownListings = searchedListings.filter((item) => listingFilter === "all" || item.status === listingFilter);
  const shownOrders = searchedOrders.filter((order) => orderFilter === "all" || ORDER_GROUP[order.status] === orderFilter);

  const listingCount = (key: ListingFilter) => allListings.filter((item) => key === "all" || item.status === key).length;
  const orderCount = (key: OrderFilter) => allOrders.filter((order) => key === "all" || ORDER_GROUP[order.status] === key).length;

  const isListings = view === "listings";
  const query = isListings ? listings : orders;
  const shown = isListings ? shownListings.length : shownOrders.length;
  const filters = isListings ? LISTING_FILTERS : ORDER_FILTERS;
  const activeFilter = isListings ? listingFilter : orderFilter;
  const count = (key: string) => (isListings ? listingCount(key as ListingFilter) : orderCount(key as OrderFilter));

  async function edit(id: string) {
    setEditing(await getMarketListing(id));
  }

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer>
        <ManageHeader action={{ label: "New listing", onClick: () => setCreating(true) }} />

        <ManageTabs active="marketplace" />

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Marketplace health</h2>
              <p className="text-[13px] text-[#64748a]">Materials, equipment and land you sell, and the orders on them</p>
            </div>
            {staff.isSuccess && (
              <Link href="/manage/marketplace/review" className="shrink-0 whitespace-nowrap text-[13px] font-medium text-[#1465e6] hover:underline">
                Review queue ({staff.data.totalResults})
              </Link>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <ManageStat label="Live listings" hint="Buyers can find them" value={listingCount("Live")} loading={listings.isPending} />
            <ManageStat label="Pending review" hint="Not visible yet" value={listingCount("PendingReview")} loading={listings.isPending} />
            <ManageStat label="Orders to accept" hint="Need your reply" value={orderCount("new")} loading={orders.isPending} />
            <ManageStat label="In progress" hint="Paid or on the way" value={orderCount("active")} loading={orders.isPending} />
            <ManageStat label="Completed" hint="Delivered and confirmed" value={orderCount("done")} loading={orders.isPending} />
          </div>
        </section>

        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
          <div className="flex items-start gap-3 px-6 pt-6">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">{isListings ? "All listings" : "All orders"}</h2>
              <p className="text-[13px] text-[#64748a]">{shown} shown</p>
            </div>
            <SelectField
              value={view}
              onChange={(value) => router.replace(value === "orders" ? "/manage/marketplace?tab=orders" : "/manage/marketplace")}
              options={VIEWS.map((option) => ({ value: option.value, label: option.label }))}
              aria-label="Show"
              className="h-auto w-48 shrink-0 rounded-lg border-[#e2e8f0] py-2.5 pl-3.5 pr-3 text-sm font-medium text-[#0f172a]"
            />
          </div>

          <div role="tablist" aria-label="Status" className="no-scrollbar mt-3 flex gap-6 overflow-x-auto border-b border-[#e2e8f0] px-6">
            {filters.map((option) => {
              const active = option.key === activeFilter;
              return (
                <button
                  key={option.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => (isListings ? setListingFilter(option.key as ListingFilter) : setOrderFilter(option.key as OrderFilter))}
                  className={cn("-mb-px flex shrink-0 items-center gap-2 border-b-2 px-1 pb-3 text-sm leading-[1.4]", active ? "border-[#1465e6] font-semibold text-[#0f172a]" : "border-transparent font-normal text-[#475569] hover:text-[#0f172a]")}
                >
                  {option.label}
                  <span className={cn("rounded-full px-1.5 text-[11px] font-medium leading-[1.4]", active ? "bg-[#eff5ff] text-[#1465e6]" : "bg-[#f1f5f9] text-[#64748a]")}>{count(option.key)}</span>
                </button>
              );
            })}
          </div>

          <div className={cn(COLUMNS, HEAD)}>
            <span>{isListings ? "Listing" : "Order"}</span>
            <span>Status</span>
            <span>{isListings ? "Price" : "Total"}</span>
            <span>{isListings ? "Location" : "Ordered"}</span>
            <span className="text-right">{isListings ? "Stock" : "Qty"}</span>
            <span />
          </div>

          {query.isPending &&
            [0, 1, 2].map((n) => (
              <div key={n} className="border-t border-[#eef2f6] p-4">
                <Skeleton className="h-12 w-full" />
              </div>
            ))}

          {isListings &&
            shownListings.map((item, index) => (
              <ListingRow
                key={item.offer.id}
                item={item}
                first={index === 0}
                menuOpen={menuFor === item.offer.id}
                onMenu={(open) => setMenuFor(open ? item.offer.id : null)}
                onEdit={() => void edit(item.offer.id)}
              />
            ))}
          {!isListings && shownOrders.map((order, index) => <OrderRow key={order.id} order={order} first={index === 0} />)}

          {!query.isPending && shown === 0 && (
            <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">
              {query.isError ? errorMessage(query.error) : isListings ? (allListings.length === 0 ? "You have not listed anything yet." : "No listings match.") : allOrders.length === 0 ? "No orders yet." : "No orders match."}
            </p>
          )}
        </section>

        <CreateMarketplaceListingModal open={creating} onClose={() => setCreating(false)} />
        <CreateMarketplaceListingModal open={editing !== undefined} listing={editing} onClose={() => setEditing(undefined)} />
      </PageContainer>
    </AppShell>
  );
}

export default function ManageMarketplacePage() {
  return (
    <Suspense>
      <Workspace />
    </Suspense>
  );
}
