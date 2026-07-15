import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const TABLES = ["users", "visits", "notifications", "password_reset_codes"] as const;

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Supabase env vars missing" },
      { status: 503 },
    );
  }

  try {
    const supabase = createAdminClient();
    const results: Record<string, string> = {};

    for (const table of TABLES) {
      const { error } = await supabase.from(table).select("*").limit(1);
      results[table] = error ? `missing: ${error.message}` : "ok";
    }

    const allOk = Object.values(results).every((status) => status === "ok");

    return NextResponse.json({
      ok: allOk,
      tables: results,
      message: allOk
        ? "Schema ready (users, visits, notifications, password_reset_codes)"
        : "Run supabase/schema.sql in Supabase SQL Editor",
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Schema check failed",
      },
      { status: 500 },
    );
  }
}
