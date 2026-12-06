"use client";

import { DateTimeField } from "@/components/shared/ViewingSlotPickers";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/shared/AppShell";
import { LeadDialog, STAGE_LABEL } from "@/components/shared/LeadDialog";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageStat } from "@/components/shared/ManageOverviewParts";
import { ManageTabs } from "@/components/shared/ManageTabs";
import { PageContainer } from "@/components/shared/PageContainer";
import { SelectField } from "@/components/shared/SelectField";
import { Skeleton } from "@/components/ui/Skeleton";
import { useIncomingViewings, useLeadBoard, useMyEnquiries, useMyViewings, useViewingActions } from "@/hooks/useLeads";
import { errorMessage } from "@/lib/errors";
import { formatDateTime, formatRelative } from "@/lib/format";
import { FALLBACK_PROPERTY_IMAGE } from "@/lib/property-mapper";
import type { LeadCardDto, ViewingRequestDto } from "@/types/api/schema";
import { cn } from "@/lib/utils";

type Tab = "all" | "reply" | "viewings" | "progress" | "closed" | "won" | "mine";

const IN_PROGRESS = ["Contacted", "Qualified", "ViewingRequested", "ViewingScheduled", "Viewed", "Negotiating", "DecisionPending"];

const TABS: { key: Tab; label: string; matches?: (lead: LeadCardDto) => boolean }[] = [
  { key: "all", label: "All", matches: () => true },
  { key: "reply", label: "Needs a reply", matches: (lead) => lead.stage === "New" },
  { key: "viewings", label: "Viewing requests" },
  { key: "progress", label: "In progress", matches: (lead) => IN_PROGRESS.includes(lead.stage ?? "") },
  { key: "closed", label: "Closed", matches: (lead) => lead.stage === "ClosedLost" || lead.stage === "ClosedSpam" },
  { key: "won", label: "Won", matches: (lead) => lead.stage === "ClosedWon" },
  { key: "mine", label: "Sent by me" },
];

const VIEWING_TONE: Record<string, string> = {
  Requested: "bg-[#fef3c7] text-[#b45309]",
  Confirmed: "bg-[#dcfce7] text-[#16a34a]",
  RescheduleProposed: "bg-[#eff5ff] text-brand-900",
  Declined: "bg-[#fee2e2] text-[#dc2626]",
  Cancelled: "bg-[#f1f5f9] text-[#334155]",
};

/** The stage pill of a lead (Figma "Status pill"), with the dots already used for documents. */
const PILL = {
  blue: { box: "border-[#bfdbfe] bg-[#eff5ff] text-[#1465e6]", dot: "/icons/manage-doc-dot-unsigned.svg" },
  grey: { box: "border-[#e2e8f0] bg-[#f8fafc] text-[#475569]", dot: "/icons/manage-doc-dot-later.svg" },
  green: { box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]", dot: "/icons/manage-doc-dot-ok.svg" },
  red: { box: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]", dot: "/icons/manage-doc-dot-urgent.svg" },
};

function pillFor(stage: string | null) {
  if (stage === "New" || stage === "ViewingRequested" || stage === "ViewingScheduled") return PILL.blue;
  if (stage === "ClosedWon") return PILL.green;
  if (stage === "ClosedLost" || stage === "ClosedSpam") return PILL.red;
  return PILL.grey;
}

/** What the button on a lead's row does next. */
function actionFor(lead: LeadCardDto) {
  if (lead.followUpDue) return "Follow up";
  if (lead.stage === "ViewingRequested") return "Confirm time";
  if (lead.stage === "ClosedWon") return "Message";
  return "Reply";
}

/** The columns of the table, so the header and every row line up. */
const COLUMNS = "grid grid-cols-[320px_130px_160px_200px_100px_minmax(0,1fr)] items-center";

/** Manage · Enquiries & leads (Figma node 1726:57138): who is waiting on you, every lead in one table, and the viewing requests and enquiries behind them. */
export default function ManageEnquiriesPage() {
  const [tab, setTab] = useState<Tab>("all");
  const [listingId, setListingId] = useState("all");
  const [leadId, setLeadId] = useState<string | null>(null);
  const board = useLeadBoard();
  const viewings = useIncomingViewings();

  const counts = board.data?.counts ?? {};
  const leads = useMemo(() => Object.values(board.data?.columns ?? {}).flat(), [board.data]);
  const listings = useMemo(() => [...new Map(leads.map((lead) => [lead.listingId, lead.listingName ?? "Untitled listing"]))], [leads]);
  const inListing = leads.filter((lead) => listingId === "all" || lead.listingId === listingId).sort((a, b) => new Date(b.updatedAt ?? b.createdAt).getTime() - new Date(a.updatedAt ?? a.createdAt).getTime());
  const active = TABS.find((item) => item.key === tab);
  const shown = active?.matches ? inListing.filter(active.matches) : [];
  const waitingViewings = (viewings.data ?? []).filter((viewing) => viewing.status === "Requested").length;
  const showTable = active?.matches !== undefined;

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer className="gap-6">
        <ManageHeader />
        <ManageTabs active="enquiries" />

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex flex-col gap-1 leading-[1.4]">
            <h2 className="text-[17px] font-semibold text-[#0f172a]">Enquiry health</h2>
            <p className="text-[13px] text-[#64748a]">Who is waiting on you right now</p>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <ManageStat label="Waiting for a reply" hint="New enquiries" value={counts.New ?? 0} loading={board.isPending} />
            <ManageStat label="Viewing requests" hint="Need a time from you" value={waitingViewings} loading={viewings.isPending} />
            <ManageStat label="Follow-ups due" hint="On your open leads" value={board.data?.followUpsDue ?? 0} loading={board.isPending} />
            <ManageStat label="Won" hint="Enquiries you closed" value={counts.ClosedWon ?? 0} loading={board.isPending} />
          </div>
        </section>

        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
          <div className="flex items-start gap-3 px-6 pt-6">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">All enquiries</h2>
              <p className="text-[13px] text-[#64748a]">{showTable ? `${shown.length} shown` : tab === "viewings" ? `${viewings.data?.length ?? 0} shown` : "What you sent as a seeker"}</p>
            </div>
            <SelectField
              value={listingId}
              onChange={setListingId}
              options={[{ value: "all", label: "All listings" }, ...listings.map(([id, name]) => ({ value: id, label: name }))]}
              aria-label="Listing"
              className="h-auto w-48 shrink-0 rounded-lg border-[#e2e8f0] py-2.5 pl-3.5 pr-3 text-sm font-medium text-[#0f172a]"
            />
          </div>

          <div role="tablist" aria-label="Show" className="no-scrollbar mt-3 flex gap-6 overflow-x-auto border-b border-[#e2e8f0] px-6">
            {TABS.map((item) => {
              const selected = item.key === tab;
              const count = item.matches ? inListing.filter(item.matches).length : item.key === "viewings" ? viewings.data?.length : undefined;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setTab(item.key)}
                  className={cn("-mb-px flex shrink-0 items-center gap-2 border-b-2 px-1 pb-3 text-sm leading-[1.4]", selected ? "border-[#1465e6] font-semibold text-[#0f172a]" : "border-transparent font-normal text-[#475569] hover:text-[#0f172a]")}
                >
                  {item.label}
                  {count !== undefined && <span className={cn("rounded-full px-1.5 text-[11px] font-medium leading-[1.4]", selected ? "bg-[#eff5ff] text-[#1465e6]" : "bg-[#f1f5f9] text-[#64748a]")}>{count}</span>}
                </button>
              );
            })}
          </div>

          {showTable && (
            <div className="overflow-x-auto">
              <div className="min-w-[1180px]">
                <div className={cn(COLUMNS, "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]")}>
                  <span>Person</span>
                  <span>Stage</span>
                  <span>Wants</span>
                  <span>Last message</span>
                  <span className="pr-8 text-right">Unread</span>
                  <span />
                </div>

                {board.isPending && (
                  <div className="border-t border-[#eef2f6] p-4">
                    <Skeleton className="h-12 w-full" />
                  </div>
                )}

                {shown.map((lead, index) => {
                  const pill = pillFor(lead.stage);
                  return (
                    <div key={lead.id} className={cn(COLUMNS, "h-20 px-6 py-4", index > 0 && "border-t border-[#eef2f6]")}>
                      <button type="button" onClick={() => setLeadId(lead.id)} className="flex min-w-0 items-center gap-4 pr-4 text-left">
                        <span className="relative block size-14 shrink-0 overflow-hidden rounded-lg bg-[#eef2ff]">
                          <Image src={FALLBACK_PROPERTY_IMAGE} alt="" fill sizes="56px" className="object-cover" />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-px leading-[1.4]">
                          <span className="truncate text-[15px] font-medium text-[#0f172a]">{lead.prospect.username}</span>
                          <span className="truncate text-[13px] text-[#64748a]">{lead.listingName}</span>
                          <span className="truncate text-xs text-[#94a3b8]">{[`Asked ${formatRelative(lead.createdAt)}${lead.createdAt ? " ago" : ""}`, lead.source].filter(Boolean).join(" · ")}</span>
                        </span>
                      </button>

                      <div>
                        <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.4]", pill.box)}>
                          <Image src={pill.dot} alt="" width={6} height={6} />
                          {STAGE_LABEL[lead.stage ?? ""] ?? lead.stage}
                        </span>
                      </div>

                      {/* What the person wants is on the lead itself, not on the board card, so it is not shown here. */}
                      <span className="truncate pr-3 text-[15px] font-medium text-[#0f172a]">{lead.nextActionNote ?? "—"}</span>

                      <div className="flex flex-col gap-0.5 leading-[1.4]">
                        <span className="flex items-center gap-2">
                          <span className="whitespace-nowrap text-sm text-[#0f172a]">{formatDateTime(lead.updatedAt ?? lead.createdAt)}</span>
                          {lead.followUpDue && <span className="whitespace-nowrap rounded-full bg-[#fef3c7] px-2 py-0.5 text-[11px] font-medium text-[#b45309]">Follow-up due</span>}
                        </span>
                      </div>

                      {/* There is no unread count per lead yet. */}
                      <span className="pr-8 text-right text-[15px] font-medium text-[#0f172a]">—</span>

                      <div className="flex items-center justify-end gap-3">
                        <button type="button" onClick={() => setLeadId(lead.id)} className="whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50">
                          {actionFor(lead)}
                        </button>
                      </div>
                    </div>
                  );
                })}

                {!board.isPending && shown.length === 0 && <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">{board.isError ? errorMessage(board.error) : "No enquiries match."}</p>}
              </div>
            </div>
          )}

          {!showTable && <div className="border-t border-[#eef2f6] bg-[#f8fafc] p-6">{tab === "viewings" ? <IncomingViewings /> : <SentByMe />}</div>}
        </section>
      </PageContainer>

      <LeadDialog leadId={leadId} onClose={() => setLeadId(null)} />
    </AppShell>
  );
}

function IncomingViewings() {
  const viewings = useIncomingViewings();
  const actions = useViewingActions();
  const [proposing, setProposing] = useState<string | null>(null);
  const [at, setAt] = useState("");

  if (viewings.isPending) return <Skeleton className="h-24 w-full" />;
  if (viewings.isError) return <p className="text-sm text-[#dc2626]">{errorMessage(viewings.error)}</p>;
  if ((viewings.data?.length ?? 0) === 0) return <p className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">No viewing requests yet.</p>;

  return (
    <div className="flex flex-col gap-3">
      {viewings.data?.map((viewing) => (
        <article key={viewing.id} className="flex flex-col gap-2.5 rounded-2xl border border-gray-200 bg-white p-4">
          <div className="flex flex-wrap items-center gap-2">
            <p className="min-w-0 flex-1 truncate text-sm font-bold text-[#0f172a]">
              {viewing.requesterName} · {viewing.listingName}
            </p>
            <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-medium", VIEWING_TONE[viewing.status ?? ""])}>{viewing.status}</span>
          </div>
          <p className="text-[13px] text-[#334155]">
            Preferred {formatDateTime(viewing.preferredAt)}
            {viewing.alternativeAt ? ` · or ${formatDateTime(viewing.alternativeAt)}` : ""}
          </p>
          {viewing.scheduledAt && <p className="text-[13px] font-medium text-[#16a34a]">Scheduled for {formatDateTime(viewing.scheduledAt)}</p>}
          {viewing.message && <p className="rounded-lg bg-[#f8fafc] p-3 text-[13px] text-[#334155]">{viewing.message}</p>}
          {viewing.status === "Requested" && (
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => actions.confirm.mutate({ id: viewing.id })} className="h-9 rounded-[10px] bg-brand-900 px-4 text-[13px] font-medium text-white">
                Confirm preferred time
              </button>
              {viewing.alternativeAt && (
                <button type="button" onClick={() => actions.confirm.mutate({ id: viewing.id, useAlternative: true })} className="h-9 rounded-[10px] border border-gray-200 px-4 text-[13px] font-medium text-[#0f172a]">
                  Confirm alternative
                </button>
              )}
              <button type="button" onClick={() => setProposing(proposing === viewing.id ? null : viewing.id)} className="h-9 rounded-[10px] border border-gray-200 px-4 text-[13px] font-medium text-[#0f172a]">
                Suggest another time
              </button>
              <button type="button" onClick={() => actions.decline.mutate({ id: viewing.id })} className="h-9 rounded-[10px] px-3 text-[13px] font-medium text-[#dc2626]">
                Decline
              </button>
            </div>
          )}
          {proposing === viewing.id && (
            <div className="flex flex-wrap gap-2">
              <div className="w-full sm:w-[320px]">
                <DateTimeField value={at} onChange={setAt} />
              </div>
              <button
                type="button"
                disabled={!at}
                onClick={() => actions.propose.mutate({ id: viewing.id, at: new Date(at).toISOString() }, { onSuccess: () => setProposing(null) })}
                className="h-10 rounded-[10px] bg-brand-900 px-4 text-sm font-medium text-white disabled:opacity-50"
              >
                Send
              </button>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}

function SentByMe() {
  const enquiries = useMyEnquiries();
  const viewings = useMyViewings();
  const actions = useViewingActions();

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="flex flex-col gap-3">
        <h2 className="text-base font-bold text-[#0f172a]">My enquiries</h2>
        {enquiries.isPending && <Skeleton className="h-20 w-full" />}
        {enquiries.data?.items?.length === 0 && <p className="text-sm text-gray-500">You have not sent any enquiries.</p>}
        {enquiries.data?.items?.map((enquiry) => (
          <article key={enquiry.id} className="flex flex-col gap-1.5 rounded-2xl border border-gray-200 bg-white p-4">
            <Link href={`/properties/${enquiry.listingId}`} className="text-sm font-bold text-[#0f172a] hover:text-brand-900">
              {enquiry.listingName}
            </Link>
            <p className="text-xs text-gray-500">
              {enquiry.status} · sent {formatRelative(enquiry.createdAt)} ago
            </p>
            {enquiry.message && <p className="line-clamp-2 text-[13px] text-[#334155]">{enquiry.message}</p>}
            {(enquiry.timeline ?? []).slice(-3).map((entry, index) => (
              <p key={`${entry.at}-${index}`} className="text-xs text-gray-500">
                {formatDateTime(entry.at)} · {entry.text}
              </p>
            ))}
          </article>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-bold text-[#0f172a]">My viewings</h2>
        {viewings.isPending && <Skeleton className="h-20 w-full" />}
        {viewings.data?.length === 0 && <p className="text-sm text-gray-500">You have not requested any viewings.</p>}
        {viewings.data?.map((viewing: ViewingRequestDto) => (
          <article key={viewing.id} className="flex flex-col gap-2 rounded-2xl border border-gray-200 bg-white p-4">
            <div className="flex items-center gap-2">
              <Link href={`/properties/${viewing.listingId}`} className="min-w-0 flex-1 truncate text-sm font-bold text-[#0f172a] hover:text-brand-900">
                {viewing.listingName}
              </Link>
              <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium", VIEWING_TONE[viewing.status ?? ""])}>{viewing.status}</span>
            </div>
            <p className="text-[13px] text-[#334155]">
              {viewing.scheduledAt ? `Scheduled for ${formatDateTime(viewing.scheduledAt)}` : `Preferred ${formatDateTime(viewing.preferredAt)}`}
            </p>
            {viewing.status === "RescheduleProposed" && viewing.proposedAt && (
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[13px] text-[#334155]">The owner suggested {formatDateTime(viewing.proposedAt)}.</p>
                <button type="button" onClick={() => actions.accept.mutate(viewing.id)} className="h-9 rounded-[10px] bg-brand-900 px-4 text-[13px] font-medium text-white">
                  Accept
                </button>
              </div>
            )}
            {(viewing.status === "Requested" || viewing.status === "Confirmed" || viewing.status === "RescheduleProposed") && (
              <button type="button" onClick={() => actions.cancel.mutate(viewing.id)} className="self-start text-[13px] font-medium text-[#dc2626]">
                {viewing.status === "RescheduleProposed" ? "Turn down" : "Cancel request"}
              </button>
            )}
          </article>
        ))}
      </section>
    </div>
  );
}
