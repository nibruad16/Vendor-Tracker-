import { DashboardClient } from "@/components/DashboardClient";
import { getSessionUser } from "@/lib/session";
import { getTodayVisitCount, getVisitStats, getVisitsByRep } from "@/lib/visits";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const stats = getVisitStats(user.id);
  const todayCount = getTodayVisitCount(user.id);
  const visits = getVisitsByRep(user.id, 10);

  return (
    <DashboardClient
      userName={user.name}
      stats={stats}
      todayCount={todayCount}
      visits={visits}
    />
  );
}
