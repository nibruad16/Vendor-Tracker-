import { Card } from "@/components/ui/Card";
import type { Notification, User, Visit, VisitStats } from "@/lib/types";

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}

export function DirectorDashboardClient({
  userName,
  uniqueCode,
  team,
  stats,
  todayCount,
  visits,
  notifications,
  unreadCount,
}: {
  userName: string;
  uniqueCode: string | null;
  team: User[];
  stats: VisitStats;
  todayCount: number;
  visits: Visit[];
  notifications: Notification[];
  unreadCount: number;
}) {
  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <p className="text-sm text-muted">Director dashboard</p>
        <h1 className="text-2xl font-bold">{userName}</h1>
        {uniqueCode ? (
          <p className="text-sm text-muted">
            Your team code: <span className="font-mono font-semibold text-primary">{uniqueCode}</span>
          </p>
        ) : null}
      </header>

      <Card title="Team overview">
        <div className="grid grid-cols-2 gap-3">
          <StatBox label="Sales reps" value={team.length} />
          <StatBox label="Visits today" value={todayCount} />
          <StatBox label="Total visits" value={stats.total} />
          <StatBox label="Acceptance rate" value={`${stats.acceptanceRate}%`} />
        </div>
      </Card>

      {unreadCount > 0 ? (
        <Card title={`Alerts (${unreadCount} new)`}>
          <ul className="space-y-2 text-sm">
            {notifications.slice(0, 5).map((item) => (
              <li key={item.id} className="rounded-xl bg-amber-50 px-3 py-2">
                <p className="font-medium">{item.title}</p>
                <p className="text-muted">{item.message}</p>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <Card title="Your sales team">
        {team.length === 0 ? (
          <p className="text-sm text-muted">
            No sales reps yet. Share your director code so they can register.
          </p>
        ) : (
          <ul className="space-y-2 text-sm">
            {team.map((rep) => (
              <li key={rep.id} className="rounded-xl border border-border px-3 py-2">
                <p className="font-semibold">{rep.name}</p>
                <p className="text-muted">{rep.phone}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Recent team visits">
        {visits.length === 0 ? (
          <p className="text-sm text-muted">No visits logged yet.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {visits.slice(0, 10).map((visit) => (
              <li key={visit.id} className="rounded-xl border border-border px-3 py-2">
                <p className="font-semibold">{visit.businessName}</p>
                <p className="text-muted">
                  {visit.sector} · {visit.area} · {visit.status}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
