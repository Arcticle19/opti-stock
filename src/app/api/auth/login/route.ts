import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/session";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "กรุณากรอกอีเมลและรหัสผ่าน" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      await prisma.authLog.create({
        data: {
          email,
          result: "blocked_whitelist",
          note: "อีเมลไม่อยู่ในรายการผู้ได้รับสิทธิ์",
        },
      });
      return NextResponse.json(
        { error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" },
        { status: 401 }
      );
    }

    if (user.status === "suspended") {
      await prisma.authLog.create({
        data: {
          email,
          result: "blocked_suspended",
          note: "บัญชีถูกระงับสิทธิ์โดย Admin",
        },
      });
      return NextResponse.json(
        { error: "บัญชีนี้ถูกระงับสิทธิ์การใช้งาน กรุณาติดต่อ Admin" },
        { status: 403 }
      );
    }

    if (!user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      await prisma.authLog.create({
        data: {
          email,
          result: "blocked_password",
          note: "รหัสผ่านไม่ถูกต้อง",
        },
      });
      return NextResponse.json(
        { error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" },
        { status: 401 }
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        status: "active",
        lastLoginAt: new Date(),
      },
    });

    await prisma.authLog.create({
      data: {
        email,
        result: "success",
        note: "เข้าสู่ระบบด้วยอีเมลและรหัสผ่าน",
      },
    });

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      scope: user.scope,
    });

    const res = NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        scope: user.scope,
      },
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    return res;
  } catch (error) {
    console.error("POST /api/auth/login error:", error);
    return NextResponse.json(
      { error: "ไม่สามารถเข้าสู่ระบบได้ กรุณาลองใหม่อีกครั้ง" },
      { status: 500 }
    );
  }
}
