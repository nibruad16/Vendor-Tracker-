import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createNotification } from "@/lib/supabase/notifications";
import { findUserById, listUsersByRole } from "@/lib/supabase/users";
import { getVisitStats, getVisitsByRep, insertVisit } from "@/lib/visits";
import { getSessionUser } from "@/lib/session";
import { exportVisitToGoogleSheets } from "@/lib/visit-export";
import { visitSchema } from "@/lib/validations";

export const runtime = "nodejs";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const visits = await getVisitsByRep(user.id);
  const stats = await getVisitStats(user.id);

  return NextResponse.json({ visits, stats });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = visitSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const now = new Date().toISOString();
    const rep = await findUserById(user.id);

    const visit = await insertVisit({
      id: data.id ?? randomUUID(),
      repId: user.id,
      directorId: rep?.directorId ?? null,
      managerId: rep?.managerId ?? null,
      businessName: data.businessName,
      sector: data.sector,
      area: data.area,
      contactName: data.contactName || null,
      phone: data.phone || null,
      website: data.website || null,
      status: data.status,
      notes: data.notes || null,
      visitedAt: data.visitedAt ?? now,
      createdAt: now,
      sheetSyncedAt: null,
      callStatus: "pending",
      calledAt: null,
      callNotes: null,
      calledBy: null,
    });

    const sheetResult = await exportVisitToGoogleSheets(visit.id);

    try {
      const callCenterAgents = await listUsersByRole("call_center");
      await Promise.all(
        callCenterAgents.map((agent) =>
          createNotification({
            userId: agent.id,
            type: "visit_for_call_center",
            title: "New lead to call",
            message: `${visit.businessName} in ${visit.area} — from ${rep?.name ?? "sales rep"}`,
            metadata: { visitId: visit.id },
          }),
        ),
      );
    } catch (notifyError) {
      console.error("Call center notification skipped:", notifyError);
    }

    return NextResponse.json(
      {
        visit,
        sheet: sheetResult.skipped ? "not_configured" : sheetResult.ok ? "synced" : "failed",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create visit error:", error);
    return NextResponse.json({ error: "Unable to save visit" }, { status: 500 });
  }
}
