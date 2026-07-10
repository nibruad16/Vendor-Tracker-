"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { getPendingVisits } from "@/lib/offline-queue";
import type { PendingVisit, Visit } from "@/lib/types";

const statusLabels: Record<string, string> = {
  accepted: "Accepted",
  rejected: "Rejected",
  "follow-up": "Follow-up",
  "no-decision-maker": "No decision maker",
};

type VisitListItem =
  | (Visit & { pending?: false })
  | (PendingVisit & { pending: true });

function mergeVisits(synced: Visit[], pending: PendingVisit[]): VisitListItem[] {
  const syncedIds = new Set(synced.map((visit) => visit.id));
  const pendingOnly = pending
    .filter((visit) => !visit.synced && !syncedIds.has(visit.id))
    .map((visit) => ({ ...visit, pending: true as const }));

  const merged: VisitListItem[] = [
    ...pendingOnly,
    ...synced.map((visit) => ({ ...visit, pending: false as const })),
  ];

  return merged.sort(
    (a, b) =>
      new Date(b.visitedAt).getTime() - new Date(a.visitedAt).getTime(),
  );
}

export function VisitList({
  visits,
  title = "Your visits",
  emptyMessage = "No visits logged yet. Use the form above to add your first visit.",
}: {
  visits: Visit[];
  title?: string;
  emptyMessage?: string;
}) {
  const [items, setItems] = useState<VisitListItem[]>(
    visits.map((visit) => ({ ...visit, pending: false })),
  );

  useEffect(() => {
    const load = async () => {
      const pending = await getPendingVisits();
      setItems(mergeVisits(visits, pending));
    };

    void load();
    const interval = window.setInterval(() => void load(), 10_000);
    return () => window.clearInterval(interval);
  }, [visits]);

  return (
    <Card title={title}>
      {items.length === 0 ? (
        <p className="text-sm text-muted">{emptyMessage}</p>
      ) : (
        <ul className="space-y-3">
          {items.map((visit) => (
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
                  {visit.contactName ? (
                    <p className="mt-1 text-muted">{visit.contactName}</p>
                  ) : null}
                  {visit.phone ? (
                    <p className="text-muted">{visit.phone}</p>
                  ) : null}
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium">
                    {statusLabels[visit.status] ?? visit.status}
                  </span>
                  {visit.pending ? (
                    <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">
                      Pending sync
                    </span>
                  ) : null}
                </div>
              </div>
              <p className="mt-1 text-xs text-muted">
                {new Date(visit.visitedAt).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
