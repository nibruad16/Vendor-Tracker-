import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/password";
import { createUser, findUserByPhone } from "@/lib/supabase/users";
import { createCallCenterSchema } from "@/lib/validations";

export const runtime = "nodejs";

function verifyAdminSecret(secret: string): boolean {
  const expected = process.env.ADMIN_SECRET?.trim();
  if (!expected || expected.length < 8) return false;
  return secret === expected;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createCallCenterSchema.safeParse(body);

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

    const agent = await createUser({
      role: "call_center",
      name,
      phone,
      passwordHash,
      uniqueCode: null,
      managerId: null,
      directorId: null,
    });

    return NextResponse.json({
      ok: true,
      agent: {
        id: agent.id,
        name: agent.name,
        phone: agent.phone,
      },
    });
  } catch (error) {
    console.error("Create call center agent error:", error);
    return NextResponse.json(
      { error: "Unable to create call center account" },
      { status: 500 },
    );
  }
}
