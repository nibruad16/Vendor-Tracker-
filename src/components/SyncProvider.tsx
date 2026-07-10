"use client";

import { useEffect } from "react";
import { syncPendingVisits } from "@/lib/offline-queue";

export function SyncProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const runSync = () => {
      void syncPendingVisits();
    };

    runSync();
    window.addEventListener("online", runSync);

    const interval = window.setInterval(runSync, 30_000);

    return () => {
      window.removeEventListener("online", runSync);
      window.clearInterval(interval);
    };
  }, []);

  return children;
}
