import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "ระบบเปลี่ยนไปใช้การเข้าสู่ระบบด้วยอีเมลและรหัสผ่านแล้ว" },
    { status: 410 }
  );
}
