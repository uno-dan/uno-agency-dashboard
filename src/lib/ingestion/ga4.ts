import { BetaAnalyticsDataClient } from "@google-analytics/data";
import { createServiceClient } from "@/lib/supabase/server";
import { getLookbackRange } from "@/lib/utils/dates";

function getClient() {
  const credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON!);
  return new BetaAnalyticsDataClient({ credentials });
}

export async function syncGA4() {
  const supabase = createServiceClient();
  const analyticsClient = getClient();

  const { data: clients } = await supabase
    .from("clients")
    .select("id, ga4_property_id")
    .not("ga4_property_id", "is", null);

  const { start, end } = getLookbackRange(5);
  let totalRows = 0;

  for (const client of clients || []) {
    try {
      const [response] = await analyticsClient.runReport({
        property: `properties/${client.ga4_property_id}`,
        dateRanges: [{ startDate: start, endDate: end }],
        dimensions: [{ name: "date" }, { name: "sessionDefaultChannelGroup" }],
        metrics: [
          { name: "sessions" },
          { name: "totalUsers" },
          { name: "newUsers" },
          { name: "conversions" },
          { name: "bounceRate" },
        ],
      });

      for (const row of response.rows || []) {
        const date = row.dimensionValues?.[0]?.value || "";
        const channel = row.dimensionValues?.[1]?.value || "Unknown";
        const formattedDate = `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`;

        await supabase.from("analytics_traffic").upsert(
          {
            client_id: client.id,
            date: formattedDate,
            channel,
            sessions: parseInt(row.metricValues?.[0]?.value || "0"),
            users: parseInt(row.metricValues?.[1]?.value || "0"),
            new_users: parseInt(row.metricValues?.[2]?.value || "0"),
            conversions: parseInt(row.metricValues?.[3]?.value || "0"),
            bounce_rate: parseFloat(row.metricValues?.[4]?.value || "0"),
          },
          { onConflict: "client_id,date,channel" }
        );
        totalRows++;
      }
    } catch (err) {
      console.error(`GA4 sync error for property ${client.ga4_property_id}:`, err);
    }
  }

  return totalRows;
}
