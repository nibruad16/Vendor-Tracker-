import { ManagerInsightsClient } from "@/components/ManagerInsightsClient";
import { getManagerVisitInsights } from "@/lib/manager-insights";
import { findUserById, listDirectorsByManager } from "@/lib/supabase/users";
import { getSessionUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function ManagerInsightsPage() {
  const session = await getSessionUser();
  if (!session) redirect("/login");
  if (session.role !== "manager") redirect("/dashboard");

  const user = await findUserById(session.id);
  if (!user) redirect("/login");

  const [insights, directors] = await Promise.all([
    getManagerVisitInsights(user.id, 250),
    listDirectorsByManager(user.id),
  ]);

  return (
    <ManagerInsightsClient
      visits={insights.visits}
      bySector={insights.bySector}
      byArea={insights.byArea}
      byStatus={insights.byStatus}
      directors={directors.map((d) => ({ id: d.id, name: d.name }))}
    />
  );
}
