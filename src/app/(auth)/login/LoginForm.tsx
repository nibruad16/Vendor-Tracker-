"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AuthCard } from "@/components/AuthHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(event.currentTarget);

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: String(form.get("phone") ?? "").trim(),
        password: String(form.get("password") ?? ""),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(typeof data.error === "string" ? data.error : "Login failed");
      setLoading(false);
      return;
    }

    router.push(data.user?.role ? "/dashboard" : next);
    router.refresh();
  }

  return (
    <AuthCard title="Vendor Tracker" subtitle="Log in with your phone and password">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          name="phone"
          label="Phone number"
          type="tel"
          autoComplete="tel"
          required
          placeholder="0911234567"
        />
        <Input
          name="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          required
        />

        {error ? (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-danger">{error}</p>
        ) : null}

        <Button type="submit" fullWidth disabled={loading}>
          {loading ? "Logging in..." : "Log in"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted">
        New rep?{" "}
        <Link href="/register" className="font-semibold text-primary">
          Create account
        </Link>
      </p>
    </AuthCard>
  );
}
