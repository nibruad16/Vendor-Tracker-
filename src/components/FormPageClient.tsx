"use client";

import { useRouter } from "next/navigation";
import { VisitForm } from "@/components/VisitForm";
import { VisitList } from "@/components/VisitList";
import { Card } from "@/components/ui/Card";
import type { Visit } from "@/lib/types";

export function FormPageClient({
  repId,
  visits,
}: {
  repId: string;
  visits: Visit[];
}) {
  const router = useRouter();

  function handleSaved() {
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">Log visit</h1>
        <p className="text-sm text-muted">
          Fill in vendor details below. Your saved visits appear under the form.
        </p>
      </header>

      <Card title="New visit">
        <VisitForm repId={repId} onSaved={handleSaved} />
      </Card>

      <VisitList
        visits={visits}
        title="Your logged visits"
        emptyMessage="No visits yet. Submit the form above to log your first vendor visit."
      />
    </div>
  );
}
