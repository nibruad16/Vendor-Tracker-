import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error: "Supabase env vars missing. Check .env.local",
        required: [
          "NEXT_PUBLIC_SUPABASE_URL",
          "NEXT_PUBLIC_SUPABASE_ANON_KEY",
          "SUPABASE_SERVICE_ROLE_KEY",
        ],
      },
      { status: 503 },
    );
  }

  try {
    const supabase = createAdminClient();
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim();
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();

    const response = await fetch(`${url}/rest/v1/`, {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: `Supabase API returned ${response.status}`,
        },
        { status: 502 },
      );
    }

    const { data: authData, error: authError } = await supabase.auth.getSession();

    return NextResponse.json({
      ok: true,
      message: "Connected to Supabase successfully",
      projectUrl: url,
      restApi: "reachable",
      authApi: authError ? "reachable_with_note" : "reachable",
      session: authData.session ? "active" : "none",
    });
  } catch (error) {
    console.error("Supabase health check failed:", error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Connection failed",
      },
      { status: 500 },
    );
  }
}
