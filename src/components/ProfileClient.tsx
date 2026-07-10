"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import type { SessionUser } from "@/lib/types";

export function ProfileClient({ user }: { user: SessionUser }) {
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
    const newPassword = String(form.get("newPassword") ?? "");

    const response = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: String(form.get("name") ?? "").trim(),
        phone: String(form.get("phone") ?? "").trim(),
        currentPassword: String(form.get("currentPassword") ?? ""),
        newPassword: newPassword || undefined,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(typeof data.error === "string" ? data.error : "Update failed");
      setLoading(false);
      return;
    }

    setMessage("Profile updated successfully.");
    router.refresh();
    setLoading(false);
  }

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="text-sm text-muted">Update your account details</p>
      </header>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input name="name" label="Full name" defaultValue={user.name} required />
          <Input
            name="phone"
            label="Phone number"
            type="tel"
            defaultValue={user.phone}
            required
          />
          <Input
            name="currentPassword"
            label="Current password"
            type="password"
            autoComplete="current-password"
            placeholder="Required only if changing password"
          />
          {user.uniqueCode ? (
            <div className="rounded-xl bg-slate-50 px-3 py-3 text-sm">
              <p className="font-medium text-slate-700">Your team code</p>
              <p className="mt-1 font-mono text-base font-bold text-primary">
                {user.uniqueCode}
              </p>
              <p className="mt-1 text-xs text-muted">
                Share this code so your team can register under you.
              </p>
            </div>
          ) : null}
          <Input
            name="newPassword"
            label="New password"
            type="password"
            autoComplete="new-password"
            placeholder="Leave blank to keep current password"
            minLength={6}
          />

          {error ? (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-danger">{error}</p>
          ) : null}
          {message ? (
            <p className="rounded-xl bg-green-50 px-3 py-2 text-sm text-success">{message}</p>
          ) : null}

          <Button type="submit" fullWidth disabled={loading}>
            {loading ? "Saving..." : "Save changes"}
          </Button>
        </form>
      </Card>

      <p className="text-center text-sm text-muted">
        Use the <span className="font-semibold">Log out</span> button at the top to sign out.
      </p>
    </div>
  );
}
