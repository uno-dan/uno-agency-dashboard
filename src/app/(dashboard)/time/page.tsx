import { getCurrentMonthRange } from "@/lib/utils/dates";
import { formatHours } from "@/lib/utils/formatting";
import { MEMBER_COLOURS, TEAM_MEMBERS } from "@/lib/utils/constants";
import { getTimeEntriesByMonth, aggregateByClient } from "@/lib/queries/time-entries";
import { MetricTile } from "@/components/metric-tile";
import { TrendChart } from "@/components/trend-chart";
import { TeamMemberPill } from "@/components/team-member-pill";
import { format } from "date-fns";

export default async function TimeTrackingPage() {
  const { start, end } = getCurrentMonthRange();
  const rawEntries = await getTimeEntriesByMonth(start, end);
  const clientSummaries = aggregateByClient(rawEntries as Array<Record<string, unknown>>);

  const totalHours = clientSummaries.reduce((s, c) => s + c.totalHours, 0);
  const activeClientCount = clientSummaries.length;
  const runningTimers = clientSummaries.reduce((s, c) => s + c.runningTimers, 0);

  // Build daily trend data
  const dailyMap = new Map<string, number>();
  for (const client of clientSummaries) {
    for (const [date, hours] of Object.entries(client.byDay)) {
      dailyMap.set(date, (dailyMap.get(date) || 0) + hours);
    }
  }
  const dailyData = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, value]) => ({ date, value }));

  // By team member
  const memberMap = new Map<string, { hours: number; clients: Set<string> }>();
  for (const client of clientSummaries) {
    for (const [member, hours] of Object.entries(client.byMember)) {
      const existing = memberMap.get(member) || { hours: 0, clients: new Set<string>() };
      existing.hours += hours;
      existing.clients.add(client.clientName);
      memberMap.set(member, existing);
    }
  }
  const memberSummaries = Array.from(memberMap.entries())
    .map(([name, d]) => ({ name, hours: d.hours, clientCount: d.clients.size }))
    .sort((a, b) => b.hours - a.hours);

  const monthLabel = format(new Date(start), "MMMM yyyy");

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-heading font-bold text-2xl text-[#f0f0f0]">Time Tracking</h1>
        <p className="mt-0.5 text-xs text-[#a0a0a0]">{monthLabel}</p>
      </div>

      {/* KPI tiles */}
      <div className="grid grid-cols-3 gap-4">
        <MetricTile
          label="Total Hours"
          value={formatHours(totalHours) + "h"}
          sub="This month"
        />
        <MetricTile
          label="Active Clients"
          value={String(activeClientCount)}
          sub="With logged time"
        />
        <MetricTile
          label="Running Timers"
          value={String(runningTimers)}
          colour={runningTimers > 0 ? "positive" : "default"}
          sub={runningTimers > 0 ? "Live now" : "None active"}
        />
      </div>

      {/* By Client */}
      <div>
        <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
          By Client
        </h2>
        <div className="space-y-3">
          {clientSummaries.length === 0 ? (
            <p className="text-xs text-[#a0a0a0]">No time logged this month.</p>
          ) : (
            clientSummaries.map((client) => {
              const pct = totalHours > 0 ? (client.totalHours / totalHours) * 100 : 0;
              return (
                <div
                  key={client.clientCode}
                  className="rounded-lg border border-[#222] bg-[#111] p-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#f0f0f0]">{client.clientName}</p>
                      <p className="mt-0.5 text-[10px] text-[#a0a0a0]">{client.clientCode}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-[#f0f0f0]">
                        {formatHours(client.totalHours)}h
                      </p>
                      <p className="text-[10px] text-[#a0a0a0]">{pct.toFixed(0)}% of total</p>
                    </div>
                  </div>
                  {/* Progress bar */}
                  <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-border">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                  {/* Member pills */}
                  {Object.keys(client.byMember).length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {Object.entries(client.byMember)
                        .sort(([, a], [, b]) => b - a)
                        .map(([member, hours]) => (
                          <TeamMemberPill key={member} name={member} hours={hours} />
                        ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* By Team Member */}
      <div>
        <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
          By Team Member
        </h2>
        <div className="grid grid-cols-3 gap-4">
          {memberSummaries.length === 0 ? (
            <p className="text-xs text-[#a0a0a0] col-span-3">No time logged this month.</p>
          ) : (
            memberSummaries.map((member) => {
              const colour = MEMBER_COLOURS[member.name] || "#6b7280";
              return (
                <div
                  key={member.name}
                  className="rounded-lg border border-[#222] bg-[#111] p-4"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span
                      className="h-2 w-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: colour }}
                    />
                    <p className="text-sm font-medium text-[#f0f0f0]">{member.name.split(" ")[0]}</p>
                  </div>
                  <p className="font-heading font-bold text-2xl text-[#f0f0f0]">
                    {formatHours(member.hours)}h
                  </p>
                  <p className="mt-1 text-[11px] text-[#a0a0a0]">
                    {member.clientCount} client{member.clientCount !== 1 ? "s" : ""}
                  </p>
                </div>
              );
            })
          )}
          {/* Pad with known team members who have no hours */}
          {TEAM_MEMBERS.filter(
            (tm) => !memberSummaries.find((m) => m.name === tm.name)
          ).map((tm) => {
            const colour = MEMBER_COLOURS[tm.name] || "#6b7280";
            return (
              <div
                key={tm.name}
                className="rounded-lg border border-[#222] bg-[#111] p-4 opacity-40"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className="h-2 w-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: colour }}
                  />
                  <p className="text-sm font-medium text-[#f0f0f0]">{tm.name.split(" ")[0]}</p>
                </div>
                <p className="font-heading font-bold text-2xl text-[#f0f0f0]">0h</p>
                <p className="mt-1 text-[11px] text-[#a0a0a0]">No time logged</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily Hours chart */}
      <div className="rounded-lg border border-[#222] bg-[#111] p-5">
        <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
          Daily Hours
        </h2>
        {dailyData.length === 0 ? (
          <p className="text-xs text-[#a0a0a0]">No data yet.</p>
        ) : (
          <TrendChart data={dailyData} colour="#f0b429" height={220} label="Hours" />
        )}
      </div>
    </div>
  );
}
