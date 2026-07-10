"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthCard } from "@/components/AuthHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { UserRole } from "@/lib/types";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<"sales" | "director">("sales");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successCode, setSuccessCode] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessCode(null);

    const form = new FormData(event.currentTarget);
    const body =
      role === "sales"
        ? {
            role: "sales" as const,
            name: String(form.get("name") ?? "").trim(),
            phone: String(form.get("phone") ?? "").trim(),
            password: String(form.get("password") ?? ""),
            directorCode: String(form.get("directorCode") ?? "").trim().toUpperCase(),
          }
        : {
            role: "director" as const,
            name: String(form.get("name") ?? "").trim(),
            phone: String(form.get("phone") ?? "").trim(),
            password: String(form.get("password") ?? ""),
            managerCode: String(form.get("managerCode") ?? "").trim().toUpperCase(),
          };

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(typeof data.error === "string" ? data.error : "Registration failed");
      setLoading(false);
      return;
    }

    if (data.uniqueCode) {
      setSuccessCode(data.uniqueCode);
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <AuthCard title="Create account" subtitle="Join with your team code">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          label="I am registering as"
          value={role}
          onChange={(event) =>
            setRole(event.target.value as Extract<UserRole, "sales" | "director">)
          }
          options={[
            { value: "sales", label: "Sales rep" },
            { value: "director", label: "Director" },
          ]}
        />

        <Input name="name" label="Full name" required placeholder="Selam Tadesse" />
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
          autoComplete="new-password"
          required
          minLength={6}
        />

        {role === "sales" ? (
          <Input
            name="directorCode"
            label="Director code"
            required
            placeholder="DIR-ABC123"
            className="uppercase"
          />
        ) : (
          <Input
            name="managerCode"
            label="Manager code"
            required
            placeholder="MGR-ABC123"
            className="uppercase"
          />
        )}

        {error ? (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-danger">{error}</p>
        ) : null}
        {successCode ? (
          <p className="rounded-xl bg-green-50 px-3 py-2 text-sm text-success">
            Your director code: <strong>{successCode}</strong> — share this with your sales team.
          </p>
        ) : null}

        <Button type="submit" fullWidth disabled={loading}>
          {loading ? "Creating account..." : "Register"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted">
        Managers are created by admin. Sales and directors register here with a team code.
      </p>

      <p className="text-center text-sm text-muted">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-primary">
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}
