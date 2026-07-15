import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createNotification } from "@/lib/supabase/notifications";
import { findUserById, listUsersByRole } from "@/lib/supabase/users";
import { insertVisit } from "@/lib/visits";
import { getSessionUser } from "@/lib/session";
import { exportVisitToGoogleSheets } from "@/lib/visit-export";
import { syncVisitsSchema } from "@/lib/validations";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = syncVisitsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const rep = await findUserById(user.id);
    const syncedIds: string[] = [];
    const sheetFailures: string[] = [];
    const now = new Date().toISOString();
    const callCenterAgents = await listUsersByRole("call_center");

    for (const visit of parsed.data.visits) {
      const visitId = visit.id ?? randomUUID();

      const saved = await insertVisit({
        id: visitId,
        repId: user.id,
        directorId: rep?.directorId ?? null,
        managerId: rep?.managerId ?? null,
        businessName: visit.businessName,
        sector: visit.sector,
        area: visit.area,
        contactName: visit.contactName || null,
        phone: visit.phone || null,
        website: visit.website || null,
        status: visit.status,
        notes: visit.notes || null,
        visitedAt: visit.visitedAt ?? now,
        createdAt: now,
        syncedAt: now,
        sheetSyncedAt: null,
        callStatus: "pending",
        calledAt: null,
        callNotes: null,
        calledBy: null,
      });

      const sheetResult = await exportVisitToGoogleSheets(visitId);
      if (!sheetResult.ok && !sheetResult.skipped) {
        sheetFailures.push(visitId);
      }

      try {
        await Promise.all(
          callCenterAgents.map((agent) =>
            createNotification({
              userId: agent.id,
              type: "visit_for_call_center",
              title: "New lead to call",
              message: `${saved.businessName} in ${saved.area} — from ${rep?.name ?? "sales rep"}`,
              metadata: { visitId: saved.id },
            }),
          ),
        );
      } catch (notifyError) {
        console.error("Call center notification skipped:", notifyError);
      }

      syncedIds.push(visitId);
    }

    return NextResponse.json({ syncedIds, sheetFailures });
  } catch (error) {
    console.error("Sync visits error:", error);
    return NextResponse.json({ error: "Unable to sync visits" }, { status: 500 });
  }
}
