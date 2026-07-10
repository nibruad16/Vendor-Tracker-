import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { Card } from "@/components/ui/Card";

export default function RegisterLandingPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-4 text-center">
        <div className="rounded-2xl bg-accent px-6 py-5 shadow-sm">
          <BrandMark size="lg" onDark showTagline />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-accent">Create account</h1>
          <p className="mt-1 text-sm text-muted">Choose how you are joining the team</p>
        </div>
      </div>

      <div className="grid gap-3">
        <Link href="/register/sales">
          <Card className="transition-colors hover:border-primary">
            <p className="font-semibold">Sales rep</p>
            <p className="mt-1 text-sm text-muted">
              I visit vendors in the field. I have a director code.
            </p>
          </Card>
        </Link>

        <Link href="/register/director">
          <Card className="transition-colors hover:border-primary">
            <p className="font-semibold">Director</p>
            <p className="mt-1 text-sm text-muted">
              I manage a sales team. I have a manager code.
            </p>
          </Card>
        </Link>
      </div>

      <p className="text-center text-sm text-muted">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-primary">
          Log in
        </Link>
      </p>
    </div>
  );
}
