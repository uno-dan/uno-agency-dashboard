"use client";

import { useState, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { MetricTile } from "@/components/metric-tile";
import { TrendChart } from "@/components/trend-chart";
import { RateBadge } from "@/components/rate-badge";
import { TeamMemberPill } from "@/components/team-member-pill";
import { DataTable } from "@/components/data-table";
import { Input } from "@/components/ui/input";
import { formatCurrency, formatHours } from "@/lib/utils/formatting";
import type { ClientHoursSummary } from "@/lib/queries/time-entries";

// ----------------------------------------------------------------
// Types
// ----------------------------------------------------------------

interface Project {
  id: string;
  name: string;
  budget_aud: number | null;
  hours_logged: number | null;
  status: string | null;
}

interface Client {
  id: string;
  name: string;
  code: string;
  website_url: string | null;
  monthly_retainer_aud: number | null;
  billing_notes: string | null;
  gsc_property: string | null;
  ga4_property_id: string | null;
  whatconverts_account_id: string | null;
  google_ads_customer_id: string | null;
  projects?: Project[] | null;
}

interface SearchPerformanceData {
  daily: Array<{ date: string; clicks: number; impressions: number }>;
  topQueries: Array<Record<string, unknown>>;
  topPages: Array<Record<string, unknown>>;
}

interface AnalyticsData {
  byChannel: Array<{ channel: string; sessions: number; users: number; newUsers: number; conversions: number }>;
  daily: Array<{ date: string; value: number }>;
}

interface LeadsData {
  total: number;
  quotable: number;
  byType: Array<{ type: string; count: number }>;
  bySource: Array<{ source: string; count: number }>;
  daily: Array<{ date: string; value: number }>;
}

interface AdsData {
  campaigns: Array<{
    campaign_name: string;
    impressions: number;
    clicks: number;
    cost: number;
    conversions: number;
    ctr: number;
    cpa: number | null;
  }>;
  daily: Array<{ date: string; value: number }>;
  totals: { impressions: number; clicks: number; cost: number; conversions: number };
}

interface ClientTabsProps {
  client: Client;
  hoursSummary: ClientHoursSummary | null;
  searchPerformance?: SearchPerformanceData | null;
  analytics?: AnalyticsData | null;
  leads?: LeadsData | null;
  ads?: AdsData | null;
}

// ----------------------------------------------------------------
// Inline editable field
// ----------------------------------------------------------------

function InlineEdit({
  value,
  onSave,
  type = "text",
  prefix,
}: {
  value: string;
  onSave: (next: string) => Promise<void>;
  type?: "text" | "number";
  prefix?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const commit = async () => {
    if (draft === value) {
      setEditing(false);
      return;
    }
    setSaving(true);
    await onSave(draft);
    setSaving(false);
    setEditing(false);
  };

  if (editing) {
    return (
      <span className="inline-flex items-center gap-1">
        {prefix && <span className="text-xs text-[#a0a0a0]">{prefix}</span>}
        <Input
          ref={inputRef}
          type={type}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") setEditing(false);
          }}
          className="h-7 w-32 text-xs"
          autoFocus
          disabled={saving}
        />
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        setDraft(value);
        setEditing(true);
      }}
      className="group inline-flex items-center gap-1.5 rounded px-1 -ml-1 hover:bg-border/60 transition-colors"
    >
      <span>{prefix}{value}</span>
      <svg
        className="h-3 w-3 text-[#a0a0a0] opacity-0 group-hover:opacity-100 transition-opacity"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 13l6.586-6.586a2 2 0 112.828 2.828L11.828 15.828a4 4 0 01-1.414.94l-3.535.707.707-3.535a4 4 0 01.94-1.414z" />
      </svg>
    </button>
  );
}

// ----------------------------------------------------------------
// Main component
// ----------------------------------------------------------------

export function ClientTabs({
  client,
  hoursSummary,
  searchPerformance,
  analytics,
  leads,
  ads,
}: ClientTabsProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  const retainer = client.monthly_retainer_aud ?? 0;
  const hours = hoursSummary?.totalHours ?? 0;
  const effectiveRate = retainer > 0 && hours > 0 ? retainer / hours : null;

  const patchClient = async (updates: Record<string, unknown>) => {
    await fetch(`/api/clients/${client.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    startTransition(() => router.refresh());
  };

  // Build tab list dynamically
  const tabs = [
    { value: "overview", label: "Overview" },
    ...(searchPerformance ? [{ value: "seo", label: "SEO" }] : []),
    ...(analytics ? [{ value: "traffic", label: "Traffic" }] : []),
    ...(leads ? [{ value: "leads", label: "Leads" }] : []),
    ...(ads ? [{ value: "ads", label: "Ads" }] : []),
  ];

  // Daily hours trend data
  const hoursTrend = hoursSummary
    ? Object.entries(hoursSummary.byDay)
        .map(([date, value]) => ({ date, value }))
        .sort((a, b) => a.date.localeCompare(b.date))
    : [];

  // SEO combined daily (clicks only for chart)
  const seoDaily = (searchPerformance?.daily ?? []).map((d) => ({
    date: d.date,
    value: d.clicks,
  }));

  const totalClicks = (searchPerformance?.daily ?? []).reduce(
    (s, d) => s + d.clicks, 0
  );
  const totalImpressions = (searchPerformance?.daily ?? []).reduce(
    (s, d) => s + d.impressions, 0
  );
  const avgCtr =
    totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;

  return (
    <Tabs defaultValue="overview">
      <TabsList variant="line" className="mb-6 w-full justify-start gap-0 border-b border-[#222] rounded-none pb-0 h-auto">
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="rounded-none border-b-2 border-transparent px-4 pb-2 text-sm font-medium text-[#a0a0a0] transition-colors hover:text-[#f0f0f0] data-[state=active]:border-accent data-[state=active]:text-[#f0f0f0]"
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      {/* ── OVERVIEW ── */}
      <TabsContent value="overview" className="space-y-8">

        {/* Financials */}
        <section>
          <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
            Financials
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {/* Retainer (inline edit) */}
            <div className="rounded-lg border border-[#222] bg-[#111] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
                Monthly Retainer
              </p>
              <div className="mt-2 font-heading font-bold text-2xl text-[#f0f0f0]">
                <InlineEdit
                  value={String(retainer)}
                  type="number"
                  prefix="$"
                  onSave={async (val) => {
                    await patchClient({ monthly_retainer_aud: Number(val) });
                  }}
                />
              </div>
              {retainer === 0 && (
                <p className="mt-1 text-[11px] text-[#a0a0a0]">Project-based</p>
              )}
            </div>

            {/* Hours */}
            <MetricTile
              label="Hours This Month"
              value={formatHours(hours) + "h"}
              sub={hoursSummary?.runningTimers ? `${hoursSummary.runningTimers} timer running` : undefined}
            />

            {/* Effective rate */}
            <div className="rounded-lg border border-[#222] bg-[#111] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
                Effective Rate
              </p>
              <div className="mt-2">
                {effectiveRate !== null ? (
                  <RateBadge rate={effectiveRate} />
                ) : (
                  <span className="font-heading font-bold text-2xl text-[#a0a0a0]">—</span>
                )}
              </div>
              {effectiveRate !== null && (
                <p className="mt-1 text-[11px] text-[#a0a0a0]">
                  {formatCurrency(retainer)} ÷ {formatHours(hours)}h
                </p>
              )}
            </div>

            {/* Billing notes (inline edit) */}
            <div className="rounded-lg border border-[#222] bg-[#111] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
                Billing Notes
              </p>
              <div className="mt-2 text-sm text-[#f0f0f0]">
                <InlineEdit
                  value={client.billing_notes ?? ""}
                  onSave={async (val) => {
                    await patchClient({ billing_notes: val });
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Projects */}
        {client.projects && client.projects.length > 0 && (
          <section>
            <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
              Projects
            </h2>
            <div className="rounded-lg border border-[#222] bg-[#111] overflow-hidden">
              <DataTable
                columns={[
                  { key: "name", label: "Project" },
                  {
                    key: "budget_aud",
                    label: "Budget",
                    render: (row) =>
                      row.budget_aud ? formatCurrency(row.budget_aud as number) : "—",
                    className: "text-right",
                  },
                  {
                    key: "hours_logged",
                    label: "Hours",
                    render: (row) =>
                      row.hours_logged ? formatHours(row.hours_logged as number) + "h" : "—",
                    className: "text-right",
                  },
                  {
                    key: "budget_aud",
                    label: "Pacing",
                    render: (row) => {
                      const budget = row.budget_aud as number | null;
                      const hrs = row.hours_logged as number | null;
                      if (!budget || !hrs || budget === 0) return "—";
                      // Rough pacing: assume $150/hr
                      const spent = hrs * 150;
                      const pct = Math.round((spent / budget) * 100);
                      const colour =
                        pct >= 90 ? "#ef4444" : pct >= 70 ? "#f59e0b" : "#34d399";
                      return (
                        <span style={{ color: colour }} className="text-xs font-medium">
                          {pct}%
                        </span>
                      );
                    },
                    className: "text-right",
                  },
                  {
                    key: "status",
                    label: "Status",
                    render: (row) => (
                      <span className="rounded-full bg-border px-2 py-0.5 text-[10px] font-medium text-[#a0a0a0] capitalize">
                        {String(row.status ?? "active")}
                      </span>
                    ),
                  },
                ]}
                data={(client.projects as unknown as Array<Record<string, unknown>>)}
              />
            </div>
          </section>
        )}

        {/* Hours by team member */}
        {hoursSummary && Object.keys(hoursSummary.byMember).length > 0 && (
          <section>
            <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
              Hours by Team Member
            </h2>
            <div className="flex flex-wrap gap-2">
              {Object.entries(hoursSummary.byMember)
                .sort(([, a], [, b]) => b - a)
                .map(([member, hrs]) => (
                  <TeamMemberPill key={member} name={member} hours={hrs} />
                ))}
            </div>
          </section>
        )}

        {/* Daily hours trend */}
        {hoursTrend.length > 0 && (
          <section>
            <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
              Daily Hours — This Month
            </h2>
            <div className="rounded-lg border border-[#222] bg-[#111] p-4">
              <TrendChart data={hoursTrend} colour="#ff5c1a" label="Hours" />
            </div>
          </section>
        )}
      </TabsContent>

      {/* ── SEO ── */}
      {searchPerformance && (
        <TabsContent value="seo" className="space-y-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <MetricTile label="Clicks" value={totalClicks.toLocaleString()} />
            <MetricTile label="Impressions" value={totalImpressions.toLocaleString()} />
            <MetricTile
              label="Avg CTR"
              value={avgCtr.toFixed(1) + "%"}
              colour={avgCtr >= 3 ? "positive" : avgCtr >= 1 ? "warning" : "negative"}
            />
          </div>

          {seoDaily.length > 0 && (
            <section>
              <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
                Clicks — Daily Trend
              </h2>
              <div className="rounded-lg border border-[#222] bg-[#111] p-4">
                <TrendChart data={seoDaily} colour="#34d399" label="Clicks" />
              </div>
            </section>
          )}

          {searchPerformance.topQueries.length > 0 && (
            <section>
              <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
                Top Queries
              </h2>
              <div className="rounded-lg border border-[#222] bg-[#111] overflow-hidden">
                <DataTable
                  columns={[
                    { key: "query", label: "Query" },
                    { key: "clicks", label: "Clicks", className: "text-right" },
                    { key: "impressions", label: "Impr.", className: "text-right" },
                    {
                      key: "ctr",
                      label: "CTR",
                      render: (row) =>
                        row.ctr != null
                          ? (Number(row.ctr) * 100).toFixed(1) + "%"
                          : "—",
                      className: "text-right",
                    },
                    {
                      key: "position",
                      label: "Pos.",
                      render: (row) =>
                        row.position != null
                          ? Number(row.position).toFixed(1)
                          : "—",
                      className: "text-right",
                    },
                  ]}
                  data={searchPerformance.topQueries}
                />
              </div>
            </section>
          )}

          {searchPerformance.topPages.length > 0 && (
            <section>
              <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
                Top Pages
              </h2>
              <div className="rounded-lg border border-[#222] bg-[#111] overflow-hidden">
                <DataTable
                  columns={[
                    {
                      key: "page",
                      label: "Page",
                      render: (row) => (
                        <span className="max-w-xs truncate block text-xs font-mono text-[#a0a0a0]">
                          {String(row.page ?? "")}
                        </span>
                      ),
                    },
                    { key: "clicks", label: "Clicks", className: "text-right" },
                    { key: "impressions", label: "Impr.", className: "text-right" },
                  ]}
                  data={searchPerformance.topPages}
                />
              </div>
            </section>
          )}
        </TabsContent>
      )}

      {/* ── TRAFFIC ── */}
      {analytics && (
        <TabsContent value="traffic" className="space-y-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <MetricTile
              label="Total Sessions"
              value={analytics.byChannel
                .reduce((s, c) => s + c.sessions, 0)
                .toLocaleString()}
            />
            <MetricTile
              label="Total Users"
              value={analytics.byChannel
                .reduce((s, c) => s + c.users, 0)
                .toLocaleString()}
            />
            <MetricTile
              label="Conversions"
              value={analytics.byChannel
                .reduce((s, c) => s + c.conversions, 0)
                .toLocaleString()}
              colour="positive"
            />
          </div>

          {analytics.daily.length > 0 && (
            <section>
              <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
                Sessions — Daily Trend
              </h2>
              <div className="rounded-lg border border-[#222] bg-[#111] p-4">
                <TrendChart data={analytics.daily} colour="#93c5fd" label="Sessions" />
              </div>
            </section>
          )}

          {analytics.byChannel.length > 0 && (
            <section>
              <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
                Channel Breakdown
              </h2>
              <div className="rounded-lg border border-[#222] bg-[#111] overflow-hidden">
                <DataTable
                  columns={[
                    { key: "channel", label: "Channel" },
                    { key: "sessions", label: "Sessions", className: "text-right" },
                    { key: "users", label: "Users", className: "text-right" },
                    {
                      key: "newUsers",
                      label: "New Users",
                      className: "text-right",
                    },
                    {
                      key: "conversions",
                      label: "Conversions",
                      className: "text-right",
                    },
                  ]}
                  data={analytics.byChannel as unknown as Array<Record<string, unknown>>}
                />
              </div>
            </section>
          )}
        </TabsContent>
      )}

      {/* ── LEADS ── */}
      {leads && (
        <TabsContent value="leads" className="space-y-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <MetricTile
              label="Total Leads"
              value={String(leads.total)}
              colour="positive"
            />
            <MetricTile
              label="Quotable Leads"
              value={String(leads.quotable)}
            />
            <MetricTile
              label="Lead Types"
              value={String(leads.byType.length)}
              sub="distinct types"
            />
          </div>

          {leads.daily.length > 0 && (
            <section>
              <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
                Leads — Daily Trend
              </h2>
              <div className="rounded-lg border border-[#222] bg-[#111] p-4">
                <TrendChart data={leads.daily} colour="#f9a8d4" label="Leads" />
              </div>
            </section>
          )}

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {leads.byType.length > 0 && (
              <section>
                <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
                  By Type
                </h2>
                <div className="rounded-lg border border-[#222] bg-[#111] overflow-hidden">
                  <DataTable
                    columns={[
                      { key: "type", label: "Type" },
                      { key: "count", label: "Count", className: "text-right" },
                    ]}
                    data={leads.byType as unknown as Array<Record<string, unknown>>}
                  />
                </div>
              </section>
            )}

            {leads.bySource.length > 0 && (
              <section>
                <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
                  By Source
                </h2>
                <div className="rounded-lg border border-[#222] bg-[#111] overflow-hidden">
                  <DataTable
                    columns={[
                      { key: "source", label: "Source" },
                      { key: "count", label: "Count", className: "text-right" },
                    ]}
                    data={leads.bySource as unknown as Array<Record<string, unknown>>}
                  />
                </div>
              </section>
            )}
          </div>
        </TabsContent>
      )}

      {/* ── ADS ── */}
      {ads && (
        <TabsContent value="ads" className="space-y-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <MetricTile
              label="Spend"
              value={formatCurrency(ads.totals.cost)}
              colour="warning"
            />
            <MetricTile
              label="Clicks"
              value={ads.totals.clicks.toLocaleString()}
            />
            <MetricTile
              label="Impressions"
              value={ads.totals.impressions.toLocaleString()}
            />
            <MetricTile
              label="Conversions"
              value={String(ads.totals.conversions)}
              colour="positive"
            />
          </div>

          {ads.daily.length > 0 && (
            <section>
              <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
                Daily Spend
              </h2>
              <div className="rounded-lg border border-[#222] bg-[#111] p-4">
                <TrendChart data={ads.daily} colour="#f59e0b" label="Spend ($)" />
              </div>
            </section>
          )}

          {ads.campaigns.length > 0 && (
            <section>
              <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
                Campaigns
              </h2>
              <div className="rounded-lg border border-[#222] bg-[#111] overflow-hidden">
                <DataTable
                  columns={[
                    { key: "campaign_name", label: "Campaign" },
                    {
                      key: "cost",
                      label: "Spend",
                      render: (row) => formatCurrency(row.cost as number),
                      className: "text-right",
                    },
                    { key: "clicks", label: "Clicks", className: "text-right" },
                    { key: "impressions", label: "Impr.", className: "text-right" },
                    {
                      key: "ctr",
                      label: "CTR",
                      render: (row) => (row.ctr as number).toFixed(2) + "%",
                      className: "text-right",
                    },
                    { key: "conversions", label: "Conv.", className: "text-right" },
                    {
                      key: "cpa",
                      label: "CPA",
                      render: (row) =>
                        row.cpa != null ? formatCurrency(row.cpa as number) : "—",
                      className: "text-right",
                    },
                  ]}
                  data={ads.campaigns as unknown as Array<Record<string, unknown>>}
                />
              </div>
            </section>
          )}
        </TabsContent>
      )}
    </Tabs>
  );
}
