"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandMark } from "@/components/BrandMark";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PhoneInput } from "@/components/ui/PhoneInput";
import { Card } from "@/components/ui/Card";

export default function RegisterDirectorPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [directorCode, setDirectorCode] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(event.currentTarget);

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        role: "director",
        name: String(form.get("name") ?? "").trim(),
        phone: String(form.get("phone") ?? "").trim(),
        password: String(form.get("password") ?? ""),
        managerCode: String(form.get("managerCode") ?? "").trim().toUpperCase(),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(typeof data.error === "string" ? data.error : "Registration failed");
      setLoading(false);
      return;
    }

    if (data.uniqueCode) {
      setDirectorCode(data.uniqueCode);
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <>
      <div className="mb-6 space-y-4 text-center">
        <div className="rounded-2xl bg-accent px-5 py-4 shadow-sm">
          <BrandMark size="md" onDark />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Director</p>
          <h1 className="text-2xl font-bold text-accent">Register as director</h1>
          <p className="mt-1 text-sm text-muted">Enter your manager&apos;s team code</p>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input name="name" label="Full name" required />
          <PhoneInput label="Phone number" required />
          <Input name="password" label="Password" type="password" required minLength={6} />
          <Input
            name="managerCode"
            label="Manager code"
            required
            placeholder="MGR-ABC123"
            className="uppercase"
          />

          {error ? (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-danger">{error}</p>
          ) : null}

          {directorCode ? (
            <p className="rounded-xl bg-green-50 px-3 py-2 text-sm text-success">
              Your director code: <strong>{directorCode}</strong>
            </p>
          ) : null}

          <Button type="submit" fullWidth disabled={loading}>
            {loading ? "Creating account..." : "Register"}
          </Button>
        </form>
      </Card>

      <p className="mt-4 text-center text-sm text-muted">
        <Link href="/register" className="font-semibold text-primary">
          Back
        </Link>
        {" · "}
        <Link href="/login" className="font-semibold text-primary">
          Log in
        </Link>
      </p>
    </>
  );
}
