import { ProfileClient } from "@/components/ProfileClient";
import { getSessionUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return <ProfileClient user={user} />;
}
