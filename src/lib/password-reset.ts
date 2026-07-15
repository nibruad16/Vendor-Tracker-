import { randomInt } from "node:crypto";
import { hashPassword, verifyPassword } from "@/lib/password";
import { sendPasswordResetCode } from "@/lib/sms";
import {
  createResetCode,
  getActiveResetCode,
  getRecentResetCode,
  incrementResetAttempts,
  markResetCodeUsed,
} from "@/lib/supabase/password-reset";
import { findUserByPhone, updateUserPassword } from "@/lib/supabase/users";

const OTP_EXPIRY_MS = 10 * 60 * 1000;
const RATE_LIMIT_MS = 2 * 60 * 1000;
const MAX_ATTEMPTS = 3;

export async function requestPasswordReset(phone: string): Promise<void> {
  const user = await findUserByPhone(phone);
  if (!user) return;

  const recent = await getRecentResetCode(user.id, RATE_LIMIT_MS);
  if (recent) return;

  const code = String(randomInt(100000, 1000000));
  const codeHash = await hashPassword(code);
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS).toISOString();

  await createResetCode({
    userId: user.id,
    codeHash,
    expiresAt,
  });

  await sendPasswordResetCode(phone, code);
}

export async function resetPasswordWithCode(
  phone: string,
  code: string,
  newPassword: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await findUserByPhone(phone);
  if (!user) {
    return { ok: false, error: "Invalid code or phone number" };
  }

  const resetCode = await getActiveResetCode(user.id);
  if (!resetCode) {
    return { ok: false, error: "Code expired or not found. Request a new one." };
  }

  if (resetCode.attempt_count >= MAX_ATTEMPTS) {
    return { ok: false, error: "Too many attempts. Request a new code." };
  }

  const valid = await verifyPassword(code, resetCode.code_hash);
  if (!valid) {
    await incrementResetAttempts(resetCode.id, resetCode.attempt_count);
    return { ok: false, error: "Invalid code or phone number" };
  }

  const passwordHash = await hashPassword(newPassword);
  await updateUserPassword(user.id, passwordHash);
  await markResetCodeUsed(resetCode.id);

  return { ok: true };
}
