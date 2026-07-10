import { NextResponse } from "next/server";
import { generateUniqueCode } from "@/lib/codes";
import { hashPassword } from "@/lib/password";
import { createUser, findUserByPhone } from "@/lib/supabase/users";
import { createManagerSchema } from "@/lib/validations";

export const runtime = "nodejs";

function verifyAdminSecret(secret: string): boolean {
  const expected = process.env.ADMIN_SECRET?.trim();
  if (!expected || expected.length < 8) return false;
  return secret === expected;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createManagerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const { adminSecret, name, phone, password } = parsed.data;

    if (!verifyAdminSecret(adminSecret)) {
      return NextResponse.json({ error: "Invalid admin secret" }, { status: 403 });
    }

    const existing = await findUserByPhone(phone);
    if (existing) {
      return NextResponse.json(
        { error: "Phone number already registered" },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword(password);
    const uniqueCode = generateUniqueCode("MGR");

    const manager = await createUser({
      role: "manager",
      name,
      phone,
      passwordHash,
      uniqueCode,
      managerId: null,
      directorId: null,
    });

    return NextResponse.json({
      ok: true,
      manager: {
        id: manager.id,
        name: manager.name,
        phone: manager.phone,
        uniqueCode: manager.uniqueCode,
      },
    });
  } catch (error) {
    console.error("Create manager error:", error);
    return NextResponse.json(
      { error: "Unable to create manager" },
      { status: 500 },
    );
  }
}
