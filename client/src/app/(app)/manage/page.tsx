"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { AppShell } from "@/components/shared/AppShell";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageCard, ManageStat, ManageStatusCount, ManageTodoItem } from "@/components/shared/ManageOverviewParts";
import { ManageTabs } from "@/components/shared/ManageTabs";
import { PageContainer } from "@/components/shared/PageContainer";
import { Skeleton } from "@/components/ui/Skeleton";
import { useActionNeeded } from "@/hooks/useActionNeeded";
import { useLeadBoard } from "@/hooks/useLeads";
import { useListingCounts } from "@/hooks/useListingCounts";
import { toActionCard } from "@/lib/action-needed";
import { listReservations } from "@/lib/stay-api";

const MAX_TODOS = 5;

/** The Figma icon for a to-do row, by the part of Manage it comes from. */
const TODO_ICONS: Record<string, string> = {
  Listings: "/icons/manage-todo-building.svg",
  Leads: "/icons/manage-todo-message.svg",
};
const DEFAULT_TODO_ICON = "/icons/manage-todo-file.svg";

/** Manage · Overview (Figma node 1714:56543): the landlord's private workspace, with how things stand, what needs doing now and where the listings are. */
export default function ManagePage() {
  const { counts, summary, isPending: listingsPending } = useListingCounts();
  const board = useLeadBoard();
  const reservations = useQuery({ queryKey: ["stay", "reservations", "hub"], queryFn: () => listReservations({ results: 1, status: "Confirmed" }), retry: false });
  const actions = useActionNeeded();

  const todos = (actions.data ?? []).slice(0, MAX_TODOS).map(toActionCard);
  const enquiries = Object.values(board.data?.counts ?? {}).reduce((sum, count) => sum + count, 0);
  const confirmed = reservations.data?.totalResults ?? 0;

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer className="gap-6">
        <ManageHeader />

        <ManageTabs active="overview" />

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex flex-col gap-1 leading-[1.4]">
            <h2 className="text-[17px] font-semibold text-[#0f172a]">Performance summary</h2>
            <p className="text-[13px] text-[#64748a]">Where your listings and enquiries stand right now</p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <ManageStat label="Live listings" hint={`of ${counts.total} in total`} value={counts.Approved} href="/manage/listings" loading={listingsPending} />
            <ManageStat label="Enquiries" hint="In your pipeline" value={enquiries} href="/manage/enquiries" loading={board.isPending} />
            <ManageStat label="Viewing requests" hint="Waiting for a reply" value={summary?.viewingRequestsWaiting} href="/manage/enquiries" loading={listingsPending} />
            <ManageStat label="Follow-ups due" hint="On your open leads" value={board.data?.followUpsDue} href="/manage/enquiries" loading={board.isPending} />
            <ManageStat label="Stay reservations" hint="Confirmed" value={confirmed} href="/manage/stay" loading={reservations.isPending} />
          </div>
        </section>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
          <ManageCard title="What needs your attention" subtitle="Most urgent first. Quick replies keep people interested." className="flex-1">
            {actions.isPending && <Skeleton className="mx-5 mb-5 h-40 rounded-xl" />}
            {actions.isError && <p className="border-t border-[#e2e8f0] px-5 py-4 text-[13px] text-[#64748b]">We couldn’t load this right now. Try refreshing the page.</p>}
            {!actions.isPending && !actions.isError && todos.length === 0 && <p className="border-t border-[#e2e8f0] px-5 py-4 text-[13px] text-[#64748b]">You’re all caught up. Nothing needs you right now.</p>}
            {todos.map((todo) => (
              <ManageTodoItem key={todo.key} icon={TODO_ICONS[todo.module] ?? DEFAULT_TODO_ICON} title={todo.title} detail={todo.detail} action={todo.label} href={todo.href} />
            ))}
          </ManageCard>

          <ManageCard
            title="Your listings"
            subtitle={`${counts.total} properties, stays and services`}
            className="lg:w-[360px] lg:shrink-0"
            action={
              <Link href="/manage/listings" className="shrink-0 text-[13px] font-medium text-[#1465e6] hover:underline">
                See all
              </Link>
            }
          >
            <div className="flex flex-col px-5 pb-5">
              <ManageStatusCount dot="/icons/manage-dot-live.svg" label="Live" note="People can find these" count={counts.Approved} href="/manage/listings?status=live" loading={listingsPending} />
              <ManageStatusCount dot="/icons/manage-dot-draft.svg" label="Draft" note="Not finished yet" count={counts.Draft} href="/manage/listings?status=draft" loading={listingsPending} />
              <ManageStatusCount dot="/icons/manage-dot-paused.svg" label="Paused" note="Hidden by you" count={counts.Paused} href="/manage/listings?status=paused" loading={listingsPending} />
              <ManageStatusCount dot="/icons/manage-dot-rejected.svg" label="Rejected" note="Need changes" count={counts.Rejected} href="/manage/listings?status=rejected" loading={listingsPending} />
              <Link href="/manage/stay" className="mt-2 rounded-xl bg-[#f8fafc] px-3 py-2.5 text-xs font-semibold text-[#0f172a] hover:bg-[#f1f5f9]">
                {confirmed} confirmed stay {confirmed === 1 ? "reservation" : "reservations"} ›
              </Link>
              <Link href="/manage/analytics" className="mt-4 text-xs font-medium text-[#1465e6] hover:underline">
                See enquiry trends ›
              </Link>
            </div>
          </ManageCard>
        </div>
      </PageContainer>
    </AppShell>
  );
}
