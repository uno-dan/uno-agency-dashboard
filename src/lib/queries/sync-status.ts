import { createClient } from "@/lib/supabase/server";
import { SYNC_SOURCES, type SyncSource } from "@/lib/utils/constants";

export interface SyncStatusEntry {
  source: SyncSource;
  status: string;
  completed_at: string | null;
}

export async function getLatestSyncStatus(): Promise<SyncStatusEntry[]> {
  const supabase = await createClient();
  const results: SyncStatusEntry[] = [];

  for (const source of SYNC_SOURCES) {
    const { data } = await supabase
      .from("sync_log")
      .select("source, status, completed_at")
      .eq("source", source)
      .order("started_at", { ascending: false })
      .limit(1)
      .single();

    results.push(
      data || { source, status: "never", completed_at: null }
    );
  }

  return results;
}
