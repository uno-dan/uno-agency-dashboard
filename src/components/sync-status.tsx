import { getLatestSyncStatus } from "@/lib/queries/sync-status";
import { formatDistanceToNow } from "date-fns";

export async function SyncStatus() {
  const statuses = await getLatestSyncStatus();

  const allHealthy = statuses.every(
    (s) => s.status === "success" || s.status === "never"
  );

  const mostRecent = statuses
    .filter((s) => s.completed_at)
    .sort((a, b) => new Date(b.completed_at!).getTime() - new Date(a.completed_at!).getTime())[0];

  const lastSyncText = mostRecent?.completed_at
    ? formatDistanceToNow(new Date(mostRecent.completed_at), { addSuffix: true })
    : "No syncs yet";

  return (
    <div className="space-y-1.5">
      <p className="text-[11px] text-[#555]">Last sync: {lastSyncText}</p>
      <div className="flex items-center gap-2">
        <div
          className={`h-1.5 w-1.5 rounded-full ${
            allHealthy ? "bg-positive" : "bg-negative"
          }`}
        />
        <p className={`text-[11px] ${allHealthy ? "text-positive" : "text-negative"}`}>
          {allHealthy ? "All sources healthy" : "Sync errors detected"}
        </p>
      </div>
    </div>
  );
}
