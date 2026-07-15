"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  callStatusLabels,
  fieldStatusLabels,
  phoneDialLink,
  whatsAppLink,
} from "@/lib/call-center";
import type { CallCenterStats, CallStatus, VisitWithRep } from "@/lib/types";
import { Button } from "@/components/ui/Button";

type Filter = "pending" | "callback" | "all" | "completed";

const filters: { id: Filter; label: string }[] = [
  { id: "pending", label: "Pending" },
  { id: "callback", label: "Callback" },
  { id: "completed", label: "Done" },
  { id: "all", label: "All" },
];

const quickStatuses: CallStatus[] = [
  "contacted",
  "no_answer",
  "callback",
  "completed",
  "not_interested",
];

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold text-accent">{value}</p>
    </div>
  );
}

export function CallCenterDashboardClient({ userName }: { userName: string }) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("pending");
  const [visits, setVisits] = useState<VisitWithRep[]>([]);
  const [stats, setStats] = useState<CallCenterStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadVisits = useCallback(async () => {
    setLoading(true);
    setError(null);

    const response = await fetch(`/api/call-center/visits?filter=${filter}`);
    const data = await response.json();

    if (!response.ok) {
      setError(typeof data.error === "string" ? data.error : "Failed to load queue");
      setLoading(false);
      return;
    }

    setVisits(data.visits ?? []);
    setStats(data.stats ?? null);
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    void loadVisits();
    const interval = window.setInterval(() => void loadVisits(), 30_000);
    return () => window.clearInterval(interval);
  }, [loadVisits]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function updateStatus(visitId: string, callStatus: CallStatus) {
    setSavingId(visitId);
    setError(null);

    const response = await fetch(`/api/call-center/visits/${visitId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        callStatus,
        callNotes: activeId === visitId ? notes : "",
      }),
    });

    const data = await response.json();
    setSavingId(null);

    if (!response.ok) {
      setError(typeof data.error === "string" ? data.error : "Update failed");
      return;
    }

    setActiveId(null);
    setNotes("");
    void loadVisits();
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            BAYN Call Center
          </p>
          <h1 className="text-2xl font-bold text-accent">Lead queue</h1>
          <p className="text-sm text-muted">Logged in as {userName}</p>
        </div>
        <Button variant="secondary" onClick={handleLogout}>
          Log out
        </Button>
      </header>

      {stats ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <StatCard label="Pending" value={stats.pending} />
          <StatCard label="Callback" value={stats.callback} />
          <StatCard label="Called today" value={stats.contactedToday} />
          <StatCard label="Completed" value={stats.completed} />
          <StatCard label="Total leads" value={stats.total} />
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              filter === item.id
                ? "bg-primary text-white"
                : "border border-border bg-card text-accent hover:bg-[var(--bayn-green-light)]"
            }`}
          >
            {item.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => void loadVisits()}
          className="rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-accent hover:bg-[var(--bayn-green-light)]"
        >
          Refresh
        </button>
      </div>

      {error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-danger">{error}</p>
      ) : null}

      {loading ? (
        <p className="text-sm text-muted">Loading queue...</p>
      ) : visits.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <p className="font-semibold text-accent">No leads in this queue</p>
          <p className="mt-1 text-sm text-muted">
            New visits from sales reps will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-border bg-[var(--bayn-green-light)] text-xs uppercase tracking-wide text-accent">
              <tr>
                <th className="px-4 py-3">Business</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Vendor phone</th>
                <th className="px-4 py-3">Area</th>
                <th className="px-4 py-3">Field status</th>
                <th className="px-4 py-3">Sales rep</th>
                <th className="px-4 py-3">Call status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visits.map((visit) => {
                const dial = phoneDialLink(visit.phone);
                const wa = whatsAppLink(visit.phone);
                const isActive = activeId === visit.id;

                return (
                  <tr key={visit.id} className="border-b border-border align-top last:border-0">
                    <td className="px-4 py-4">
                      <p className="font-semibold text-accent">{visit.businessName}</p>
                      <p className="text-xs capitalize text-muted">{visit.sector}</p>
                      {visit.notes ? (
                        <p className="mt-1 text-xs text-muted">Note: {visit.notes}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-4 text-muted">{visit.contactName || "—"}</td>
                    <td className="px-4 py-4">
                      {visit.phone ? (
                        <div className="space-y-1">
                          <p className="font-mono text-xs">{visit.phone}</p>
                          <div className="flex flex-wrap gap-2">
                            {dial ? (
                              <a
                                href={dial}
                                className="rounded-lg bg-primary px-2 py-1 text-xs font-semibold text-white"
                              >
                                Call
                              </a>
                            ) : null}
                            {wa ? (
                              <a
                                href={wa}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-lg border border-border px-2 py-1 text-xs font-semibold text-accent"
                              >
                                WhatsApp
                              </a>
                            ) : null}
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-muted">{visit.area}</td>
                    <td className="px-4 py-4">
                      <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium">
                        {fieldStatusLabels[visit.status] ?? visit.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium">{visit.repName}</p>
                      <p className="text-xs text-muted">{visit.repPhone}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className="rounded-full bg-[var(--bayn-green-light)] px-2 py-1 text-xs font-semibold text-primary">
                        {callStatusLabels[visit.callStatus]}
                      </span>
                      {visit.callNotes ? (
                        <p className="mt-1 text-xs text-muted">{visit.callNotes}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex min-w-[220px] flex-col gap-2">
                        {quickStatuses.map((status) => (
                          <button
                            key={status}
                            type="button"
                            disabled={savingId === visit.id}
                            onClick={() => {
                              if (status === "callback" || status === "contacted") {
                                setActiveId(visit.id);
                                setNotes(visit.callNotes ?? "");
                                return;
                              }
                              void updateStatus(visit.id, status);
                            }}
                            className="rounded-lg border border-border px-2 py-1.5 text-left text-xs font-semibold hover:bg-[var(--bayn-green-light)] disabled:opacity-50"
                          >
                            {callStatusLabels[status]}
                          </button>
                        ))}
                        {isActive ? (
                          <div className="space-y-2 rounded-xl border border-border p-2">
                            <textarea
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              placeholder="Call notes (optional)"
                              className="w-full rounded-lg border border-border px-2 py-2 text-xs outline-none ring-primary focus:ring-2"
                              rows={2}
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                disabled={savingId === visit.id}
                                onClick={() => void updateStatus(visit.id, "contacted")}
                                className="rounded-lg bg-primary px-2 py-1 text-xs font-semibold text-white"
                              >
                                Save contacted
                              </button>
                              <button
                                type="button"
                                disabled={savingId === visit.id}
                                onClick={() => void updateStatus(visit.id, "callback")}
                                className="rounded-lg border border-border px-2 py-1 text-xs font-semibold"
                              >
                                Save callback
                              </button>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
