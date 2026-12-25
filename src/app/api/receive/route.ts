import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const items: Array<{
      name: string;
      diopter: string;
      lotNo: string;
      expiryDate: string;
      cabinet: string;
      quantity: number;
    }> = Array.isArray(body.items) ? body.items : [];

    const sourceType = body.source === "consignment" ? "Consignment" : "Hospital";
    const reference = String(body.poNumber || body.invoiceNo || "RCV-2569-0084");
    const supplier = String(body.supplier || "Alcon Laboratories");
    const inspector = String(body.inspector || "ธนพล ว.");

    let totalQty = 0;

    for (const item of items) {
      const qty = Math.max(1, Number(item.quantity || 1));
      totalQty += qty;

      await prisma.lensItem.create({
        data: {
          sku: `SKU-RCV-${item.lotNo}`,
          name: item.name || "Alcon AcrySof IQ Monofocal",
          brand: supplier.split(" ")[0] || "Alcon",
          iolType: "Monofocal",
          stockType: sourceType,
          diopter: item.diopter || "+21.0 D",
          lotNo: item.lotNo || "LOT-NEW",
          expiryDate: item.expiryDate || "2028-11-30",
          quantity: qty,
          minStock: 5,
          cabinet: item.cabinet || "ตู้ A1 (OR-1)",
          unitPrice: 4800,
        },
      });

      await prisma.stockMovement.create({
        data: {
          type: "receive",
          lensName: item.name || "Alcon AcrySof IQ Monofocal",
          diopterSpec: `${item.diopter || "+21.0 D"} (${sourceType})`,
          lotNo: item.lotNo || "LOT-NEW",
          expiryLabel: `Exp: ${item.expiryDate || "2028-11-30"}`,
          reference,
          referenceSub: supplier,
          quantity: qty,
          recordedBy: inspector.split(" ")[0] || "ธนพล ว.",
        },
      });
    }

    return NextResponse.json({ ok: true, totalQty }, { status: 201 });
  } catch (error) {
    console.error("POST /api/receive error:", error);
    return NextResponse.json({ error: "Failed to receive lenses" }, { status: 500 });
  }
}
