import { NextResponse } from "next/server";
import { generateUniqueCode } from "@/lib/codes";
import { hashPassword } from "@/lib/password";
import { createNotification } from "@/lib/supabase/notifications";
import {
  createUser,
  findUserByPhone,
  findUserByUniqueCode,
  toSessionUser,
} from "@/lib/supabase/users";
import { setSessionCookie } from "@/lib/session";
import { registerSchema } from "@/lib/validations";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const existing = await findUserByPhone(data.phone);

    if (existing) {
      return NextResponse.json(
        { error: "Phone number already registered" },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword(data.password);

    if (data.role === "director") {
      const manager = await findUserByUniqueCode(data.managerCode);
      if (!manager || manager.role !== "manager") {
        return NextResponse.json(
          { error: "Invalid manager code" },
          { status: 400 },
        );
      }

      const user = await createUser({
        role: "director",
        name: data.name,
        phone: data.phone,
        passwordHash,
        uniqueCode: generateUniqueCode("DIR"),
        managerId: manager.id,
      });

      await createNotification({
        userId: manager.id,
        type: "director_joined",
        title: "New director joined",
        message: `${user.name} registered under your team. Director code: ${user.uniqueCode}`,
        metadata: { directorId: user.id },
      });

      await setSessionCookie(toSessionUser(user));

      return NextResponse.json({
        user: toSessionUser(user),
        uniqueCode: user.uniqueCode,
      });
    }

    const director = await findUserByUniqueCode(data.directorCode);
    if (!director || director.role !== "director") {
      return NextResponse.json(
        { error: "Invalid director code" },
        { status: 400 },
      );
    }

    const user = await createUser({
      role: "sales",
      name: data.name,
      phone: data.phone,
      passwordHash,
      directorId: director.id,
      managerId: director.managerId,
    });

    await createNotification({
      userId: director.id,
      type: "sales_joined",
      title: "New sales rep joined",
      message: `${user.name} joined your team.`,
      metadata: { salesId: user.id },
    });

    await setSessionCookie(toSessionUser(user));

    return NextResponse.json({
      user: toSessionUser(user),
    });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Unable to register account" },
      { status: 500 },
    );
  }
}
