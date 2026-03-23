import { notFound } from "next/navigation";
import { getClientByCode } from "@/lib/queries/clients";
import { getTimeEntriesByMonth, aggregateByClient } from "@/lib/queries/time-entries";
import { getSearchPerformance } from "@/lib/queries/search-performance";
import { getAnalyticsTraffic } from "@/lib/queries/analytics";
import { getLeads } from "@/lib/queries/leads";
import { getAdsCampaigns } from "@/lib/queries/ads";
import { getCurrentMonthRange } from "@/lib/utils/dates";
import { ClientTabs } from "@/components/client-tabs";

interface Props {
  params: Promise<{ code: string }>;
}

export default async function ClientDetailPage({ params }: Props) {
  const { code } = await params;
  const client = await getClientByCode(code);
  if (!client) notFound();

  const { start, end } = getCurrentMonthRange();

  // Fetch time entries and all optional data in parallel
  const [
    entries,
    searchPerformance,
    analytics,
    leads,
    ads,
  ] = await Promise.all([
    getTimeEntriesByMonth(start, end),
    client.gsc_property
      ? getSearchPerformance(client.id, start, end).catch(() => null)
      : null,
    client.ga4_property_id
      ? getAnalyticsTraffic(client.id, start, end).catch(() => null)
      : null,
    client.whatconverts_account_id
      ? getLeads(client.id, start, end).catch(() => null)
      : null,
    client.google_ads_customer_id
      ? getAdsCampaigns(client.id, start, end).catch(() => null)
      : null,
  ]);

  const allSummaries = aggregateByClient(entries);
  const hoursSummary =
    allSummaries.find((s) => s.clientCode === client.code) ?? null;

  return (
    <div>
      <div className="mb-8 border-b border-[#222] pb-6">
        <div className="flex items-center gap-3">
          <span className="text-xs tracking-wider text-[#a0a0a0]">
            {client.code}
          </span>
          <span className="text-border">/</span>
          <h1 className="font-heading font-bold text-3xl text-[#f0f0f0]">
            {client.name}
          </h1>
        </div>
        {client.website_url && (
          <a
            href={client.website_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block text-xs text-[#a0a0a0] hover:text-accent transition-colors"
          >
            {client.website_url}
          </a>
        )}
      </div>

      <ClientTabs
        client={client}
        hoursSummary={hoursSummary}
        searchPerformance={searchPerformance}
        analytics={analytics}
        leads={leads}
        ads={ads}
      />
    </div>
  );
}
