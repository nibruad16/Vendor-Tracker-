"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import type { SessionUser } from "@/lib/types";

export function AppHeader({ user }: { user: SessionUser }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted">Vendor Tracker</p>
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="text-xs capitalize text-muted">{user.role}</p>
        </div>
        <Button variant="secondary" onClick={handleLogout} className="shrink-0 px-3 py-2">
          Log out
        </Button>
      </div>
    </header>
  );
}
