import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDaysUntilExpiry } from "@/lib/helpers";

export async function GET() {
  try {
    const lenses = await prisma.lensItem.findMany({
      orderBy: [{ quantity: "asc" }, { createdAt: "desc" }],
    });

    const outOfStockCount = lenses.filter((l) => l.quantity <= 0).length;
    const expiringCount = lenses.filter((l) => {
      const days = getDaysUntilExpiry(l.expiryDate);
      return l.quantity > 0 && days !== null && days <= 45;
    }).length;
    const totalReadyQty = lenses.reduce((sum, l) => sum + Math.max(0, l.quantity), 0);

    return NextResponse.json({
      lenses,
      summary: {
        outOfStockCount,
        expiringCount,
        totalReadyQty,
        totalItems: lenses.length,
      },
    });
  } catch (error) {
    console.error("GET /api/lenses error:", error);
    return NextResponse.json({ error: "Failed to load lenses" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const created = await prisma.lensItem.create({
      data: {
        sku: String(body.sku || "").trim(),
        name: String(body.name || "").trim(),
        brand: String(body.brand || "Alcon"),
        iolType: String(body.iolType || "Monofocal"),
        stockType: String(body.stockType || "Hospital"),
        diopter: String(body.diopter || "+20.0 D"),
        cylinder: String(body.cylinder || "-"),
        aConstant: String(body.aConstant || "119.0"),
        dimensions: String(body.dimensions || "6.0 / 13.0 mm"),
        lotNo: String(body.lotNo || "-").trim(),
        expiryDate: body.expiryDate ? String(body.expiryDate) : null,
        quantity: Number(body.quantity ?? 0),
        minStock: Number(body.minStock ?? 5),
        cabinet: String(body.cabinet || "ตู้ OR-A01"),
        unitPrice: Number(body.unitPrice ?? 4500),
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/lenses error:", error);
    return NextResponse.json({ error: "Failed to create lens" }, { status: 500 });
  }
}
