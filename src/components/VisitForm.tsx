"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { saveVisitOffline, syncPendingVisits } from "@/lib/offline-queue";
import type { PendingVisit, Sector, VisitStatus } from "@/lib/types";

const sectorOptions = [
  { value: "restaurant", label: "Restaurant" },
  { value: "hotel", label: "Hotel" },
  { value: "shop", label: "Shop" },
  { value: "cafe", label: "Cafe" },
  { value: "other", label: "Other" },
];

const statusOptions = [
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "follow-up", label: "Follow-up needed" },
  { value: "no-decision-maker", label: "No decision maker" },
];

export function VisitForm({
  repId,
  onSaved,
}: {
  repId: string;
  onSaved?: () => void;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const form = new FormData(event.currentTarget);
    const now = new Date().toISOString();

    const visit: PendingVisit = {
      id: crypto.randomUUID(),
      repId,
      businessName: String(form.get("businessName") ?? "").trim(),
      sector: String(form.get("sector") ?? "other") as Sector,
      area: String(form.get("area") ?? "").trim(),
      contactName: String(form.get("contactName") ?? "").trim(),
      phone: String(form.get("phone") ?? "").trim(),
      website: String(form.get("website") ?? "").trim(),
      status: String(form.get("status") ?? "follow-up") as VisitStatus,
      notes: String(form.get("notes") ?? "").trim(),
      visitedAt: now,
      createdAt: now,
      synced: false,
    };

    if (!visit.businessName || !visit.area) {
      setError("Business name and area are required.");
      setLoading(false);
      return;
    }

    try {
      await saveVisitOffline(visit);

      if (navigator.onLine) {
        const result = await syncPendingVisits();
        if (result.failed > 0) {
          setMessage("Saved on device. Sync will retry automatically.");
        } else {
          setMessage("Visit saved and synced.");
        }
      } else {
        setMessage("Saved offline. It will sync when you are back online.");
      }

      event.currentTarget.reset();
      onSaved?.();
      router.refresh();
    } catch {
      setError("Could not save visit. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input name="businessName" label="Business name" required placeholder="Sunshine Hotel" />
      <Select name="sector" label="Sector" options={sectorOptions} defaultValue="hotel" />
      <Input name="area" label="Area / location" required placeholder="Bole" />
      <Input name="contactName" label="Contact person" placeholder="Manager name" />
      <Input name="phone" label="Phone" type="tel" placeholder="0911234567" />
      <Input name="website" label="Website" type="url" placeholder="https://example.com" />
      <Select name="status" label="Status" options={statusOptions} defaultValue="follow-up" />
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium text-slate-700">Notes</span>
        <textarea
          name="notes"
          rows={4}
          placeholder="Objections, best time to call back, etc."
          className="rounded-xl border border-border bg-white px-3 py-3 outline-none ring-primary focus:ring-2"
        />
      </label>

      {error ? (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-danger">{error}</p>
      ) : null}
      {message ? (
        <p className="rounded-xl bg-green-50 px-3 py-2 text-sm text-success">{message}</p>
      ) : null}

      <Button type="submit" fullWidth disabled={loading}>
        {loading ? "Saving..." : "Save visit"}
      </Button>
    </form>
  );
}
