import { NextResponse } from "next/server";
import { syncClickUp } from "@/lib/ingestion/clickup";
import { syncGSC } from "@/lib/ingestion/gsc";
import { syncGA4 } from "@/lib/ingestion/ga4";
import { syncGoogleAds } from "@/lib/ingestion/google-ads";
import { syncWhatConverts } from "@/lib/ingestion/whatconverts";
import { logSyncStart, logSyncComplete } from "@/lib/ingestion/sync-log";
import type { SyncSource } from "@/lib/utils/constants";

const syncFunctions: Record<SyncSource, () => Promise<number>> = {
  clickup: syncClickUp,
  gsc: syncGSC,
  ga4: syncGA4,
  google_ads: syncGoogleAds,
  whatconverts: syncWhatConverts,
};

export async function POST(request: Request) {
  // Verify auth: either CRON_SECRET or valid session
  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const results: Record<string, { status: string; rows?: number; error?: string }> = {};

  for (const [source, syncFn] of Object.entries(syncFunctions)) {
    const logId = await logSyncStart(source as SyncSource);
    try {
      const rows = await syncFn();
      await logSyncComplete(logId, "success", rows);
      results[source] = { status: "ok", rows };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      await logSyncComplete(logId, "error", 0, message);
      results[source] = { status: "error", error: message };
    }
  }

  return NextResponse.json(results);
}
