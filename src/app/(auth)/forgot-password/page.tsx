"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthCard } from "@/components/AuthHeader";
import { Button } from "@/components/ui/Button";
import { PhoneInput } from "@/components/ui/PhoneInput";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(event.currentTarget);
    const phone = String(form.get("phone") ?? "").trim();

    const response = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(typeof data.error === "string" ? data.error : "Could not send code");
      setLoading(false);
      return;
    }

    setLoading(false);
    router.push(`/reset-password?phone=${encodeURIComponent(phone)}`);
  }

  return (
    <AuthCard title="Forgot password" subtitle="We will text a 6-digit code to your phone">
      <form onSubmit={handleSubmit} className="space-y-4">
        <PhoneInput label="Phone number" required />

        {error ? (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-danger">{error}</p>
        ) : null}

        <Button type="submit" fullWidth disabled={loading}>
          {loading ? "Sending..." : "Send reset code"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted">
        Remember your password?{" "}
        <Link href="/login" className="font-semibold text-primary">
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}
