import { GoogleAdsApi } from "google-ads-api";
import { createServiceClient } from "@/lib/supabase/server";
import { getLookbackRange } from "@/lib/utils/dates";

function getClient() {
  return new GoogleAdsApi({
    client_id: process.env.GOOGLE_ADS_CLIENT_ID!,
    client_secret: process.env.GOOGLE_ADS_CLIENT_SECRET!,
    developer_token: process.env.GOOGLE_ADS_DEVELOPER_TOKEN!,
  });
}

export async function syncGoogleAds() {
  const supabase = createServiceClient();
  const googleAds = getClient();

  const { data: clients } = await supabase
    .from("clients")
    .select("id, google_ads_customer_id")
    .not("google_ads_customer_id", "is", null);

  const { start, end } = getLookbackRange(5);
  let totalRows = 0;

  for (const client of clients || []) {
    try {
      const customer = googleAds.Customer({
        customer_id: client.google_ads_customer_id!,
        refresh_token: process.env.GOOGLE_ADS_REFRESH_TOKEN!,
        login_customer_id: process.env.GOOGLE_ADS_LOGIN_CUSTOMER_ID,
      });

      const campaigns = await customer.query(`
        SELECT
          campaign.id,
          campaign.name,
          segments.date,
          metrics.impressions,
          metrics.clicks,
          metrics.cost_micros,
          metrics.conversions,
          metrics.conversions_value
        FROM campaign
        WHERE segments.date BETWEEN '${start}' AND '${end}'
          AND campaign.status != 'REMOVED'
        ORDER BY segments.date DESC
      `);

      for (const row of campaigns) {
        await supabase.from("ads_campaigns").upsert(
          {
            client_id: client.id,
            date: row.segments?.date || start,
            campaign_name: row.campaign?.name || "Unknown",
            campaign_id: String(row.campaign?.id || ""),
            impressions: row.metrics?.impressions || 0,
            clicks: row.metrics?.clicks || 0,
            cost_micros: Number(row.metrics?.cost_micros || 0),
            conversions: row.metrics?.conversions || 0,
            conversion_value: row.metrics?.conversions_value || null,
          },
          { onConflict: "client_id,date,campaign_id" }
        );
        totalRows++;
      }
    } catch (err) {
      console.error(`Google Ads sync error for ${client.google_ads_customer_id}:`, err);
    }
  }

  return totalRows;
}
