"use client";

import Link from "next/link";
import { useState } from "react";
import { BrandMark } from "@/components/BrandMark";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PhoneInput } from "@/components/ui/PhoneInput";
import { Card } from "@/components/ui/Card";

export default function CreateManagerPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setCreatedCode(null);

    const form = new FormData(event.currentTarget);

    const response = await fetch("/api/admin/create-manager", {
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
      setError(typeof data.error === "string" ? data.error : "Could not create manager");
      setLoading(false);
      return;
    }

    setCreatedCode(data.manager.uniqueCode);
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
            <h1 className="text-2xl font-bold text-accent">Create manager</h1>
            <p className="mt-1 text-sm text-muted">
              Protected page — only you should know the admin secret.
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
            <Input name="name" label="Manager full name" required />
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

            {createdCode ? (
              <div className="rounded-xl bg-green-50 px-3 py-3 text-sm text-success">
                <p className="font-semibold">Manager created!</p>
                <p className="mt-1">
                  Manager code: <strong className="font-mono">{createdCode}</strong>
                </p>
                <p className="mt-1 text-muted">
                  Share this code so directors can register under this manager.
                </p>
              </div>
            ) : null}

            <Button type="submit" fullWidth disabled={loading}>
              {loading ? "Creating..." : "Create manager"}
            </Button>
          </form>
        </Card>

        <p className="text-center text-sm text-muted">
          <Link href="/admin/create-call-center" className="font-semibold text-primary">
            Create call center agent
          </Link>
        </p>
      </div>
    </div>
  );
}
