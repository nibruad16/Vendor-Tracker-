import { NextResponse } from "next/server";
import { enrichVisitsWithRep } from "@/lib/call-center";
import { getSessionUser } from "@/lib/session";
import {
  getCallCenterStats,
  getVisitsForCallCenter,
} from "@/lib/supabase/visits";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "call_center") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const filter = (searchParams.get("filter") ?? "pending") as
    | "pending"
    | "callback"
    | "all"
    | "completed";

  try {
    const [visits, stats] = await Promise.all([
      getVisitsForCallCenter(filter, 150),
      getCallCenterStats(),
    ]);

    const enriched = await enrichVisitsWithRep(visits);

    return NextResponse.json({ visits: enriched, stats, filter });
  } catch (error) {
    console.error("Call center visits error:", error);
    return NextResponse.json({ error: "Unable to load visits" }, { status: 500 });
  }
}
