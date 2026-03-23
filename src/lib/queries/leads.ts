import { createClient } from "@/lib/supabase/server";

export async function getLeads(clientId: string, startDate: string, endDate: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .eq("client_id", clientId)
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date");

  if (error) throw error;

  // By type
  const byType = new Map<string, number>();
  // By source
  const bySource = new Map<string, number>();
  // Daily
  const dailyMap = new Map<string, number>();

  for (const lead of data || []) {
    byType.set(lead.lead_type, (byType.get(lead.lead_type) || 0) + 1);
    if (lead.lead_source) bySource.set(lead.lead_source, (bySource.get(lead.lead_source) || 0) + 1);
    dailyMap.set(lead.date, (dailyMap.get(lead.date) || 0) + 1);
  }

  return {
    total: (data || []).length,
    byType: Array.from(byType.entries()).map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count),
    bySource: Array.from(bySource.entries()).map(([source, count]) => ({ source, count })).sort((a, b) => b.count - a.count),
    daily: Array.from(dailyMap.entries()).map(([date, value]) => ({ date, value })),
    quotable: (data || []).filter((l) => l.quotable === true).length,
  };
}
