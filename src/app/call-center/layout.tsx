import { getSessionUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function CallCenterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "call_center") redirect("/dashboard");

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 md:px-8">
        {children}
      </main>
    </div>
  );
}
