"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { showSuccessToast } from "@/components/shared/AppToast";
import { AppShell } from "@/components/shared/AppShell";
import { CreateListingModal, type ListingTarget } from "@/components/shared/CreateListingModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { ListingActionDialog } from "@/components/shared/ListingActionDialog";
import { ListingDocumentsDialog } from "@/components/shared/ListingDocumentsDialog";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageStat } from "@/components/shared/ManageOverviewParts";
import { ManageTabs } from "@/components/shared/ManageTabs";
import { RowMenu } from "@/components/shared/RowMenu";
import { PostPropertyModal } from "@/components/shared/PostPropertyModal";
import { PageContainer } from "@/components/shared/PageContainer";
import { SelectField } from "@/components/shared/SelectField";
import { Skeleton } from "@/components/ui/Skeleton";
import { useListingCounts } from "@/hooks/useListingCounts";
import { useMyProperties } from "@/hooks/useProperties";
import { SERVICES_KEY, useMyOfferings } from "@/hooks/useServices";
import { STAY_KEY } from "@/hooks/useStay";
import { errorMessage, notifyError } from "@/lib/errors";
import { formatDate } from "@/lib/format";
import { propertyRow, serviceRow, stayRow, type ListingRow } from "@/lib/listing-rows";
import { ASSUME_APPROVED, LISTING_STATUS_LABEL, propertyListingStatus, type ListingKind, type ListingStatus } from "@/lib/listing-status";
import { confirmAvailability, deleteDraft, getPortfolioSummary, listDrafts, type ListingAction } from "@/lib/properties-api";
import { offeringAction } from "@/lib/services-api";
import { listOperatorProperties, pauseOperatorProperty, publishOperatorProperty } from "@/lib/stay-api";
import type { PropertyDto } from "@/types/api/schema";
import { cn } from "@/lib/utils";
import { useDebouncedSearch } from "@/context/SearchContext";

type Filter = Exclude<ListingStatus, "Draft"> | "all" | "drafts" | "closed";
type KindFilter = ListingKind | "all";

const ALL_FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "Approved", label: "Live" },
  { key: "Rejected", label: LISTING_STATUS_LABEL.Rejected },
  { key: "Paused", label: LISTING_STATUS_LABEL.Paused },
  { key: "drafts", label: "Drafts" },
  { key: "closed", label: "Sold or let" },
];

const FILTERS = ALL_FILTERS.filter((item) => !(ASSUME_APPROVED && item.key === "Pending"));

const KIND_FILTERS: { key: KindFilter; label: string }[] = [
  { key: "all", label: "All types" },
  { key: "property", label: "Properties" },
  { key: "stay", label: "Stays" },
  { key: "service", label: "Services" },
];

/** The API's name for each status chip, for the property query. */
const PROPERTY_STATUS: Partial<Record<Filter, string>> = { Approved: "Approved", Pending: "PendingReview", Rejected: "Rejected", Paused: "Paused" };

const matchesStatus = (row: ListingRow, filter: Filter) => filter === "all" || filter === "closed" || row.status === (filter === "drafts" ? "Draft" : filter);

/** The status pill of a row (Figma "Status pill"), with the dot already used for documents. */
const STATUS_PILL: Record<ListingStatus, { label: string; box: string; dot: string }> = {
  Approved: { label: "Live", box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]", dot: "/icons/manage-doc-dot-ok.svg" },
  Pending: { label: "Pending", box: "border-[#fde68a] bg-[#fffbeb] text-[#b45309]", dot: "/icons/manage-doc-dot-later.svg" },
  Rejected: { label: "Rejected", box: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]", dot: "/icons/manage-doc-dot-urgent.svg" },
  Paused: { label: "Paused", box: "border-[#e2e8f0] bg-[#f8fafc] text-[#475569]", dot: "/icons/manage-doc-dot-later.svg" },
  Draft: { label: "Draft", box: "border-[#bfdbfe] bg-[#eff5ff] text-[#1465e6]", dot: "/icons/manage-doc-dot-unsigned.svg" },
};

/** The columns of the table, so the header and every row line up. */
const COLUMNS = "grid grid-cols-[320px_110px_160px_180px_100px_minmax(0,1fr)] items-center";

type RowAction = Exclude<ListingAction, "delete">;

function rowActions(property: PropertyDto): { label: string; action: RowAction }[] {
  const actions: { label: string; action: RowAction }[] = [];
  if (property.status === "Paused") actions.push({ label: "Resume", action: "resume" });
  else if (propertyListingStatus(property.status) === "Approved") actions.push({ label: "Pause", action: "pause" });
  if (property.availability === "Available") actions.push({ label: property.listingType === "Rent" ? "Mark as rented" : "Mark as sold", action: "close" });
  actions.push({ label: "Archive", action: "archive" });
  return actions;
}

/** The dialog a `?create=` link opens on, so links from elsewhere in the app can start a listing: `property`, `stay`, `service`, or anything else for the choice. */
function targetFromParams(params: URLSearchParams): ListingTarget | null | undefined {
  const create = params.get("create");
  if (!create) return undefined;
  if (create === "property") return { kind: "property", draftId: params.get("draft") ?? undefined, editId: params.get("edit") ?? undefined };
  if (create === "stay") return { kind: "stay", stayId: params.get("edit") ?? undefined };
  if (create === "service") return { kind: "service" };
  return null;
}

/** A `?status=` link, such as the status counts on the Manage overview, opens Listings on that filter. */
const FILTER_FROM_STATUS: Record<string, Filter> = { live: "Approved", draft: "drafts", paused: "Paused", rejected: "Rejected" };

/** Manage · Listings (Figma node 1715:57885): everything the lister has listed, as properties, stays and services, with its approval status and how fresh it is. */
function ManageListings() {
  const router = useRouter();
  const params = useSearchParams();
  const queryClient = useQueryClient();
  const search = useDebouncedSearch();
  const [filter, setFilter] = useState<Filter>(() => FILTER_FROM_STATUS[params.get("status") ?? ""] ?? "all");
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [dialog, setDialog] = useState<{ initial: ListingTarget | null } | null>(null);
  const [action, setAction] = useState<{ property: PropertyDto; action: RowAction } | null>(null);
  const [documentsFor, setDocumentsFor] = useState<PropertyDto | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [postFor, setPostFor] = useState<PropertyDto | null>(null);

  // A link such as /manage/listings?create=stay opens the dialog once, then drops the parameters so a reload does not reopen it.
  useEffect(() => {
    const initial = targetFromParams(params);
    if (initial === undefined) return;
    setDialog({ initial });
    router.replace("/manage/listings");
  }, [params, router]);

  const showProperties = kindFilter === "all" || kindFilter === "property";
  const showStays = kindFilter === "all" || kindFilter === "stay";
  const showServices = kindFilter === "all" || kindFilter === "service";

  const summary = useQuery({ queryKey: ["properties", "summary"], queryFn: getPortfolioSummary });
  const properties = useMyProperties({ q: search || undefined, status: ASSUME_APPROVED && (filter === "Approved" || filter === "Pending") ? undefined : PROPERTY_STATUS[filter] }, showProperties && filter !== "drafts");
  const stays = useQuery({ queryKey: [...STAY_KEY, "operator"], queryFn: listOperatorProperties });
  const offerings = useMyOfferings();
  const drafts = useQuery({ queryKey: ["drafts"], queryFn: listDrafts, enabled: showProperties && (filter === "drafts" || filter === "all") });

  const refreshAll = () => {
    void queryClient.invalidateQueries({ queryKey: ["properties"] });
    void queryClient.invalidateQueries({ queryKey: STAY_KEY });
    void queryClient.invalidateQueries({ queryKey: SERVICES_KEY });
  };

  const confirm = useMutation({
    mutationFn: (id: string) => confirmAvailability(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["properties"] });
      void queryClient.invalidateQueries({ queryKey: ["action-needed"] });
      showSuccessToast("Marked as still available");
    },
    onError: (error) => notifyError(error),
  });

  const discard = useMutation({
    mutationFn: (id: string) => deleteDraft(id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["drafts"] }),
    onError: (error) => notifyError(error),
  });

  const toggleStay = useMutation({
    mutationFn: ({ id, publish }: { id: string; publish: boolean }) => (publish ? publishOperatorProperty(id) : pauseOperatorProperty(id)),
    onSuccess: (_result, variables) => {
      refreshAll();
      showSuccessToast(variables.publish ? "Your stay is live" : "Your stay is paused. Existing bookings stay valid.");
    },
    onError: (error) => notifyError(error, "That could not be done."),
  });

  const serviceAction = useMutation({
    mutationFn: ({ id, action: next }: { id: string; action: "publish" | "pause" | "archive" }) => offeringAction(id, next),
    onSuccess: refreshAll,
    onError: (error) => notifyError(error, "That could not be done."),
  });

  const { counts, isPending: countsPending } = useListingCounts();
  const attention = (summary.data?.stale ?? 0) + (summary.data?.hiddenByReports ?? 0);

  const needle = search.trim().toLowerCase();
  const matchesSearch = (row: ListingRow) => !needle || `${row.title} ${row.meta}`.toLowerCase().includes(needle);
  const propertyById = new Map(properties.items.map((property) => [property.id, property]));
  const rows: ListingRow[] = [
    ...(showProperties && filter !== "drafts" ? properties.items.filter((property) => filter !== "closed" || property.availability !== "Available").map(propertyRow).filter((row) => matchesStatus(row, filter)) : []),
    ...(showStays && filter !== "closed" ? (stays.data ?? []).map(stayRow).filter((row) => matchesStatus(row, filter) && matchesSearch(row)) : []),
    ...(showServices && filter !== "closed" ? (offerings.data ?? []).filter((offering) => offering.status !== "Archived").map(serviceRow).filter((row) => matchesStatus(row, filter) && matchesSearch(row)) : []),
  ];
  const pending = (showProperties && filter !== "drafts" && properties.isPending) || (showStays && stays.isPending) || (showServices && offerings.isPending);
  const failure = (showProperties && properties.isError && properties.error) || (showStays && stays.isError && stays.error) || (showServices && offerings.isError && offerings.error) || null;
  const showDrafts = showProperties && (filter === "drafts" || filter === "all");
  const closedCount = properties.items.filter((property) => property.availability !== "Available").length;
  const tabCounts: Record<Filter, number> = { all: counts.total, Approved: counts.Approved, Pending: counts.Pending, Rejected: counts.Rejected, Paused: counts.Paused, drafts: counts.Draft, closed: closedCount };

  function menuItems(row: ListingRow) {
    if (row.kind === "property") {
      const property = propertyById.get(row.id);
      if (!property) return [];
      return [
        ...(propertyListingStatus(property.status) === "Approved" ? [{ label: "Post to feed", run: () => setPostFor(property) }] : []),
        { label: "Still available", run: () => confirm.mutate(property.id) },
        { label: "Documents", run: () => setDocumentsFor(property) },
        ...rowActions(property).map((item) => ({ label: item.label, run: () => setAction({ property, action: item.action }) })),
      ];
    }
    if (row.kind === "stay") {
      return [row.status === "Approved" ? { label: "Pause", run: () => toggleStay.mutate({ id: row.id, publish: false }) } : { label: "Publish", run: () => toggleStay.mutate({ id: row.id, publish: true }) }];
    }
    return [
      row.status === "Approved" ? { label: "Pause", run: () => serviceAction.mutate({ id: row.id, action: "pause" }) } : { label: "Publish", run: () => serviceAction.mutate({ id: row.id, action: "publish" }) },
      { label: "Archive", run: () => serviceAction.mutate({ id: row.id, action: "archive" }) },
    ];
  }

  function editRow(row: ListingRow) {
    if (row.kind === "property") setDialog({ initial: { kind: "property", editId: row.id } });
    else if (row.kind === "stay") setDialog({ initial: { kind: "stay", stayId: row.id } });
    else setDialog({ initial: { kind: "service", offering: (offerings.data ?? []).find((offering) => offering.id === row.id) } });
  }

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer>
        <ManageHeader />

        <ManageTabs active="listings" />

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex flex-col gap-1 leading-[1.4]">
            <h2 className="text-[17px] font-semibold text-[#0f172a]">Listing health</h2>
            <p className="text-[13px] text-[#64748a]">Where your listings stand right now</p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <ManageStat label="All listings" hint="Properties, stays and services" value={counts.total} loading={countsPending} />
            <ManageStat label="Live" hint="People can find them" value={counts.Approved} loading={countsPending} />
            <ManageStat label="Paused or rejected" hint="Hidden from search" value={counts.Paused + counts.Rejected} loading={countsPending} />
            <ManageStat label="Viewings waiting" hint="Need your reply" value={summary.data?.viewingRequestsWaiting} loading={summary.isPending} />
            <ManageStat label="Need confirming" hint="Stale or reported" value={summary.data ? attention : undefined} loading={summary.isPending} />
          </div>
        </section>

        {showDrafts && (drafts.data?.length ?? 0) > 0 && (
          <div className="flex flex-col rounded-2xl border border-[#e2e8f0] bg-white">
            <p className="border-b border-[#e2e8f0] px-6 py-3 text-sm font-bold text-[#0f172a]">Unfinished property drafts</p>
            {drafts.data?.map((draft) => (
              <div key={draft.id} className="flex items-center gap-3 border-b border-gray-100 px-6 py-2.5 text-[13px] text-[#334155] last:border-b-0">
                <span className="min-w-0 flex-1 truncate font-medium text-[#0f172a]">{draft.name || "Untitled draft"}</span>
                <span className="hidden shrink-0 text-xs text-gray-500 sm:inline">Saved {formatDate(draft.updatedAt)}</span>
                <button type="button" onClick={() => setDialog({ initial: { kind: "property", draftId: draft.id } })} className="shrink-0 font-medium text-brand-900">
                  Continue
                </button>
                <button type="button" onClick={() => discard.mutate(draft.id)} className="shrink-0 font-medium text-[#dc2626]">
                  Discard
                </button>
              </div>
            ))}
          </div>
        )}

        {!pending && rows.length === 0 && !failure && filter === "all" && kindFilter === "all" && !needle ? (
          <EmptyState
            mood="sad"
            icon="home-sad"
            title="You have not listed anything yet"
            body="List a property, a stay or a service to start getting enquiries and bookings."
            primary={{ label: "Create listing", onClick: () => setDialog({ initial: null }) }}
          />
        ) : (
          <section className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
            <div className="flex items-start gap-3 px-6 pt-6">
              <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
                <h2 className="text-[17px] font-semibold text-[#0f172a]">All listings</h2>
                <p className="text-[13px] text-[#64748a]">{rows.length} shown</p>
              </div>
              <SelectField value={kindFilter} onChange={(value) => setKindFilter(value as KindFilter)} options={KIND_FILTERS.map((option) => ({ value: option.key, label: option.label }))} aria-label="Listing type" className="h-auto w-44 shrink-0 rounded-lg border-[#e2e8f0] py-2.5 pl-3.5 pr-3 text-sm font-medium text-[#0f172a]" />
            </div>

            <div role="tablist" aria-label="Status" className="no-scrollbar mt-3 flex gap-6 overflow-x-auto border-b border-[#e2e8f0] px-6">
              {FILTERS.map((option) => {
                const active = option.key === filter;
                return (
                  <button
                    key={option.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(option.key)}
                    className={cn("-mb-px flex shrink-0 items-center gap-2 border-b-2 px-1 pb-3 text-sm leading-[1.4]", active ? "border-[#1465e6] font-semibold text-[#0f172a]" : "border-transparent font-normal text-[#475569] hover:text-[#0f172a]")}
                  >
                    {option.label}
                    <span className={cn("rounded-full px-1.5 text-[11px] font-medium leading-[1.4]", active ? "bg-[#eff5ff] text-[#1465e6]" : "bg-[#f1f5f9] text-[#64748a]")}>{tabCounts[option.key]}</span>
                  </button>
                );
              })}
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[1180px]">
                <div className={cn(COLUMNS, "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]")}>
                  <span>Listing</span>
                  <span>Status</span>
                  <span>Price</span>
                  <span>Availability</span>
                  <span className="pr-8 text-right">Enquiries</span>
                  <span />
                </div>

                {pending &&
                  [0, 1, 2].map((n) => (
                    <div key={n} className="border-t border-[#eef2f6] p-4">
                      <Skeleton className="h-12 w-full" />
                    </div>
                  ))}

                {rows.map((row, index) => {
                  const property = row.kind === "property" ? propertyById.get(row.id) : undefined;
                  const pill = STATUS_PILL[row.status];
                  return (
                    <div key={row.key} className={cn(COLUMNS, "h-20 px-6 py-4 hover:bg-[#fbfcfe]", index > 0 && "border-t border-[#eef2f6]")}>
                      <Link href={row.href} className="flex min-w-0 items-center gap-4 pr-4">
                        <span className="relative block size-14 shrink-0 overflow-hidden rounded-lg bg-[#eef2ff]">
                          <Image src={row.image} alt="" fill className="object-cover" sizes="56px" />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-px leading-[1.4]">
                          <span className="truncate text-[15px] font-medium text-[#0f172a]">{row.title}</span>
                          <span className="truncate text-[13px] text-[#64748a]">{row.meta}</span>
                          {row.details.length > 0 && <span className="truncate text-xs text-[#94a3b8]">{row.details.join(" · ")}</span>}
                        </span>
                      </Link>

                      <div>
                        <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]", pill.box)}>
                          <Image src={pill.dot} alt="" width={6} height={6} />
                          {pill.label}
                        </span>
                      </div>

                      <span className="whitespace-nowrap text-[15px] font-medium text-[#0f172a]">{row.price}</span>

                      <div className="flex flex-col gap-0.5 leading-[1.4]">
                        {property ? (
                          <>
                            <span className="flex items-center gap-2">
                              <span className="whitespace-nowrap text-sm text-[#0f172a]">{property.availability}</span>
                              {property.isStale && <span className="rounded-full bg-[#fef3c7] px-2 py-0.5 text-[11px] font-medium text-[#b45309]">Confirm</span>}
                            </span>
                            <span className="whitespace-nowrap text-xs text-[#64748a]">Confirmed {formatDate(property.lastConfirmedAt)}</span>
                          </>
                        ) : (
                          <span className="text-sm text-[#94a3b8]">—</span>
                        )}
                      </div>

                      {/* Enquiries are counted for the whole workspace, not for each listing, so there is no figure to show per row yet. */}
                      <span className="pr-8 text-right text-[15px] font-medium text-[#0f172a]">—</span>

                      <div className="flex items-center justify-end gap-3 whitespace-nowrap">
                        <Link href={row.href} className="text-sm font-medium text-[#1465e6] hover:underline">
                          Preview
                        </Link>
                        <button type="button" onClick={() => editRow(row)} className="rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50">
                          Edit
                        </button>
                        <RowMenu open={menuFor === row.key} onToggle={() => setMenuFor(menuFor === row.key ? null : row.key)} onClose={() => setMenuFor(null)} items={menuItems(row)} />
                      </div>
                    </div>
                  );
                })}

                {!pending && rows.length === 0 && <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">{failure ? errorMessage(failure) : "No listings match."}</p>}
              </div>
            </div>
          </section>
        )}
        {showProperties && filter !== "drafts" && properties.hasNextPage && (
          <button type="button" disabled={properties.isFetchingNextPage} onClick={() => void properties.fetchNextPage()} className="self-center text-[13px] font-medium text-brand-900">
            {properties.isFetchingNextPage ? "Loading…" : "Load more"}
          </button>
        )}
      </PageContainer>

      {dialog && <CreateListingModal initial={dialog.initial} onClose={() => setDialog(null)} />}
      {postFor && <PostPropertyModal open onClose={() => setPostFor(null)} initialId={postFor.id} />}
      <ListingActionDialog property={action?.property ?? null} action={action?.action ?? null} onClose={() => setAction(null)} />
      <ListingDocumentsDialog propertyId={documentsFor?.id ?? null} title={documentsFor?.name ?? ""} onClose={() => setDocumentsFor(null)} />
    </AppShell>
  );
}

export default function ManageListingsPage() {
  return (
    <Suspense fallback={null}>
      <ManageListings />
    </Suspense>
  );
}
