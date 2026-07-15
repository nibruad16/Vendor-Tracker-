"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthCard } from "@/components/AuthHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PhoneInput } from "@/components/ui/PhoneInput";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPhone = searchParams.get("phone") ?? "";

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const form = new FormData(event.currentTarget);

    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: String(form.get("phone") ?? "").trim(),
        code: String(form.get("code") ?? "").trim(),
        password: String(form.get("password") ?? ""),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(typeof data.error === "string" ? data.error : "Could not reset password");
      setLoading(false);
      return;
    }

    setMessage(data.message ?? "Password updated.");
    setLoading(false);
    router.push("/login");
    router.refresh();
  }

  return (
    <AuthCard title="Reset password" subtitle="Enter the SMS code and your new password">
      <form onSubmit={handleSubmit} className="space-y-4">
        <PhoneInput label="Phone number" defaultPhone={initialPhone} required />
        <Input
          name="code"
          label="6-digit code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d{6}"
          maxLength={6}
          placeholder="123456"
          required
        />
        <Input
          name="password"
          label="New password"
          type="password"
          autoComplete="new-password"
          minLength={6}
          required
        />

        {error ? (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-danger">{error}</p>
        ) : null}
        {message ? (
          <p className="rounded-xl bg-green-50 px-3 py-2 text-sm text-success">{message}</p>
        ) : null}

        <Button type="submit" fullWidth disabled={loading}>
          {loading ? "Updating..." : "Update password"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted">
        Did not get a code?{" "}
        <Link href="/forgot-password" className="font-semibold text-primary">
          Send again
        </Link>
      </p>
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="text-center text-sm text-muted">Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
