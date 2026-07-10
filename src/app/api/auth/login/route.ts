import { NextResponse } from "next/server";
import { verifyPassword } from "@/lib/password";
import { findUserByPhone, toSessionUser } from "@/lib/supabase/users";
import { setSessionCookie } from "@/lib/session";
import { loginSchema } from "@/lib/validations";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const { phone, password } = parsed.data;
    const user = await findUserByPhone(phone);

    if (!user) {
      return NextResponse.json(
        { error: "Invalid phone number or password" },
        { status: 401 },
      );
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid phone number or password" },
        { status: 401 },
      );
    }

    await setSessionCookie(toSessionUser(user));

    return NextResponse.json({
      user: toSessionUser(user),
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Unable to log in" }, { status: 500 });
  }
}
