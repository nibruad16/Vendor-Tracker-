"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import type { InsightBreakdown, VisitInsight } from "@/lib/types";

const statusLabels: Record<string, string> = {
  accepted: "Accepted",
  rejected: "Rejected",
  "follow-up": "Follow-up",
  "no-decision-maker": "No decision maker",
};

function BreakdownList({
  title,
  items,
}: {
  title: string;
  items: InsightBreakdown[];
}) {
  return (
    <Card title={title}>
      {items.length === 0 ? (
        <p className="text-sm text-muted">No data yet.</p>
      ) : (
        <ul className="space-y-2 text-sm">
          {items.slice(0, 8).map((item) => (
            <li key={item.label} className="flex items-center justify-between gap-2">
              <span className="truncate capitalize text-accent">{item.label}</span>
              <span className="font-semibold text-primary">{item.count}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function ManagerInsightsClient({
  visits,
  bySector,
  byArea,
  byStatus,
  directors,
}: {
  visits: VisitInsight[];
  bySector: InsightBreakdown[];
  byArea: InsightBreakdown[];
  byStatus: InsightBreakdown[];
  directors: { id: string; name: string }[];
}) {
  const [sector, setSector] = useState("all");
  const [area, setArea] = useState("all");
  const [status, setStatus] = useState("all");
  const [directorId, setDirectorId] = useState("all");
  const [query, setQuery] = useState("");

  const sectors = useMemo(
    () => [...new Set(visits.map((v) => v.sector))].sort(),
    [visits],
  );
  const areas = useMemo(
    () => [...new Set(visits.map((v) => v.area))].sort(),
    [visits],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visits.filter((visit) => {
      if (sector !== "all" && visit.sector !== sector) return false;
      if (area !== "all" && visit.area !== area) return false;
      if (status !== "all" && visit.status !== status) return false;
      if (directorId !== "all" && visit.directorId !== directorId) return false;
      if (!q) return true;
      const haystack = [
        visit.businessName,
        visit.area,
        visit.sector,
        visit.notes ?? "",
        visit.contactName ?? "",
        visit.repName,
        visit.directorName ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [visits, sector, area, status, directorId, query]);

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <p className="text-sm text-muted">Manager · Field insights</p>
        <h1 className="text-2xl font-bold text-accent">Market data</h1>
        <p className="text-sm text-muted">
          Areas, sectors, notes, and outcomes from every sales visit — use this to
          adjust marketing strategy.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <BreakdownList title="By sector" items={bySector} />
        <BreakdownList title="By area" items={byArea} />
        <BreakdownList title="By status" items={byStatus} />
      </div>

      <Card title="Filters">
        <div className="grid gap-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search business, notes, area, rep..."
            className="rounded-xl border border-border bg-card px-3 py-3 text-sm outline-none ring-primary focus:ring-2"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="rounded-xl border border-border bg-card px-3 py-2 text-sm"
            >
              <option value="all">All sectors</option>
              {sectors.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="rounded-xl border border-border bg-card px-3 py-2 text-sm"
            >
              <option value="all">All areas</option>
              {areas.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-xl border border-border bg-card px-3 py-2 text-sm"
            >
              <option value="all">All statuses</option>
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <select
              value={directorId}
              onChange={(e) => setDirectorId(e.target.value)}
              className="rounded-xl border border-border bg-card px-3 py-2 text-sm"
            >
              <option value="all">All directors</option>
              {directors.map((director) => (
                <option key={director.id} value={director.id}>
                  {director.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      <Card
        title={`Sales comments (${filtered.filter((v) => v.notes?.trim()).length})`}
      >
        {filtered.filter((v) => v.notes?.trim()).length === 0 ? (
          <p className="text-sm text-muted">
            No sales comments match these filters.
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
                    {visit.sector} · {visit.area} · {visit.repName}
                    {visit.directorName ? ` · ${visit.directorName}` : ""}
                    {" · "}
                    {new Date(visit.visitedAt).toLocaleDateString()}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-accent">
                    “{visit.notes?.trim()}”
                  </p>
                </li>
              ))}
          </ul>
        )}
      </Card>

      <Card title={`Visits (${filtered.length})`}>
        {filtered.length === 0 ? (
          <p className="text-sm text-muted">No visits match these filters.</p>
        ) : (
          <ul className="space-y-3">
            {filtered.map((visit) => (
              <li key={visit.id} className="rounded-xl border border-border px-3 py-3 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-accent">{visit.businessName}</p>
                    <p className="capitalize text-muted">
                      {visit.sector} · {visit.area}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-xs font-medium">
                    {statusLabels[visit.status] ?? visit.status}
                  </span>
                </div>

                <div className="mt-2 space-y-1 text-xs text-muted">
                  <p>
                    Rep: <span className="font-medium text-accent">{visit.repName}</span>
                    {visit.directorName ? ` · Director: ${visit.directorName}` : null}
                  </p>
                  {visit.contactName ? <p>Contact: {visit.contactName}</p> : null}
                  {visit.phone ? <p>Phone: {visit.phone}</p> : null}
                  <p>{new Date(visit.visitedAt).toLocaleString()}</p>
                </div>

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

      <p className="text-center text-sm text-muted">
        <Link href="/manager/team" className="font-semibold text-primary">
          Open team performance
        </Link>
      </p>
    </div>
  );
}
