import { createClient } from "@/lib/supabase/server";

export async function getSearchPerformance(clientId: string, startDate: string, endDate: string) {
  const supabase = await createClient();

  // Aggregate by date for trends
  const { data: daily, error: dailyErr } = await supabase
    .from("search_performance")
    .select("date, clicks, impressions")
    .eq("client_id", clientId)
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date");

  if (dailyErr) throw dailyErr;

  // Top queries
  const { data: queries, error: qErr } = await supabase
    .rpc("get_top_queries", { p_client_id: clientId, p_start: startDate, p_end: endDate })
    .limit(20);

  // If RPC doesn't exist yet, fall back to raw query
  let topQueries = queries;
  if (qErr) {
    const { data } = await supabase
      .from("search_performance")
      .select("query, clicks, impressions, ctr, position")
      .eq("client_id", clientId)
      .gte("date", startDate)
      .lte("date", endDate)
      .order("clicks", { ascending: false })
      .limit(20);
    topQueries = data;
  }

  // Top pages
  const { data: pages } = await supabase
    .from("search_performance")
    .select("page, clicks, impressions")
    .eq("client_id", clientId)
    .gte("date", startDate)
    .lte("date", endDate)
    .order("clicks", { ascending: false })
    .limit(20);

  // Aggregate daily data
  const dailyMap = new Map<string, { clicks: number; impressions: number }>();
  for (const row of daily || []) {
    const existing = dailyMap.get(row.date) || { clicks: 0, impressions: 0 };
    existing.clicks += row.clicks;
    existing.impressions += row.impressions;
    dailyMap.set(row.date, existing);
  }

  return {
    daily: Array.from(dailyMap.entries()).map(([date, d]) => ({ date, ...d })),
    topQueries: topQueries || [],
    topPages: pages || [],
  };
}
