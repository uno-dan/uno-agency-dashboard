import { createServiceClient } from "@/lib/supabase/server";
import type { SyncSource } from "@/lib/utils/constants";

export async function logSyncStart(source: SyncSource, clientId?: string) {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("sync_log")
    .insert({
      source,
      client_id: clientId || null,
      status: "running",
      rows_synced: 0,
    })
    .select("id")
    .single();

  return data!.id;
}

export async function logSyncComplete(
  logId: string,
  status: "success" | "error",
  rowsSynced: number,
  errorMessage?: string
) {
  const supabase = createServiceClient();
  await supabase
    .from("sync_log")
    .update({
      status,
      rows_synced: rowsSynced,
      error_message: errorMessage || null,
      completed_at: new Date().toISOString(),
    })
    .eq("id", logId);
}
