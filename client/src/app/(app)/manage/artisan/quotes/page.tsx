"use client";

import { useRouter } from "next/navigation";
import { showSuccessToast } from "@/components/shared/AppToast";
import { ArtisanTabs } from "@/components/shared/ManageTabs";
import { QuotesView, type QuoteRow } from "@/components/shared/QuotesView";
import { comingSoonHref } from "@/lib/coming-soon";
import { ARTISAN_QUOTES, QUOTE_KPIS } from "@/lib/dummy-manage";

/** Manage · Artisan · Quotes (Figma node 1081:33273): quotes sent, who has seen them and which became jobs. */
export default function ArtisanQuotesPage() {
  const router = useRouter();

  function act(quote: QuoteRow) {
    if (quote.action === "Follow up") return showSuccessToast(`Follow-up sent to ${quote.client.name}`);
    if (quote.action === "Extend") return showSuccessToast(`${quote.id} extended by 7 days`);
    if (quote.action === "Open job") return router.push("/manage/artisan/jobs");
    return router.push(comingSoonHref(`${quote.action} quote`));
  }

  return <QuotesView role="Artisan" tabs={<ArtisanTabs active="quotes" />} amountLabel="Amount" stats={QUOTE_KPIS} quotes={ARTISAN_QUOTES} onAct={act} />;
}
