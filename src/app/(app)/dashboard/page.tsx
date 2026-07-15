import { DirectorDashboardClient } from "@/components/DirectorDashboardClient";
import { ManagerDashboardClient } from "@/components/ManagerDashboardClient";
import { SalesDashboardClient } from "@/components/SalesDashboardClient";
import {
  countUnreadNotifications,
  listNotifications,
} from "@/lib/supabase/notifications";
import {
  findUserById,
  listDirectorsByManager,
  listSalesByDirector,
} from "@/lib/supabase/users";
import {
  getTodayVisitCount,
  getTodayVisitCountForDirector,
  getTodayVisitCountForManager,
  getVisitsByDirector,
  getVisitsByManager,
  getVisitsByRep,
  getVisitStats,
  getVisitStatsForDirector,
  getVisitStatsForManager,
} from "@/lib/visits";
import { getSessionUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await getSessionUser();
  if (!session) redirect("/login");
  if (session.role === "call_center") redirect("/call-center");

  const user = await findUserById(session.id);
  if (!user) redirect("/login");

  if (user.role === "director") {
    const [team, stats, todayCount, visits, notifications, unreadCount] =
      await Promise.all([
        listSalesByDirector(user.id),
        getVisitStatsForDirector(user.id),
        getTodayVisitCountForDirector(user.id),
        getVisitsByDirector(user.id, 20),
        listNotifications(user.id, 10),
        countUnreadNotifications(user.id),
      ]);

    return (
      <DirectorDashboardClient
        userName={user.name}
        uniqueCode={user.uniqueCode}
        team={team}
        stats={stats}
        todayCount={todayCount}
        visits={visits}
        notifications={notifications}
        unreadCount={unreadCount}
      />
    );
  }

  if (user.role === "manager") {
    const [directors, stats, todayCount, visits, notifications] =
      await Promise.all([
        listDirectorsByManager(user.id),
        getVisitStatsForManager(user.id),
        getTodayVisitCountForManager(user.id),
        getVisitsByManager(user.id, 20),
        listNotifications(user.id, 10),
      ]);

    return (
      <ManagerDashboardClient
        userName={user.name}
        uniqueCode={user.uniqueCode}
        directors={directors}
        stats={stats}
        todayCount={todayCount}
        visits={visits}
        notifications={notifications}
      />
    );
  }

  const [stats, todayCount, visits] = await Promise.all([
    getVisitStats(user.id),
    getTodayVisitCount(user.id),
    getVisitsByRep(user.id, 10),
  ]);

  return (
    <SalesDashboardClient
      userName={user.name}
      stats={stats}
      todayCount={todayCount}
      visits={visits}
    />
  );
}
