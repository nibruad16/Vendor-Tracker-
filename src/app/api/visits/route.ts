import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { findUserById } from "@/lib/supabase/users";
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
    });

    const sheetResult = await exportVisitToGoogleSheets(visit.id);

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
