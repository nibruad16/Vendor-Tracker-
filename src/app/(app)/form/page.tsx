import { FormPageClient } from "@/components/FormPageClient";
import { getVisitsByRep } from "@/lib/visits";
import { getSessionUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function FormPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const visits = getVisitsByRep(user.id, 50);

  return <FormPageClient repId={user.id} visits={visits} />;
}
