import { createClient } from "@supabase/supabase-js";

/**
 * Browser-safe Supabase client (anon key).
 * Used later for realtime notifications on director/manager dashboards.
 */
export function createBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error("Supabase public env vars are not configured");
  }

  return createClient(url, anonKey);
}
