import { NextResponse } from "next/server";
import { syncWhatConverts } from "@/lib/ingestion/whatconverts";
import { logSyncStart, logSyncComplete } from "@/lib/ingestion/sync-log";

function verifyCronSecret(request: Request): boolean {
  const auth = request.headers.get("authorization");
  return auth === `Bearer ${process.env.CRON_SECRET}`;
}

export async function GET(request: Request) {
  if (!verifyCronSecret(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const logId = await logSyncStart("whatconverts");
  try {
    const rowsSynced = await syncWhatConverts();
    await logSyncComplete(logId, "success", rowsSynced);
    return NextResponse.json({ status: "ok", rowsSynced });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    await logSyncComplete(logId, "error", 0, message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST() {
  const logId = await logSyncStart("whatconverts");
  try {
    const rowsSynced = await syncWhatConverts();
    await logSyncComplete(logId, "success", rowsSynced);
    return NextResponse.json({ status: "ok", rowsSynced });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    await logSyncComplete(logId, "error", 0, message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
