import { CallCenterDashboardClient } from "@/components/CallCenterDashboardClient";
import { findUserById } from "@/lib/supabase/users";
import { getSessionUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function CallCenterPage() {
  const session = await getSessionUser();
  if (!session) redirect("/login");
  if (session.role !== "call_center") redirect("/dashboard");

  const user = await findUserById(session.id);
  if (!user) redirect("/login");

  return <CallCenterDashboardClient userName={user.name} />;
}
