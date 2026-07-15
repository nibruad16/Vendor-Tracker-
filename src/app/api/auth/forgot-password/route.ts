import { NextResponse } from "next/server";
import { requestPasswordReset } from "@/lib/password-reset";
import { forgotPasswordSchema } from "@/lib/validations";

export const runtime = "nodejs";

const GENERIC_MESSAGE =
  "If this number is registered, we sent a reset code by SMS.";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    await requestPasswordReset(parsed.data.phone);

    return NextResponse.json({ ok: true, message: GENERIC_MESSAGE });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Unable to send reset code right now" },
      { status: 500 },
    );
  }
}
