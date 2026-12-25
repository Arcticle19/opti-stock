import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const cases = await prisma.orCase.findMany({
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ cases });
  } catch (error) {
    console.error("GET /api/or-cases error:", error);
    return NextResponse.json({ error: "Failed to load OR cases" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const created = await prisma.orCase.create({
      data: {
        caseTime: String(body.caseTime || "16:00 น."),
        orRoom: String(body.orRoom || "OR-1"),
        eyeSide: String(body.eyeSide || "ตาขวา OD"),
        patientName: String(body.patientName || "ผู้ป่วยใหม่"),
        hn: String(body.hn || "HN 66-04950"),
        surgeon: String(body.surgeon || "พญ. ศิริพร รัตนกุล"),
        primaryLens: String(body.primaryLens || "Alcon AcrySof IQ +21.0 D"),
        primaryLot: String(body.primaryLot || "รอเลือก Lot"),
        primaryExp: String(body.primaryExp || "FEFO แนะนำ"),
        backupLens: String(body.backupLens || "+20.5 D / +21.5 D"),
        backupNote: String(body.backupNote || "รอหยิบจากตู้ OR"),
        status: "pending",
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/or-cases error:", error);
    return NextResponse.json({ error: "Failed to create OR case" }, { status: 500 });
  }
}
