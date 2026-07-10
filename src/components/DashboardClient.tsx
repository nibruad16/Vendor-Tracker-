"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { countUnsyncedVisits } from "@/lib/offline-queue";
import type { Visit, VisitStats } from "@/lib/types";

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}

const statusLabels: Record<string, string> = {
  accepted: "Accepted",
  rejected: "Rejected",
  "follow-up": "Follow-up",
  "no-decision-maker": "No decision maker",
};

export function DashboardClient({
  userName,
  stats,
  todayCount,
  visits,
}: {
  userName: string;
  stats: VisitStats;
  todayCount: number;
  visits: Visit[];
}) {
  const [pendingSync, setPendingSync] = useState(0);

  useEffect(() => {
    const loadPending = async () => {
      const count = await countUnsyncedVisits();
      setPendingSync(count);
    };

    void loadPending();
    const interval = window.setInterval(() => void loadPending(), 10_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <p className="text-sm text-muted">Welcome back</p>
        <h1 className="text-2xl font-bold">{userName}</h1>
      </header>

      <Card title="Today">
        <div className="grid grid-cols-2 gap-3">
          <StatBox label="Visits today" value={todayCount} />
          <StatBox label="Pending sync" value={pendingSync} />
        </div>
      </Card>

      <Card title="Your performance">
        <div className="grid grid-cols-2 gap-3">
          <StatBox label="Total visits" value={stats.total} />
          <StatBox label="Accepted" value={stats.accepted} />
          <StatBox label="Follow-ups" value={stats.followUp} />
          <StatBox label="Acceptance rate" value={`${stats.acceptanceRate}%`} />
        </div>
      </Card>

      <Card title="Recent visits">
        {visits.length === 0 ? (
          <p className="text-sm text-muted">
            No visits yet. Log your first vendor visit from the form tab.
          </p>
        ) : (
          <ul className="space-y-3">
            {visits.map((visit) => (
              <li
                key={visit.id}
                className="rounded-xl border border-border px-3 py-3 text-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{visit.businessName}</p>
                    <p className="text-muted">
                      {visit.sector} · {visit.area}
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium">
                    {statusLabels[visit.status] ?? visit.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {new Date(visit.visitedAt).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
