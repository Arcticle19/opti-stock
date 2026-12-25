import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const nextStatus = String(body.status);

    const existing = await prisma.orCase.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "OR case not found" }, { status: 404 });
    }

    const updated = await prisma.orCase.update({
      where: { id },
      data: {
        status: nextStatus,
        backupNote:
          nextStatus === "ready"
            ? "จัดชุดสำรองครบ"
            : nextStatus === "done"
            ? "คืนคลังแล้ว"
            : existing.backupNote,
        primaryLot:
          nextStatus === "ready" && existing.primaryLot === "รอเลือก Lot"
            ? "LOT-2601A8"
            : existing.primaryLot,
      },
    });

    if (nextStatus === "done" && existing.status !== "done") {
      await prisma.stockMovement.create({
        data: {
          type: "issue",
          lensName: existing.primaryLens,
          diopterSpec: existing.eyeSide,
          lotNo: updated.primaryLot,
          expiryLabel: existing.primaryExp,
          reference: `${existing.orRoom} • ${existing.hn}`,
          referenceSub: existing.surgeon,
          quantity: -1,
          recordedBy: "ธนพล ว.",
        },
      });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/or-cases/[id] error:", error);
    return NextResponse.json({ error: "Failed to update OR case" }, { status: 500 });
  }
}
