"use client";

import { useRouter } from "next/navigation";
import { showSuccessToast } from "@/components/shared/AppToast";
import { ProfessionalTabs } from "@/components/shared/ManageTabs";
import { QuotesView, type QuoteRow } from "@/components/shared/QuotesView";
import { comingSoonHref } from "@/lib/coming-soon";
import { PROFESSIONAL_QUOTES, PROFESSIONAL_QUOTE_KPIS } from "@/lib/dummy-manage";

const QUOTES: QuoteRow[] = PROFESSIONAL_QUOTES.map(({ fee, ...quote }) => ({ ...quote, amount: fee }));

/** Manage · Professional · Quotes (Figma node 1083:34576): fee proposals sent, and which became client projects. */
export default function ProfessionalQuotesPage() {
  const router = useRouter();

  function act(quote: QuoteRow) {
    if (quote.action === "Follow up") return showSuccessToast(`Follow-up sent to ${quote.client.name}`);
    if (quote.action === "Open client") return router.push("/manage/professional/clients");
    return router.push(comingSoonHref(`${quote.action} quote`));
  }

  return <QuotesView role="Professional" tabs={<ProfessionalTabs active="quotes" />} amountLabel="Fee" stats={PROFESSIONAL_QUOTE_KPIS} quotes={QUOTES} onAct={act} />;
}
