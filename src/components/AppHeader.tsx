"use client";

import { useRouter } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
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
    <header className="sticky top-0 z-40 border-b border-[#0a1a32] bg-accent text-white shadow-sm">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <BrandMark size="sm" onDark />
          <p className="truncate text-sm font-semibold text-white">{user.name}</p>
          <p className="text-xs capitalize text-white/70">{user.role}</p>
        </div>
        <Button
          variant="secondary"
          onClick={handleLogout}
          className="shrink-0 border-white/20 bg-white/10 px-3 py-2 text-white hover:bg-white/20"
        >
          Log out
        </Button>
      </div>
    </header>
  );
}
