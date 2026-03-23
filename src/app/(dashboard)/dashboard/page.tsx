import { getCurrentMonthRange } from "@/lib/utils/dates";
import { formatCurrency, formatHours, rateQuality } from "@/lib/utils/formatting";
import { getTimeEntriesByMonth, aggregateByClient } from "@/lib/queries/time-entries";
import { getActiveTasks, groupTasksByDueDate } from "@/lib/queries/tasks";
import { getClients } from "@/lib/queries/clients";
import { MetricTile } from "@/components/metric-tile";
import { AttentionItem } from "@/components/attention-item";
import { RefreshButton } from "@/components/refresh-button";
import { format } from "date-fns";

export default async function DashboardPage() {
  const { start, end } = getCurrentMonthRange();

  const [rawEntries, allTasks, clients] = await Promise.all([
    getTimeEntriesByMonth(start, end),
    getActiveTasks(),
    getClients(),
  ]);

  const clientSummaries = aggregateByClient(rawEntries as Array<Record<string, unknown>>);
  const { overdue, upcoming } = groupTasksByDueDate(allTasks as Array<Record<string, unknown>>);

  // KPI calculations
  const totalHours = clientSummaries.reduce((s, c) => s + c.totalHours, 0);
  const activeClients = (clients || []).filter(
    (c) => c.monthly_retainer_aud && c.monthly_retainer_aud > 0
  );
  const totalMRR = activeClients.reduce((s, c) => s + (c.monthly_retainer_aud || 0), 0);
  const blendedRate = totalHours > 0 ? totalMRR / totalHours : 0;
  const runningTimers = clientSummaries.reduce((s, c) => s + c.runningTimers, 0);

  // Attention items
  const attentionItems: Array<{ severity: "high" | "medium" | "low"; message: string }> = [];

  // Overdue tasks
  if (overdue.length > 0) {
    attentionItems.push({
      severity: "high",
      message: `${overdue.length} overdue task${overdue.length !== 1 ? "s" : ""} need attention`,
    });
  }

  // Underwater clients (rate < $50/hr)
  const underwaterClients = clientSummaries.filter(
    (c) => c.retainer > 0 && c.effectiveRate !== null && c.effectiveRate < 50
  );
  for (const c of underwaterClients) {
    attentionItems.push({
      severity: "high",
      message: `${c.clientName} is underwater — ${formatCurrency(c.effectiveRate!)} /hr effective rate (${formatHours(c.totalHours)}h logged)`,
    });
  }

  // Watch clients (rate $50-80/hr)
  const watchClients = clientSummaries.filter(
    (c) => c.retainer > 0 && c.effectiveRate !== null && c.effectiveRate >= 50 && c.effectiveRate < 80
  );
  for (const c of watchClients) {
    attentionItems.push({
      severity: "medium",
      message: `${c.clientName} is on watch — ${formatCurrency(c.effectiveRate!)} /hr (${formatHours(c.totalHours)}h logged)`,
    });
  }

  // Retainer clients with zero hours this month
  const zeroHoursClients = activeClients.filter(
    (c) => !clientSummaries.find((s) => s.clientCode === c.code)
  );
  for (const c of zeroHoursClients) {
    attentionItems.push({
      severity: "low",
      message: `${c.name} — no hours logged this month`,
    });
  }

  // Upcoming tasks within 3 days
  const soonTasks = upcoming.filter((t) => {
    const due = new Date(t.due_date as string);
    const daysUntil = (due.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    return daysUntil <= 3;
  });
  if (soonTasks.length > 0) {
    attentionItems.push({
      severity: "medium",
      message: `${soonTasks.length} task${soonTasks.length !== 1 ? "s" : ""} due within 3 days`,
    });
  }

  const monthLabel = format(new Date(start), "MMMM yyyy");
  const quality = rateQuality(blendedRate);
  const rateColour = quality === "healthy" ? "positive" : quality === "watch" ? "warning" : "negative";

  // Today's hours
  const todayKey = new Date().toISOString().slice(0, 10);
  const todayHours = clientSummaries.reduce((s, c) => s + (c.byDay[todayKey] || 0), 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-heading font-bold text-2xl text-[#f0f0f0]">Dashboard</h1>
          <p className="mt-0.5 text-xs text-[#a0a0a0]">{monthLabel}</p>
        </div>
        <RefreshButton />
      </div>

      {/* KPI tiles */}
      <div className="grid grid-cols-4 gap-4">
        <MetricTile
          label="MRR"
          value={formatCurrency(totalMRR)}
          sub={`${activeClients.length} retainer clients`}
          colour="accent"
        />
        <MetricTile
          label="Hours This Month"
          value={formatHours(totalHours) + "h"}
          sub={runningTimers > 0 ? `${runningTimers} timer${runningTimers !== 1 ? "s" : ""} running` : undefined}
        />
        <MetricTile
          label="Blended Rate"
          value={blendedRate > 0 ? formatCurrency(blendedRate) + "/hr" : "—"}
          sub={quality === "healthy" ? "Healthy" : quality === "watch" ? "Watch" : "Underwater"}
          colour={rateColour}
        />
        <MetricTile
          label="Overdue Tasks"
          value={String(overdue.length)}
          sub={upcoming.length > 0 ? `${upcoming.length} due in 14d` : "All clear"}
          colour={overdue.length > 0 ? "negative" : "positive"}
        />
      </div>

      {/* Main content */}
      <div className="grid grid-cols-[1fr_320px] gap-6">
        {/* Needs Attention */}
        <div className="rounded-lg border border-[#222] bg-[#111] p-5">
          <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
            Needs Attention
          </h2>
          {attentionItems.length === 0 ? (
            <p className="text-xs text-[#a0a0a0]">Everything looks good.</p>
          ) : (
            <div className="divide-y divide-border">
              {attentionItems.map((item, i) => (
                <AttentionItem key={i} severity={item.severity} message={item.message} />
              ))}
            </div>
          )}
        </div>

        {/* Activity */}
        <div className="rounded-lg border border-[#222] bg-[#111] p-5">
          <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
            Activity
          </h2>
          <div className="space-y-3">
            {runningTimers > 0 && (
              <div className="flex items-center justify-between rounded-md bg-positive/10 px-3 py-2">
                <span className="text-xs text-positive">
                  {runningTimers} timer{runningTimers !== 1 ? "s" : ""} running
                </span>
                <span className="text-[10px] text-[#a0a0a0]">Live</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#a0a0a0]">Today&apos;s hours</span>
              <span className="text-xs font-medium text-[#f0f0f0]">{formatHours(todayHours)}h</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#a0a0a0]">Month to date</span>
              <span className="text-xs font-medium text-[#f0f0f0]">{formatHours(totalHours)}h</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#a0a0a0]">Active clients</span>
              <span className="text-xs font-medium text-[#f0f0f0]">{clientSummaries.length}</span>
            </div>
            <div className="mt-4 border-t border-[#222] pt-4">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
                Top Clients This Month
              </p>
              {clientSummaries.slice(0, 5).map((c) => (
                <div key={c.clientCode} className="flex items-center justify-between py-1">
                  <span className="text-xs text-[#f0f0f0]/80">{c.clientName}</span>
                  <span className="text-xs text-[#a0a0a0]">{formatHours(c.totalHours)}h</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
