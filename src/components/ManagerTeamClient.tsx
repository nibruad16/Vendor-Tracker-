"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import type { PersonPerformance } from "@/lib/types";

type TeamTab = "directors" | "sales";

function StatPill({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg bg-slate-50 px-2 py-1.5 text-center">
      <p className="text-[10px] uppercase tracking-wide text-muted">{label}</p>
      <p className="text-sm font-bold text-accent">{value}</p>
    </div>
  );
}

function PersonRow({
  person,
  subtitle,
}: {
  person: PersonPerformance;
  subtitle?: string;
}) {
  return (
    <Link
      href={`/manager/team/${person.id}`}
      className="block rounded-xl border border-border px-3 py-3 text-sm transition-colors hover:border-primary hover:bg-[var(--bayn-green-light)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold text-accent">{person.name}</p>
          <p className="text-muted">{person.phone}</p>
          {subtitle ? <p className="mt-0.5 text-xs text-muted">{subtitle}</p> : null}
          {person.uniqueCode ? (
            <p className="mt-1 font-mono text-xs text-primary">{person.uniqueCode}</p>
          ) : null}
        </div>
        <div className="shrink-0 text-right">
          <span className="rounded-full bg-[var(--bayn-green-light)] px-2 py-1 text-xs font-semibold text-primary">
            {person.stats.acceptanceRate}%
          </span>
          <p className="mt-2 text-xs font-medium text-primary">View details →</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2">
        <StatPill label="Today" value={person.todayCount} />
        <StatPill label="Total" value={person.stats.total} />
        <StatPill label="Accepted" value={person.stats.accepted} />
        <StatPill label="Follow-up" value={person.stats.followUp} />
      </div>
      {typeof person.salesCount === "number" ? (
        <p className="mt-2 text-xs text-muted">{person.salesCount} sales reps</p>
      ) : null}
    </Link>
  );
}

export function ManagerTeamClient({
  directors,
  sales,
}: {
  directors: PersonPerformance[];
  sales: PersonPerformance[];
}) {
  const [tab, setTab] = useState<TeamTab>("directors");
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const source = tab === "directors" ? directors : sales;
    const q = query.trim().toLowerCase();
    if (!q) return source;
    return source.filter((person) => {
      const haystack = [person.name, person.phone, person.directorName ?? "", person.uniqueCode ?? ""]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [tab, directors, sales, query]);

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <p className="text-sm text-muted">Manager · Team</p>
        <h1 className="text-2xl font-bold text-accent">People</h1>
        <p className="text-sm text-muted">
          Choose Directors or Sales, then open someone to see full history by day
          and month.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-border bg-card p-1">
        <button
          type="button"
          onClick={() => setTab("directors")}
          className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
            tab === "directors"
              ? "bg-primary text-white"
              : "text-accent hover:bg-[var(--bayn-green-light)]"
          }`}
        >
          Directors ({directors.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("sales")}
          className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
            tab === "sales"
              ? "bg-primary text-white"
              : "text-accent hover:bg-[var(--bayn-green-light)]"
          }`}
        >
          Sales ({sales.length})
        </button>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={
          tab === "directors" ? "Search directors..." : "Search sales reps..."
        }
        className="w-full rounded-xl border border-border bg-card px-3 py-3 text-sm outline-none ring-primary focus:ring-2"
      />

      <Card
        title={
          tab === "directors"
            ? `Directors (${list.length})`
            : `Sales reps (${list.length})`
        }
      >
        {list.length === 0 ? (
          <p className="text-sm text-muted">
            {tab === "directors"
              ? "No directors yet. Share your manager code so they can register."
              : "No sales reps under your directors yet."}
          </p>
        ) : (
          <ul className="space-y-3">
            {list.map((person) => (
              <li key={person.id}>
                <PersonRow
                  person={person}
                  subtitle={
                    tab === "sales" ? `Director: ${person.directorName}` : undefined
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <p className="text-center text-sm text-muted">
        <Link href="/manager/insights" className="font-semibold text-primary">
          Open market insights
        </Link>
      </p>
    </div>
  );
}
