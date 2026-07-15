import { ManagerTeamClient } from "@/components/ManagerTeamClient";
import { getManagerTeamPerformance } from "@/lib/manager-insights";
import { findUserById } from "@/lib/supabase/users";
import { getSessionUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function ManagerTeamPage() {
  const session = await getSessionUser();
  if (!session) redirect("/login");
  if (session.role !== "manager") redirect("/dashboard");

  const user = await findUserById(session.id);
  if (!user) redirect("/login");

  const { directors, sales } = await getManagerTeamPerformance(user.id);

  return <ManagerTeamClient directors={directors} sales={sales} />;
}
