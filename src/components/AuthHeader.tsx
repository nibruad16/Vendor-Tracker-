import Link from "next/link";
import { Card } from "@/components/ui/Card";

export function AuthHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-6 space-y-4 text-center">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
          Bayntech
        </p>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>
      <div className="flex justify-center gap-2 text-sm">
        <Link
          href="/login"
          className="rounded-full border border-border px-4 py-2 font-medium hover:bg-white"
        >
          Log in
        </Link>
        <Link
          href="/register"
          className="rounded-full bg-primary px-4 py-2 font-medium text-white hover:bg-[var(--primary-hover)]"
        >
          Register
        </Link>
      </div>
    </div>
  );
}

export function AuthCard({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <>
      <AuthHeader title={title} subtitle={subtitle} />
      <Card className="space-y-6">{children}</Card>
    </>
  );
}
