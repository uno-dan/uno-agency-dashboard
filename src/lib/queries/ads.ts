import { createClient } from "@/lib/supabase/server";

export async function getAdsCampaigns(clientId: string, startDate: string, endDate: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("ads_campaigns")
    .select("*")
    .eq("client_id", clientId)
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date");

  if (error) throw error;

  // Aggregate by campaign
  const campaignMap = new Map<string, {
    campaign_name: string;
    impressions: number;
    clicks: number;
    cost_micros: number;
    conversions: number;
  }>();

  for (const row of data || []) {
    const existing = campaignMap.get(row.campaign_id) || {
      campaign_name: row.campaign_name,
      impressions: 0, clicks: 0, cost_micros: 0, conversions: 0,
    };
    existing.impressions += row.impressions;
    existing.clicks += row.clicks;
    existing.cost_micros += Number(row.cost_micros);
    existing.conversions += row.conversions;
    campaignMap.set(row.campaign_id, existing);
  }

  const campaigns = Array.from(campaignMap.values()).map((c) => ({
    ...c,
    cost: c.cost_micros / 1_000_000,
    ctr: c.impressions > 0 ? (c.clicks / c.impressions) * 100 : 0,
    cpa: c.conversions > 0 ? c.cost_micros / 1_000_000 / c.conversions : null,
  }));

  // Daily spend
  const dailyMap = new Map<string, number>();
  for (const row of data || []) {
    dailyMap.set(row.date, (dailyMap.get(row.date) || 0) + Number(row.cost_micros) / 1_000_000);
  }

  return {
    campaigns: campaigns.sort((a, b) => b.cost - a.cost),
    daily: Array.from(dailyMap.entries()).map(([date, value]) => ({ date, value })),
    totals: {
      impressions: campaigns.reduce((s, c) => s + c.impressions, 0),
      clicks: campaigns.reduce((s, c) => s + c.clicks, 0),
      cost: campaigns.reduce((s, c) => s + c.cost, 0),
      conversions: campaigns.reduce((s, c) => s + c.conversions, 0),
    },
  };
}
