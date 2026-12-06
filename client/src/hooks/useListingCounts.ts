"use client";

import { useQuery } from "@tanstack/react-query";
import { useMyOfferings } from "@/hooks/useServices";
import { ASSUME_APPROVED, publishedListingStatus, type ListingStatus } from "@/lib/listing-status";
import { getPortfolioSummary, listDrafts } from "@/lib/properties-api";
import { STAY_KEY } from "@/hooks/useStay";
import { listOperatorProperties } from "@/lib/stay-api";

export type ListingCounts = Record<ListingStatus, number> & { total: number };

/**
 * How many of the lister's properties, stays and services are in each state: live, draft, paused and rejected.
 * It reads the same lists the Listings page does, so the numbers agree with it.
 */
export function useListingCounts() {
  const summary = useQuery({ queryKey: ["properties", "summary"], queryFn: getPortfolioSummary, retry: false });
  const drafts = useQuery({ queryKey: ["drafts"], queryFn: listDrafts, retry: false });
  const stays = useQuery({ queryKey: [...STAY_KEY, "operator"], queryFn: listOperatorProperties, retry: false });
  const offerings = useMyOfferings();

  const byStatus = summary.data?.byStatus ?? {};
  const counts: ListingCounts = { Approved: byStatus.Approved ?? 0, Pending: 0, Draft: drafts.data?.length ?? 0, Paused: byStatus.Paused ?? 0, Rejected: byStatus.Rejected ?? 0, total: 0 };
  // Until listings can be reviewed, a property waiting for review is treated as live, as on the Listings page.
  if (ASSUME_APPROVED) counts.Approved += byStatus.PendingReview ?? 0;
  for (const stay of stays.data ?? []) counts[publishedListingStatus(stay.status)] += 1;
  for (const offering of offerings.data ?? []) if (offering.status !== "Archived") counts[publishedListingStatus(offering.status)] += 1;
  counts.total = counts.Approved + counts.Draft + counts.Paused + counts.Rejected;

  return { counts, summary: summary.data, isPending: summary.isPending && drafts.isPending && stays.isPending && offerings.isPending };
}
