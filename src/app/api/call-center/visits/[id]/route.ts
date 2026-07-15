import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { updateVisitCallStatus } from "@/lib/supabase/visits";
import { updateCallStatusSchema } from "@/lib/validations";

export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user || user.role !== "call_center") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = updateCallStatusSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const visit = await updateVisitCallStatus(id, {
      callStatus: parsed.data.callStatus,
      callNotes: parsed.data.callNotes,
      calledBy: user.id,
    });

    if (!visit) {
      return NextResponse.json({ error: "Visit not found" }, { status: 404 });
    }

    return NextResponse.json({ visit });
  } catch (error) {
    console.error("Update call status error:", error);
    return NextResponse.json({ error: "Unable to update call status" }, { status: 500 });
  }
}
