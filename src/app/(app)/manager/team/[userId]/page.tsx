import { ManagerPersonDetailClient } from "@/components/ManagerPersonDetailClient";
import { getManagerPersonDetail } from "@/lib/manager-insights";
import { findUserById } from "@/lib/supabase/users";
import { getSessionUser } from "@/lib/session";
import { redirect, notFound } from "next/navigation";

export default async function ManagerPersonPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const session = await getSessionUser();
  if (!session) redirect("/login");
  if (session.role !== "manager") redirect("/dashboard");

  const manager = await findUserById(session.id);
  if (!manager) redirect("/login");

  const { userId } = await params;
  const detail = await getManagerPersonDetail(manager.id, userId);
  if (!detail) notFound();

  if (detail.person.role !== "director" && detail.person.role !== "sales") {
    notFound();
  }

  return (
    <ManagerPersonDetailClient
      personName={detail.person.name}
      personPhone={detail.person.phone}
      personRole={detail.person.role}
      uniqueCode={detail.person.uniqueCode}
      directorName={detail.directorName}
      salesUnderDirector={detail.salesUnderDirector}
      visits={detail.visits}
      allTimeStats={detail.stats}
      todayCount={detail.todayCount}
    />
  );
}
