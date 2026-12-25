import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [users, logs] = await Promise.all([
      prisma.user.findMany({ orderBy: { createdAt: "asc" } }),
      prisma.authLog.findMany({ orderBy: { createdAt: "desc" } }),
    ]);
    return NextResponse.json({ users, logs });
  } catch (error) {
    console.error("GET /api/admin/users error:", error);
    return NextResponse.json({ error: "Failed to load admin users" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const created = await prisma.user.create({
      data: {
        name: String(body.name || "").trim(),
        email: String(body.email || "").trim().toLowerCase(),
        role: String(body.role || "staff"),
        scope: String(body.scope || "OR-1"),
        status: "pending",
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/users error:", error);
    return NextResponse.json({ error: "Failed to add user (email may already exist)" }, { status: 400 });
  }
}
