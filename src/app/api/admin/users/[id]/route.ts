import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await prisma.user.update({
      where: { id },
      data: {
        role: body.role !== undefined ? String(body.role) : undefined,
        status: body.status !== undefined ? String(body.status) : undefined,
      },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/admin/users/[id] error:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}
