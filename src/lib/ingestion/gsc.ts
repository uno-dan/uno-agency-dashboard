import { google } from "googleapis";
import { createServiceClient } from "@/lib/supabase/server";
import { getLookbackRange } from "@/lib/utils/dates";

function getAuthClient() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_ADS_CLIENT_ID,
    process.env.GOOGLE_ADS_CLIENT_SECRET
  );
  oauth2Client.setCredentials({
    refresh_token: process.env.GSC_REFRESH_TOKEN,
  });
  return oauth2Client;
}

export async function syncGSC() {
  const supabase = createServiceClient();
  const auth = getAuthClient();
  const searchconsole = google.searchconsole({ version: "v1", auth });

  const { data: clients } = await supabase
    .from("clients")
    .select("id, gsc_property")
    .not("gsc_property", "is", null);

  const { start, end } = getLookbackRange(5);
  let totalRows = 0;

  for (const client of clients || []) {
    try {
      const res = await searchconsole.searchanalytics.query({
        siteUrl: client.gsc_property!,
        requestBody: {
          startDate: start,
          endDate: end,
          dimensions: ["date", "query", "page"],
          rowLimit: 500,
          type: "web",
          dataState: "all",
        },
      });

      const rows = res.data.rows || [];

      for (const row of rows) {
        const [date, query, page] = row.keys || [];

        await supabase.from("search_performance").upsert(
          {
            client_id: client.id,
            date,
            query,
            page,
            clicks: row.clicks || 0,
            impressions: row.impressions || 0,
            ctr: row.ctr || 0,
            position: row.position || 0,
          },
          { onConflict: "client_id,date,query,page" }
        );
        totalRows++;
      }
    } catch (err) {
      console.error(`GSC sync error for ${client.gsc_property}:`, err);
    }
  }

  return totalRows;
}
