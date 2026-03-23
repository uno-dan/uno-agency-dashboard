import Link from "next/link";
import { getClients } from "@/lib/queries/clients";
import { getTimeEntriesByMonth, aggregateByClient } from "@/lib/queries/time-entries";
import { getCurrentMonthRange } from "@/lib/utils/dates";
import { formatCurrency } from "@/lib/utils/formatting";
import { RateBadge } from "@/components/rate-badge";

export default async function ClientsPage() {
  const { start, end } = getCurrentMonthRange();
  const [clients, entries] = await Promise.all([
    getClients(),
    getTimeEntriesByMonth(start, end),
  ]);

  const hoursSummaries = aggregateByClient(entries);
  const hoursByCode = new Map(
    hoursSummaries.map((s) => [s.clientCode, s])
  );

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl text-text-primary">Clients</h1>
        <p className="mt-1 text-xs text-muted">All active clients — this month&apos;s rate health</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {clients.map((client) => {
          const summary = hoursByCode.get(client.code);
          const retainer = client.monthly_retainer_aud ?? 0;
          const hours = summary?.totalHours ?? 0;
          const effectiveRate =
            retainer > 0 && hours > 0 ? retainer / hours : null;
          const services: string[] = client.services_active ?? [];

          return (
            <Link
              key={client.code}
              href={`/clients/${client.code.toLowerCase()}`}
              className="group block rounded-lg border border-border bg-surface p-5 transition-colors hover:border-accent/40 hover:bg-surface/80"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-text-primary group-hover:text-accent transition-colors">
                    {client.name}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] tracking-wider text-muted">
                    {client.code}
                  </p>
                </div>
                {effectiveRate !== null && (
                  <RateBadge rate={effectiveRate} />
                )}
              </div>

              {/* Retainer */}
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-display text-2xl text-text-primary">
                  {retainer > 0 ? formatCurrency(retainer) : "—"}
                </span>
                {retainer > 0 && (
                  <span className="text-[11px] text-muted">/mo</span>
                )}
                {retainer === 0 && (
                  <span className="text-xs text-muted">Project-based</span>
                )}
              </div>

              {/* Hours this month */}
              {hours > 0 && (
                <p className="mt-1 text-[11px] text-muted">
                  {hours.toFixed(1)}h logged this month
                </p>
              )}

              {/* Services */}
              {services.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {services.map((svc) => (
                    <span
                      key={svc}
                      className="rounded-full bg-border px-2 py-0.5 text-[10px] font-medium text-muted"
                    >
                      {svc}
                    </span>
                  ))}
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
