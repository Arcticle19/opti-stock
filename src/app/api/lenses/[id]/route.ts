import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const lens = await prisma.lensItem.findUnique({ where: { id } });
    if (!lens) {
      return NextResponse.json({ error: "Lens not found" }, { status: 404 });
    }
    return NextResponse.json(lens);
  } catch (error) {
    console.error("GET /api/lenses/[id] error:", error);
    return NextResponse.json({ error: "Failed to load lens" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await prisma.lensItem.update({
      where: { id },
      data: {
        sku: body.sku !== undefined ? String(body.sku).trim() : undefined,
        name: body.name !== undefined ? String(body.name).trim() : undefined,
        brand: body.brand !== undefined ? String(body.brand) : undefined,
        iolType: body.iolType !== undefined ? String(body.iolType) : undefined,
        stockType: body.stockType !== undefined ? String(body.stockType) : undefined,
        diopter: body.diopter !== undefined ? String(body.diopter) : undefined,
        cylinder: body.cylinder !== undefined ? String(body.cylinder) : undefined,
        aConstant: body.aConstant !== undefined ? String(body.aConstant) : undefined,
        dimensions: body.dimensions !== undefined ? String(body.dimensions) : undefined,
        lotNo: body.lotNo !== undefined ? String(body.lotNo).trim() : undefined,
        expiryDate: body.expiryDate !== undefined ? (body.expiryDate ? String(body.expiryDate) : null) : undefined,
        quantity: body.quantity !== undefined ? Number(body.quantity) : undefined,
        minStock: body.minStock !== undefined ? Number(body.minStock) : undefined,
        cabinet: body.cabinet !== undefined ? String(body.cabinet) : undefined,
        unitPrice: body.unitPrice !== undefined ? Number(body.unitPrice) : undefined,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
      },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/lenses/[id] error:", error);
    return NextResponse.json({ error: "Failed to update lens" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.lensItem.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/lenses/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete lens" }, { status: 500 });
  }
}
