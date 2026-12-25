import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const movements = await prisma.stockMovement.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ movements });
  } catch (error) {
    console.error("GET /api/movements error:", error);
    return NextResponse.json({ error: "Failed to load movements" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const mode = body.mode === "receive" ? "receive" : "issue";
    const qty = Math.max(1, Number(body.quantity ?? 1));
    const signedQty = mode === "issue" ? -qty : qty;
    const rawLot = String(body.lotInput || "LOT-2603P1").trim();
    const lotNo = rawLot.split("•")[0].trim();
    const reference = String(body.reference || (mode === "issue" ? "HN 66-04905 • OR-1" : "PO-2569-0142 • Alcon")).trim();

    // Update matching lens quantity if found by lotNo
    const existingLens = await prisma.lensItem.findFirst({
      where: { lotNo },
    });

    if (existingLens) {
      await prisma.lensItem.update({
        where: { id: existingLens.id },
        data: {
          quantity: Math.max(0, existingLens.quantity + signedQty),
        },
      });
    }

    const movement = await prisma.stockMovement.create({
      data: {
        type: mode,
        lensName: existingLens ? existingLens.name : rawLot,
        diopterSpec: existingLens ? `${existingLens.diopter} • A-Const ${existingLens.aConstant}` : "สแกน UDI / Lot",
        lotNo,
        expiryLabel: existingLens?.expiryDate ? `Exp: ${existingLens.expiryDate}` : "Exp: 2028",
        reference,
        referenceSub: mode === "issue" ? "ตัดจ่ายห้องผ่าตัด OR" : "รับเข้าคลัง IOL",
        quantity: signedQty,
        recordedBy: "ธนพล ว.",
      },
    });

    return NextResponse.json(movement, { status: 201 });
  } catch (error) {
    console.error("POST /api/movements error:", error);
    return NextResponse.json({ error: "Failed to record movement" }, { status: 500 });
  }
}
