import { getCurrentMonthRange } from "@/lib/utils/dates";
import { formatCurrency, formatHours, rateQuality } from "@/lib/utils/formatting";
import { getTimeEntriesByMonth, aggregateByClient } from "@/lib/queries/time-entries";
import { getClients } from "@/lib/queries/clients";
import { MetricTile } from "@/components/metric-tile";
import { RateBadge } from "@/components/rate-badge";
import { format } from "date-fns";

export default async function ProfitabilityPage() {
  const { start, end } = getCurrentMonthRange();

  const [rawEntries, clients] = await Promise.all([
    getTimeEntriesByMonth(start, end),
    getClients(),
  ]);

  const clientSummaries = aggregateByClient(rawEntries as Array<Record<string, unknown>>);

  const totalHours = clientSummaries.reduce((s, c) => s + c.totalHours, 0);
  const activeRetainerClients = (clients || []).filter(
    (c) => c.monthly_retainer_aud && c.monthly_retainer_aud > 0
  );
  const totalRevenue = activeRetainerClients.reduce(
    (s, c) => s + (c.monthly_retainer_aud || 0),
    0
  );
  const blendedRate = totalHours > 0 ? totalRevenue / totalHours : 0;

  const monthLabel = format(new Date(start), "MMMM yyyy");

  // Clients with projects — pull from supabase data via getClientByCode would be needed;
  // for now we work with what we have from the clients select (no projects join here).
  // We show all clients with retainers and their hour summaries.
  const clientRows = activeRetainerClients.map((client) => {
    const summary = clientSummaries.find((s) => s.clientCode === client.code);
    return {
      id: client.id,
      name: client.name,
      code: client.code,
      retainer: client.monthly_retainer_aud || 0,
      hours: summary?.totalHours || 0,
      effectiveRate: summary && summary.totalHours > 0
        ? (client.monthly_retainer_aud || 0) / summary.totalHours
        : null,
      pctOfTotal: totalHours > 0 && summary
        ? (summary.totalHours / totalHours) * 100
        : 0,
    };
  }).sort((a, b) => b.hours - a.hours);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-heading font-bold text-2xl text-[#f0f0f0]">Profitability</h1>
        <p className="mt-0.5 text-xs text-[#a0a0a0]">{monthLabel}</p>
      </div>

      {/* KPI tiles */}
      <div className="grid grid-cols-4 gap-4">
        <MetricTile
          label="Total Revenue"
          value={formatCurrency(totalRevenue)}
          sub="Retainer MRR"
          colour="accent"
        />
        <MetricTile
          label="Total Hours"
          value={formatHours(totalHours) + "h"}
          sub="This month"
        />
        <MetricTile
          label="Blended Rate"
          value={blendedRate > 0 ? formatCurrency(blendedRate) + "/hr" : "—"}
          sub={
            blendedRate === 0
              ? "No hours logged"
              : rateQuality(blendedRate) === "healthy"
              ? "Healthy"
              : rateQuality(blendedRate) === "watch"
              ? "Watch"
              : "Underwater"
          }
          colour={
            blendedRate === 0
              ? "default"
              : rateQuality(blendedRate) === "healthy"
              ? "positive"
              : rateQuality(blendedRate) === "watch"
              ? "warning"
              : "negative"
          }
        />
        <MetricTile
          label="Active Clients"
          value={String(activeRetainerClients.length)}
          sub="On retainer"
        />
      </div>

      {/* Client Profitability */}
      <div>
        <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
          Client Profitability
        </h2>
        <div className="space-y-3">
          {clientRows.length === 0 ? (
            <p className="text-xs text-[#a0a0a0]">No retainer clients found.</p>
          ) : (
            clientRows.map((client) => (
              <div
                key={client.code}
                className="rounded-lg border border-[#222] bg-[#111] p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  {/* Left: name + code */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-[#f0f0f0]">{client.name}</p>
                      <span className="text-[10px] text-[#a0a0a0]">{client.code}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#a0a0a0]">
                      Retainer: {formatCurrency(client.retainer)}/mo
                    </p>
                  </div>

                  {/* Right: metrics */}
                  <div className="flex items-center gap-6 flex-shrink-0">
                    <div className="text-right">
                      <p className="text-sm font-medium text-[#f0f0f0]">
                        {formatHours(client.hours)}h
                      </p>
                      <p className="text-[10px] text-[#a0a0a0]">
                        {client.pctOfTotal.toFixed(0)}% of total
                      </p>
                    </div>
                    <div>
                      {client.effectiveRate !== null ? (
                        <RateBadge rate={client.effectiveRate} />
                      ) : (
                        <span className="text-[10px] text-[#a0a0a0]">No hours</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Hours bar */}
                <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-accent transition-all"
                    style={{ width: `${Math.min(client.pctOfTotal, 100)}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Non-retainer clients with logged hours */}
      {clientSummaries.filter(
        (s) => !activeRetainerClients.find((c) => c.code === s.clientCode)
      ).length > 0 && (
        <div>
          <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
            Project / Non-Retainer Time
          </h2>
          <div className="space-y-3">
            {clientSummaries
              .filter((s) => !activeRetainerClients.find((c) => c.code === s.clientCode))
              .map((client) => (
                <div
                  key={client.clientCode}
                  className="rounded-lg border border-[#222] bg-[#111] p-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#f0f0f0]">{client.clientName}</p>
                      <p className="mt-0.5 text-[10px] text-[#a0a0a0]">{client.clientCode} · No retainer</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-[#f0f0f0]">
                        {formatHours(client.totalHours)}h
                      </p>
                      <p className="text-[10px] text-[#a0a0a0]">
                        {totalHours > 0
                          ? ((client.totalHours / totalHours) * 100).toFixed(0)
                          : "0"}% of total
                      </p>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
