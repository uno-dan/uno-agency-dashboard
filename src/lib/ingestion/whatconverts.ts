import { createServiceClient } from "@/lib/supabase/server";
import { getLookbackRange } from "@/lib/utils/dates";

const BASE_URL = "https://app.whatconverts.com/api/v1/leads";

async function fetchLeads(
  accountId: string,
  startDate: string,
  endDate: string
): Promise<Array<Record<string, unknown>>> {
  const token = process.env.WHATCONVERTS_API_TOKEN!;
  const secret = process.env.WHATCONVERTS_API_SECRET!;
  const auth = Buffer.from(`${token}:${secret}`).toString("base64");

  const allLeads: Array<Record<string, unknown>> = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const params = new URLSearchParams({
      account_id: accountId,
      start_date: startDate,
      end_date: endDate,
      leads_per_page: "250",
      page_number: String(page),
    });

    const res = await fetch(`${BASE_URL}?${params}`, {
      headers: {
        Accept: "application/json",
        Authorization: `Basic ${auth}`,
      },
    });

    if (!res.ok) throw new Error(`WhatConverts API error: ${res.status}`);
    const data = await res.json();

    totalPages = data.total_pages || 1;
    allLeads.push(...(data.leads || []));
    page++;
  }

  return allLeads;
}

export async function syncWhatConverts() {
  const supabase = createServiceClient();

  const { data: clients } = await supabase
    .from("clients")
    .select("id, whatconverts_account_id, whatconverts_profile_id")
    .not("whatconverts_account_id", "is", null);

  const { start, end } = getLookbackRange(5);
  let totalRows = 0;

  for (const client of clients || []) {
    try {
      const leads = await fetchLeads(client.whatconverts_account_id!, start, end);

      for (const lead of leads) {
        const dateStr = (lead.date_created as string || "").slice(0, 10);

        await supabase.from("leads").upsert(
          {
            id: String(lead.lead_id),
            client_id: client.id,
            date: dateStr,
            lead_type: (lead.lead_type as string) || "Unknown",
            lead_source: (lead.lead_source as string) || null,
            lead_medium: (lead.lead_medium as string) || null,
            quotable: lead.quotable === "Yes" ? true : lead.quotable === "No" ? false : null,
            synced_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        );
        totalRows++;
      }
    } catch (err) {
      console.error(`WhatConverts sync error for account ${client.whatconverts_account_id}:`, err);
    }
  }

  return totalRows;
}
