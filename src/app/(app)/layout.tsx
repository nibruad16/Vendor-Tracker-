import { AppHeader } from "@/components/AppHeader";
import { NavBar } from "@/components/NavBar";
import { OfflineBanner } from "@/components/OfflineBanner";
import { SyncProvider } from "@/components/SyncProvider";
import { getSessionUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role === "call_center") redirect("/call-center");

  return (
    <SyncProvider>
      <div className="min-h-screen bg-background">
        <OfflineBanner />
        <AppHeader user={user} />
        <main className="mx-auto min-h-screen max-w-lg px-4 pb-28 pt-4 safe-bottom">
          {children}
        </main>
        <NavBar user={user} />
      </div>
    </SyncProvider>
  );
}
