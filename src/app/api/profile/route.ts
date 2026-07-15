import { NextResponse } from "next/server";
import { hashPassword, verifyPassword } from "@/lib/password";
import { phonesMatch } from "@/lib/phone";
import {
  findUserById,
  findUserByPhone,
  toSessionUser,
  updateUser,
} from "@/lib/supabase/users";
import { getSessionUser, setSessionCookie } from "@/lib/session";
import { profileSchema } from "@/lib/validations";

export const runtime = "nodejs";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ user });
}

export async function PUT(request: Request) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = profileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const { name, phone, currentPassword, newPassword } = parsed.data;

    if (!phonesMatch(phone, sessionUser.phone)) {
      const phoneTaken = await findUserByPhone(phone);
      if (phoneTaken && phoneTaken.id !== sessionUser.id) {
        return NextResponse.json(
          { error: "Phone number already in use" },
          { status: 409 },
        );
      }
    }

    let passwordHash: string | undefined;

    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { error: "Current password is required to set a new password" },
          { status: 400 },
        );
      }

      const existing = await findUserById(sessionUser.id);
      if (!existing) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      const valid = await verifyPassword(currentPassword, existing.passwordHash);
      if (!valid) {
        return NextResponse.json(
          { error: "Current password is incorrect" },
          { status: 401 },
        );
      }

      passwordHash = await hashPassword(newPassword);
    }

    const updated = await updateUser(sessionUser.id, {
      name,
      phone,
      passwordHash,
    });

    if (!updated) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const user = toSessionUser(updated);
    await setSessionCookie(user);

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Unable to update profile" },
      { status: 500 },
    );
  }
}
