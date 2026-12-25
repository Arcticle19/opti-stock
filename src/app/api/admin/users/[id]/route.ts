import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

const USER_PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  scope: true,
  status: true,
  lastLoginAt: true,
  createdAt: true,
};

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);
  if (!session) {
    return NextResponse.json({ error: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  }
  if (session.role !== "admin") {
    return NextResponse.json({ error: "ต้องเป็นสิทธิ์ Admin เท่านั้น" }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();

    const data: {
      role?: string;
      status?: string;
      scope?: string;
      passwordHash?: string;
    } = {};

    if (body.role !== undefined) data.role = String(body.role);
    if (body.status !== undefined) data.status = String(body.status);
    if (body.scope !== undefined) data.scope = String(body.scope).trim();
    if (body.password !== undefined) {
      const password = String(body.password);
      if (password.length < 6) {
        return NextResponse.json(
          { error: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร" },
          { status: 400 }
        );
      }
      data.passwordHash = hashPassword(password);
    }

    const updated = await prisma.user.update({
      where: { id },
      data,
      select: USER_PUBLIC_SELECT,
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/admin/users/[id] error:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}
