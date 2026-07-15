import Link from "next/link";
import { Card } from "@/components/ui/Card";
import type { Notification, User, VisitStats } from "@/lib/types";

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}

export function ManagerDashboardClient({
  userName,
  uniqueCode,
  directors,
  salesCount,
  stats,
  todayCount,
  notifications,
}: {
  userName: string;
  uniqueCode: string | null;
  directors: User[];
  salesCount: number;
  stats: VisitStats;
  todayCount: number;
  notifications: Notification[];
}) {
  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <p className="text-sm text-muted">Manager dashboard</p>
        <h1 className="text-2xl font-bold">{userName}</h1>
        {uniqueCode ? (
          <p className="text-sm text-muted">
            Your manager code:{" "}
            <span className="font-mono font-semibold text-primary">{uniqueCode}</span>
          </p>
        ) : null}
      </header>

      <Card title="Organization overview">
        <div className="grid grid-cols-2 gap-3">
          <StatBox label="Directors" value={directors.length} />
          <StatBox label="Sales reps" value={salesCount} />
          <StatBox label="Visits today" value={todayCount} />
          <StatBox label="Acceptance rate" value={`${stats.acceptanceRate}%`} />
        </div>
      </Card>

      <div className="grid gap-3">
        <Link href="/manager/team">
          <Card className="transition-colors hover:border-primary">
            <p className="font-semibold text-accent">Team performance</p>
            <p className="mt-1 text-sm text-muted">
              See every director and sales rep with visits, acceptance rate, and
              follow-ups — use this to promote strong performers.
            </p>
          </Card>
        </Link>
        <Link href="/manager/insights">
          <Card className="transition-colors hover:border-primary">
            <p className="font-semibold text-accent">Field insights</p>
            <p className="mt-1 text-sm text-muted">
              Browse all registered visits: areas, sectors, statuses, and sales
              notes to adjust marketing strategy.
            </p>
          </Card>
        </Link>
      </div>

      {notifications.length > 0 ? (
        <Card title="Recent alerts">
          <ul className="space-y-2 text-sm">
            {notifications.slice(0, 5).map((item) => (
              <li key={item.id} className="rounded-xl bg-slate-50 px-3 py-2">
                <p className="font-medium">{item.title}</p>
                <p className="text-muted">{item.message}</p>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <Card title="Directors under you">
        {directors.length === 0 ? (
          <p className="text-sm text-muted">
            No directors yet. Share your manager code so directors can register.
          </p>
        ) : (
          <ul className="space-y-2 text-sm">
            {directors.map((director) => (
              <li key={director.id} className="rounded-xl border border-border px-3 py-2">
                <p className="font-semibold">{director.name}</p>
                <p className="text-muted">{director.phone}</p>
                {director.uniqueCode ? (
                  <p className="font-mono text-xs text-primary">{director.uniqueCode}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
