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
        <h1 className="font-heading font-bold text-3xl text-[#f0f0f0]">Clients</h1>
        <p className="mt-1 text-xs text-[#a0a0a0]">All active clients — this month&apos;s rate health</p>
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
              className="group block rounded-lg border border-[#222] bg-[#111] p-5 transition-colors hover:border-accent/40 hover:bg-[#111]/80"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-[#f0f0f0] group-hover:text-accent transition-colors">
                    {client.name}
                  </p>
                  <p className="mt-0.5 text-[10px] tracking-wider text-[#a0a0a0]">
                    {client.code}
                  </p>
                </div>
                {effectiveRate !== null && (
                  <RateBadge rate={effectiveRate} />
                )}
              </div>

              {/* Retainer */}
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-heading font-bold text-2xl text-[#f0f0f0]">
                  {retainer > 0 ? formatCurrency(retainer) : "—"}
                </span>
                {retainer > 0 && (
                  <span className="text-[11px] text-[#a0a0a0]">/mo</span>
                )}
                {retainer === 0 && (
                  <span className="text-xs text-[#a0a0a0]">Project-based</span>
                )}
              </div>

              {/* Hours this month */}
              {hours > 0 && (
                <p className="mt-1 text-[11px] text-[#a0a0a0]">
                  {hours.toFixed(1)}h logged this month
                </p>
              )}

              {/* Services */}
              {services.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {services.map((svc) => (
                    <span
                      key={svc}
                      className="rounded-full bg-border px-2 py-0.5 text-[10px] font-medium text-[#a0a0a0]"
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
