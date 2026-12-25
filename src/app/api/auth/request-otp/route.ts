import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      await prisma.authLog.create({
        data: {
          email,
          result: "blocked_whitelist",
          note: "ไม่ได้รับอนุญาตให้รับรหัส OTP",
        },
      });
      return NextResponse.json(
        { error: "อีเมลนี้ไม่ได้รับสิทธิ์ใน Whitelist ของระบบคลัง IOL" },
        { status: 403 }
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
        note: "ส่งรหัส OTP ผ่านหน้าเข้าสู่ระบบ",
      },
    });

    return NextResponse.json({
      ok: true,
      email,
      demoOtp: "482915",
    });
  } catch (error) {
    console.error("POST /api/auth/request-otp error:", error);
    return NextResponse.json({ error: "Failed to process login" }, { status: 500 });
  }
}
