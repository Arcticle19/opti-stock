import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [purchaseOrders, consignments] = await Promise.all([
      prisma.purchaseOrder.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.consignmentSummary.findMany({ orderBy: { pendingAmount: "desc" } }),
    ]);
    return NextResponse.json({ purchaseOrders, consignments });
  } catch (error) {
    console.error("GET /api/purchase-orders error:", error);
    return NextResponse.json({ error: "Failed to load purchase orders" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const count = await prisma.purchaseOrder.count();
    const poNumber = body.poNumber || `PO-2569-0${143 + count}`;
    const created = await prisma.purchaseOrder.create({
      data: {
        poNumber,
        supplier: String(body.supplier || "Alcon Laboratories"),
        itemsSummary: String(body.itemsSummary || "AcrySof IQ Monofocal (+20.5 D)"),
        dueDate: String(body.dueDate || "30/12/2026"),
        totalQty: Number(body.totalQty ?? 10),
        receivedQty: 0,
        totalAmount: Number(body.totalAmount ?? 48000),
        status: "pending",
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/purchase-orders error:", error);
    return NextResponse.json({ error: "Failed to create PO" }, { status: 500 });
  }
}
