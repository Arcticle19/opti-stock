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

async function requireAdmin(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);
  if (!session) return { error: "กรุณาเข้าสู่ระบบ", status: 401 as const };
  if (session.role !== "admin") {
    return { error: "ต้องเป็นสิทธิ์ Admin เท่านั้น", status: 403 as const };
  }
  return { session };
}

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const [users, logs] = await Promise.all([
      prisma.user.findMany({
        select: USER_PUBLIC_SELECT,
        orderBy: { createdAt: "asc" },
      }),
      prisma.authLog.findMany({ orderBy: { createdAt: "desc" } }),
    ]);
    return NextResponse.json({ users, logs });
  } catch (error) {
    console.error("GET /api/admin/users error:", error);
    return NextResponse.json({ error: "Failed to load admin users" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = String(body.role || "staff");
    const scope = String(body.scope || "คลัง / จัดซื้อ").trim() || "คลัง / จัดซื้อ";

    if (!name || !email) {
      return NextResponse.json({ error: "กรุณากรอกชื่อและอีเมล" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร" },
        { status: 400 }
      );
    }

    const created = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: hashPassword(password),
        role,
        scope,
        status: "pending",
      },
      select: USER_PUBLIC_SELECT,
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/users error:", error);
    return NextResponse.json(
      { error: "ไม่สามารถเพิ่มผู้ใช้ได้ (อีเมลอาจมีอยู่ในระบบแล้ว)" },
      { status: 400 }
    );
  }
}
