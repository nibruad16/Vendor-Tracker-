import { createAdminClient } from "@/lib/supabase/admin";

export type PasswordResetCodeRow = {
  id: string;
  user_id: string;
  code_hash: string;
  attempt_count: number;
  expires_at: string;
  used_at: string | null;
  created_at: string;
};

export async function getRecentResetCode(
  userId: string,
  withinMs: number,
): Promise<PasswordResetCodeRow | null> {
  const supabase = createAdminClient();
  const since = new Date(Date.now() - withinMs).toISOString();

  const { data, error } = await supabase
    .from("password_reset_codes")
    .select("*")
    .eq("user_id", userId)
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data as PasswordResetCodeRow | null;
}

export async function createResetCode(input: {
  userId: string;
  codeHash: string;
  expiresAt: string;
}): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase.from("password_reset_codes").insert({
    user_id: input.userId,
    code_hash: input.codeHash,
    expires_at: input.expiresAt,
  });

  if (error) throw error;
}

export async function getActiveResetCode(
  userId: string,
): Promise<PasswordResetCodeRow | null> {
  const supabase = createAdminClient();
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("password_reset_codes")
    .select("*")
    .eq("user_id", userId)
    .is("used_at", null)
    .gt("expires_at", now)
    .lt("attempt_count", 3)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data as PasswordResetCodeRow | null;
}

export async function incrementResetAttempts(id: string, attemptCount: number): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("password_reset_codes")
    .update({ attempt_count: attemptCount + 1 })
    .eq("id", id);

  if (error) throw error;
}

export async function markResetCodeUsed(id: string): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("password_reset_codes")
    .update({ used_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
}
