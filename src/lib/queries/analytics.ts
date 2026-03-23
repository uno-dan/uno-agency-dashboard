import { createClient } from "@/lib/supabase/server";

export async function getAnalyticsTraffic(clientId: string, startDate: string, endDate: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("analytics_traffic")
    .select("*")
    .eq("client_id", clientId)
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date");

  if (error) throw error;

  // Aggregate by channel
  const channelMap = new Map<string, { sessions: number; users: number; newUsers: number; conversions: number }>();
  for (const row of data || []) {
    const existing = channelMap.get(row.channel) || { sessions: 0, users: 0, newUsers: 0, conversions: 0 };
    existing.sessions += row.sessions;
    existing.users += row.users;
    existing.newUsers += row.new_users;
    existing.conversions += row.conversions;
    channelMap.set(row.channel, existing);
  }

  // Daily totals
  const dailyMap = new Map<string, number>();
  for (const row of data || []) {
    dailyMap.set(row.date, (dailyMap.get(row.date) || 0) + row.sessions);
  }

  return {
    byChannel: Array.from(channelMap.entries())
      .map(([channel, d]) => ({ channel, ...d }))
      .sort((a, b) => b.sessions - a.sessions),
    daily: Array.from(dailyMap.entries()).map(([date, sessions]) => ({ date, value: sessions })),
    raw: data || [],
  };
}
