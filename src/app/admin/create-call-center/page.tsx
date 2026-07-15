"use client";

import { useState } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PhoneInput } from "@/components/ui/PhoneInput";
import { Card } from "@/components/ui/Card";

export default function CreateCallCenterPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ name: string; phone: string } | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setCreated(null);

    const form = new FormData(event.currentTarget);

    const response = await fetch("/api/admin/create-call-center", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        adminSecret: String(form.get("adminSecret") ?? ""),
        name: String(form.get("name") ?? "").trim(),
        phone: String(form.get("phone") ?? "").trim(),
        password: String(form.get("password") ?? ""),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(typeof data.error === "string" ? data.error : "Could not create account");
      setLoading(false);
      return;
    }

    setCreated(data.agent);
    event.currentTarget.reset();
    setLoading(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md space-y-4">
        <div className="space-y-4 text-center">
          <div className="rounded-2xl bg-accent px-5 py-4 shadow-sm">
            <BrandMark size="md" onDark />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Admin</p>
            <h1 className="text-2xl font-bold text-accent">Create call center agent</h1>
            <p className="mt-1 text-sm text-muted">
              Call center staff use the web dashboard at /call-center
            </p>
          </div>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              name="adminSecret"
              label="Admin secret"
              type="password"
              required
              placeholder="From ADMIN_SECRET in .env.local"
            />
            <Input name="name" label="Agent full name" required />
            <PhoneInput label="Phone number" required />
            <Input
              name="password"
              label="Password"
              type="password"
              required
              minLength={6}
            />

            {error ? (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-danger">{error}</p>
            ) : null}

            {created ? (
              <div className="rounded-xl bg-green-50 px-3 py-3 text-sm text-success">
                <p className="font-semibold">Call center account created!</p>
                <p className="mt-1">
                  {created.name} can log in at /login and will be sent to the call center
                  dashboard.
                </p>
              </div>
            ) : null}

            <Button type="submit" fullWidth disabled={loading}>
              {loading ? "Creating..." : "Create call center agent"}
            </Button>
          </form>
        </Card>

        <p className="text-center text-sm text-muted">
          <Link href="/admin/create-manager" className="font-semibold text-primary">
            Create manager
          </Link>
        </p>
      </div>
    </div>
  );
}
