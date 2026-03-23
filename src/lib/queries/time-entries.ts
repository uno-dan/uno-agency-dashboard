import { createClient } from "@/lib/supabase/server";
import { msToHours } from "@/lib/utils/formatting";

export async function getTimeEntriesByMonth(startDate: string, endDate: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("time_entries")
    .select("*, clients(name, code, monthly_retainer_aud)")
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date");

  if (error) throw error;
  return data || [];
}

export interface ClientHoursSummary {
  clientName: string;
  clientCode: string;
  totalHours: number;
  retainer: number;
  effectiveRate: number | null;
  byMember: Record<string, number>;
  byDay: Record<string, number>;
  runningTimers: number;
}

export function aggregateByClient(
  entries: Array<Record<string, unknown>>
): ClientHoursSummary[] {
  const map = new Map<string, ClientHoursSummary>();

  for (const entry of entries) {
    const client = entry.clients as Record<string, unknown> | null;
    const clientName = (client?.name as string) || "Unassigned";
    const clientCode = (client?.code as string) || "???";
    const retainer = (client?.monthly_retainer_aud as number) || 0;
    const member = entry.team_member as string;
    const date = entry.date as string;
    const hours = msToHours(entry.duration_ms as number);
    const isRunning = entry.is_running as boolean;

    if (!map.has(clientName)) {
      map.set(clientName, {
        clientName,
        clientCode,
        totalHours: 0,
        retainer,
        effectiveRate: null,
        byMember: {},
        byDay: {},
        runningTimers: 0,
      });
    }

    const summary = map.get(clientName)!;
    summary.totalHours += hours;
    summary.byMember[member] = (summary.byMember[member] || 0) + hours;
    summary.byDay[date] = (summary.byDay[date] || 0) + hours;
    if (isRunning) summary.runningTimers++;
  }

  for (const summary of map.values()) {
    if (summary.retainer > 0 && summary.totalHours > 0) {
      summary.effectiveRate = summary.retainer / summary.totalHours;
    }
  }

  return Array.from(map.values()).sort((a, b) => b.totalHours - a.totalHours);
}
