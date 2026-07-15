"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import {
  filterVisitsByPeriod,
  type PeriodFilter,
} from "@/lib/manager-periods";
import type {
  InsightBreakdown,
  PersonPerformance,
  VisitInsight,
  VisitStats,
} from "@/lib/types";

const statusLabels: Record<string, string> = {
  accepted: "Accepted",
  rejected: "Rejected",
  "follow-up": "Follow-up",
  "no-decision-maker": "No decision maker",
};

const periods: { id: PeriodFilter; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "7 days" },
  { id: "month", label: "This month" },
  { id: "all", label: "All time" },
];

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="text-xl font-bold text-accent">{value}</p>
    </div>
  );
}

function BreakdownCard({
  title,
  items,
  formatLabel,
}: {
  title: string;
  items: InsightBreakdown[];
  formatLabel?: (label: string) => string;
}) {
  return (
    <Card title={title}>
      {items.length === 0 ? (
        <p className="text-sm text-muted">No data in this period.</p>
      ) : (
        <ul className="space-y-2 text-sm">
          {items.slice(0, 10).map((item) => (
            <li key={item.label} className="flex justify-between gap-2">
              <span className="truncate capitalize text-accent">
                {formatLabel ? formatLabel(item.label) : item.label}
              </span>
              <span className="font-semibold text-primary">{item.count}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function countBy(values: string[]): InsightBreakdown[] {
  const counts = new Map<string, number>();
  for (const value of values) {
    const key = value.trim() || "Unknown";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}

function buildStats(rows: { status: string }[]): VisitStats {
  const total = rows.length;
  const accepted = rows.filter((row) => row.status === "accepted").length;
  const rejected = rows.filter((row) => row.status === "rejected").length;
  const followUp = rows.filter((row) => row.status === "follow-up").length;
  return {
    total,
    accepted,
    rejected,
    followUp,
    acceptanceRate: total > 0 ? Math.round((accepted / total) * 100) : 0,
    pendingSync: 0,
  };
}

export function ManagerPersonDetailClient({
  personName,
  personPhone,
  personRole,
  uniqueCode,
  directorName,
  salesUnderDirector,
  visits,
  allTimeStats,
  todayCount,
}: {
  personName: string;
  personPhone: string;
  personRole: "director" | "sales";
  uniqueCode: string | null;
  directorName: string | null;
  salesUnderDirector: PersonPerformance[];
  visits: VisitInsight[];
  allTimeStats: VisitStats;
  todayCount: number;
}) {
  const [period, setPeriod] = useState<PeriodFilter>("month");

  const filtered = useMemo(
    () => filterVisitsByPeriod(visits, period),
    [visits, period],
  );

  const periodStats = useMemo(() => buildStats(filtered), [filtered]);
  const bySector = useMemo(
    () => countBy(filtered.map((v) => v.sector)),
    [filtered],
  );
  const byArea = useMemo(() => countBy(filtered.map((v) => v.area)), [filtered]);
  const byDay = useMemo(
    () => countBy(filtered.map((v) => v.visitedAt.slice(0, 10))),
    [filtered],
  );
  const byMonth = useMemo(
    () => countBy(filtered.map((v) => v.visitedAt.slice(0, 7))),
    [filtered],
  );

  return (
    <div className="space-y-4">
      <div>
        <Link href="/manager/team" className="text-sm font-semibold text-primary">
          ← Back to team
        </Link>
      </div>

      <header className="space-y-1">
        <p className="text-sm capitalize text-muted">
          {personRole}
          {directorName ? ` · under ${directorName}` : null}
        </p>
        <h1 className="text-2xl font-bold text-accent">{personName}</h1>
        <p className="text-sm text-muted">{personPhone}</p>
        {uniqueCode ? (
          <p className="font-mono text-xs text-primary">{uniqueCode}</p>
        ) : null}
      </header>

      <Card title="All-time snapshot">
        <div className="grid grid-cols-2 gap-3">
          <StatBox label="Today" value={todayCount} />
          <StatBox label="Total visits" value={allTimeStats.total} />
          <StatBox label="Accepted" value={allTimeStats.accepted} />
          <StatBox label="Acceptance" value={`${allTimeStats.acceptanceRate}%`} />
        </div>
      </Card>

      <div className="grid grid-cols-4 gap-1 rounded-2xl border border-border bg-card p-1">
        {periods.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPeriod(item.id)}
            className={`rounded-xl px-1 py-2 text-[11px] font-semibold transition-colors sm:text-xs ${
              period === item.id
                ? "bg-primary text-white"
                : "text-accent hover:bg-[var(--bayn-green-light)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <Card title={`Selected period (${periodStats.total} visits)`}>
        <div className="grid grid-cols-2 gap-3">
          <StatBox label="Accepted" value={periodStats.accepted} />
          <StatBox label="Follow-up" value={periodStats.followUp} />
          <StatBox label="Rejected" value={periodStats.rejected} />
          <StatBox label="Rate" value={`${periodStats.acceptanceRate}%`} />
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <BreakdownCard title="Places / areas" items={byArea} />
        <BreakdownCard title="Sectors" items={bySector} />
        <BreakdownCard
          title="By day"
          items={byDay}
          formatLabel={(label) =>
            new Date(`${label}T12:00:00`).toLocaleDateString()
          }
        />
        <BreakdownCard
          title="By month"
          items={byMonth}
          formatLabel={(label) => {
            const [year, month] = label.split("-");
            return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString(
              undefined,
              { month: "short", year: "numeric" },
            );
          }}
        />
      </div>

      {personRole === "director" ? (
        <Card title={`Sales under this director (${salesUnderDirector.length})`}>
          {salesUnderDirector.length === 0 ? (
            <p className="text-sm text-muted">No sales reps yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {salesUnderDirector.map((rep) => (
                <li key={rep.id}>
                  <Link
                    href={`/manager/team/${rep.id}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border px-3 py-2 hover:border-primary"
                  >
                    <div>
                      <p className="font-semibold">{rep.name}</p>
                      <p className="text-xs text-muted">
                        {rep.stats.total} visits · {rep.stats.acceptanceRate}%
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-primary">Open →</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      ) : null}

      <Card
        title={`Sales comments (${filtered.filter((v) => v.notes?.trim()).length})`}
      >
        {filtered.filter((v) => v.notes?.trim()).length === 0 ? (
          <p className="text-sm text-muted">
            No comments written by sales in this period.
          </p>
        ) : (
          <ul className="space-y-3">
            {filtered
              .filter((visit) => visit.notes?.trim())
              .map((visit) => (
                <li
                  key={`comment-${visit.id}`}
                  className="rounded-xl border border-border bg-[var(--bayn-green-light)] px-3 py-3 text-sm"
                >
                  <p className="font-semibold text-accent">{visit.businessName}</p>
                  <p className="mt-0.5 text-xs capitalize text-muted">
                    {visit.sector} · {visit.area} ·{" "}
                    {new Date(visit.visitedAt).toLocaleDateString()}
                    {personRole === "director" && visit.repName
                      ? ` · ${visit.repName}`
                      : ""}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-accent">
                    “{visit.notes?.trim()}”
                  </p>
                </li>
              ))}
          </ul>
        )}
      </Card>

      <Card title={`Visit history (${filtered.length})`}>
        {filtered.length === 0 ? (
          <p className="text-sm text-muted">No visits in this period.</p>
        ) : (
          <ul className="space-y-3">
            {filtered.map((visit) => (
              <li key={visit.id} className="rounded-xl border border-border px-3 py-3 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-accent">{visit.businessName}</p>
                    <p className="capitalize text-muted">
                      {visit.sector} · {visit.area}
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium">
                    {statusLabels[visit.status] ?? visit.status}
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted">
                  {new Date(visit.visitedAt).toLocaleString()}
                  {visit.contactName ? ` · ${visit.contactName}` : ""}
                  {visit.phone ? ` · ${visit.phone}` : ""}
                  {personRole === "director" && visit.repName
                    ? ` · Rep: ${visit.repName}`
                    : ""}
                </p>
                <div className="mt-2 rounded-lg border border-border bg-slate-50 px-2 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                    Sales comment
                  </p>
                  <p className="mt-1 text-sm text-accent">
                    {visit.notes?.trim()
                      ? visit.notes.trim()
                      : "No comment left for this visit."}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
