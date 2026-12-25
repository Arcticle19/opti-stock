import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

async function main() {
  const defaultPassword = process.env.SEED_DEFAULT_PASSWORD || "OptiStock@2026";
  const defaultPasswordHash = hashPassword(defaultPassword);

  // Clear existing data
  await prisma.authLog.deleteMany();
  await prisma.user.deleteMany();
  await prisma.lensItem.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.purchaseOrder.deleteMany();
  await prisma.consignmentSummary.deleteMany();
  await prisma.orCase.deleteMany();

  // 1. Users (Admin Access)
  await prisma.user.createMany({
    data: [
      {
        name: "ธนพล วงศ์สุวรรณ",
        email: "thanaphon.w@eye-hospital.go.th",
        passwordHash: defaultPasswordHash,
        role: "admin",
        scope: "ทุกห้องผ่าตัด (OR 1–3)",
        status: "active",
        lastLoginAt: new Date("2026-12-24T08:05:00+07:00"),
      },
      {
        name: "สุภาวดี มณีรัตน์",
        email: "suphawadee.m@eye-hospital.go.th",
        passwordHash: defaultPasswordHash,
        role: "staff",
        scope: "OR-1, OR-2",
        status: "active",
        lastLoginAt: new Date("2026-12-24T07:50:00+07:00"),
      },
      {
        name: "พญ. ศิริพร รัตนกุล",
        email: "siriporn.r@eye-hospital.go.th",
        passwordHash: defaultPasswordHash,
        role: "surgeon",
        scope: "OR-1",
        status: "active",
        lastLoginAt: new Date("2026-12-23T16:20:00+07:00"),
      },
      {
        name: "นพ. กิตติพงษ์ ชัยชนะ",
        email: "kittipong.c@eye-hospital.go.th",
        passwordHash: defaultPasswordHash,
        role: "surgeon",
        scope: "OR-2",
        status: "pending",
        lastLoginAt: null,
      },
      {
        name: "กัญญาภัทร ทองดี",
        email: "kanyaphat.t@eye-hospital.go.th",
        passwordHash: defaultPasswordHash,
        role: "staff",
        scope: "OR-3 & Consignment",
        status: "active",
        lastLoginAt: new Date("2026-12-23T14:15:00+07:00"),
      },
      {
        name: "ธีรภัทร อินทร์แก้ว",
        email: "teeraphat.i@eye-hospital.go.th",
        passwordHash: defaultPasswordHash,
        role: "nurse",
        scope: "OR-2 (ย้ายแผนก)",
        status: "suspended",
        lastLoginAt: new Date("2026-11-10T09:30:00+07:00"),
      },
    ],
  });

  // 2. Auth Logs
  await prisma.authLog.createMany({
    data: [
      {
        email: "thanaphon.w@eye-hospital.go.th",
        result: "success",
        note: "สถานีคลัง OR-1 (IP 10.24.18.42)",
        createdAt: new Date("2026-12-24T08:05:00+07:00"),
      },
      {
        email: "external.vendor@gmail.com",
        result: "blocked_whitelist",
        note: "ไม่ได้รับอนุญาตให้รับรหัส OTP",
        createdAt: new Date("2026-12-24T07:42:00+07:00"),
      },
      {
        email: "suphawadee.m@eye-hospital.go.th",
        result: "success",
        note: "เคาน์เตอร์ห้องผ่าตัด OR-2",
        createdAt: new Date("2026-12-24T07:50:00+07:00"),
      },
      {
        email: "teeraphat.i@eye-hospital.go.th",
        result: "blocked_suspended",
        note: "บัญชีถูกระงับสิทธิ์โดย Admin",
        createdAt: new Date("2026-12-23T19:12:00+07:00"),
      },
    ],
  });

  // 3. Lens Inventory
  await prisma.lensItem.createMany({
    data: [
      {
        sku: "SKU-ALC-SN60WF",
        name: "Alcon AcrySof IQ Monofocal",
        brand: "Alcon",
        iolType: "Monofocal",
        stockType: "Hospital",
        diopter: "+20.5 D",
        cylinder: "-",
        aConstant: "119.0",
        dimensions: "6.0 / 13.0 mm",
        lotNo: "-",
        expiryDate: null,
        quantity: 0,
        minStock: 6,
        cabinet: "ตู้ OR-A02",
        unitPrice: 4800,
      },
      {
        sku: "SKU-JJ-ZCU150",
        name: "J&J Tecnis Toric II",
        brand: "Johnson & Johnson Vision",
        iolType: "Toric",
        stockType: "Consignment",
        diopter: "+21.5 D / T3",
        cylinder: "T3 (1.50 D)",
        aConstant: "119.3",
        dimensions: "6.0 / 13.0 mm",
        lotNo: "-",
        expiryDate: null,
        quantity: 0,
        minStock: 3,
        cabinet: "ตู้ OR-B04",
        unitPrice: 9500,
      },
      {
        sku: "SKU-ALC-SN60WF",
        name: "Alcon AcrySof IQ Monofocal",
        brand: "Alcon",
        iolType: "Monofocal",
        stockType: "Hospital",
        diopter: "+21.0 D",
        cylinder: "-",
        aConstant: "119.0",
        dimensions: "6.0 / 13.0 mm",
        lotNo: "LOT-2601A8",
        expiryDate: "2027-01-10",
        quantity: 2,
        minStock: 6,
        cabinet: "ตู้ OR-A02",
        unitPrice: 4800,
      },
      {
        sku: "SKU-JJ-ICB00",
        name: "J&J Tecnis Eyhance EDOF",
        brand: "Johnson & Johnson Vision",
        iolType: "EDOF",
        stockType: "Hospital",
        diopter: "+19.5 D",
        cylinder: "-",
        aConstant: "119.3",
        dimensions: "6.0 / 13.0 mm",
        lotNo: "LOT-JJ9402",
        expiryDate: "2027-01-18",
        quantity: 1,
        minStock: 4,
        cabinet: "ตู้ OR-B01",
        unitPrice: 9500,
      },
      {
        sku: "SKU-ALC-CNWTT0",
        name: "Alcon Clareon PanOptix Trifocal",
        brand: "Alcon",
        iolType: "Multifocal",
        stockType: "Consignment",
        diopter: "+20.0 D",
        cylinder: "-",
        aConstant: "119.1",
        dimensions: "6.0 / 13.0 mm",
        lotNo: "LOT-2603P1",
        expiryDate: "2028-08-14",
        quantity: 5,
        minStock: 3,
        cabinet: "ตู้ OR-C01",
        unitPrice: 15000,
      },
      {
        sku: "SKU-HY-XY1",
        name: "Hoya Vivinex iSert Preloaded",
        brand: "Hoya Surgical Optics",
        iolType: "Monofocal",
        stockType: "Hospital",
        diopter: "+22.5 D",
        cylinder: "-",
        aConstant: "118.9",
        dimensions: "6.0 / 13.0 mm",
        lotNo: "LOT-HY7104",
        expiryDate: "2028-11-20",
        quantity: 14,
        minStock: 6,
        cabinet: "ตู้ OR-A05",
        unitPrice: 3500,
      },
      {
        sku: "SKU-ZS-839MP",
        name: "Zeiss AT LISA tri 839MP",
        brand: "Carl Zeiss Meditec",
        iolType: "Multifocal",
        stockType: "Consignment",
        diopter: "+18.5 D",
        cylinder: "-",
        aConstant: "118.6",
        dimensions: "6.0 / 11.0 mm",
        lotNo: "LOT-ZS5520",
        expiryDate: "2028-06-05",
        quantity: 6,
        minStock: 3,
        cabinet: "ตู้ OR-C03",
        unitPrice: 13500,
      },
      {
        sku: "SKU-ALC-DFT015",
        name: "Alcon AcrySof IQ Vivity",
        brand: "Alcon",
        iolType: "EDOF",
        stockType: "Hospital",
        diopter: "+21.0 D",
        cylinder: "-",
        aConstant: "119.2",
        dimensions: "6.0 / 13.0 mm",
        lotNo: "LOT-AL3091",
        expiryDate: "2028-09-30",
        quantity: 8,
        minStock: 4,
        cabinet: "ตู้ OR-B02",
        unitPrice: 12000,
      },
      {
        sku: "SKU-ZS-409MP",
        name: "Zeiss CT ASPHINA 409MP",
        brand: "Carl Zeiss Meditec",
        iolType: "Monofocal",
        stockType: "Consignment",
        diopter: "+22.0 D",
        cylinder: "-",
        aConstant: "118.3",
        dimensions: "6.0 / 11.0 mm",
        lotNo: "LOT-ZS8812",
        expiryDate: "2027-02-02",
        quantity: 3,
        minStock: 3,
        cabinet: "ตู้ Consignment",
        unitPrice: 4200,
      },
    ],
  });

  // 4. Stock Movements
  await prisma.stockMovement.createMany({
    data: [
      {
        type: "issue",
        lensName: "Alcon AcrySof IQ Monofocal",
        diopterSpec: "+21.0 D • A-Const 118.7",
        lotNo: "LOT-2601A8",
        expiryLabel: "Exp: 03/2027",
        reference: "OR-2 • HN 66-04821",
        referenceSub: "นพ. กิตติพงษ์ (ต้อกระจก)",
        quantity: -1,
        recordedBy: "ธนพล ว.",
        createdAt: new Date("2026-12-24T09:45:00+07:00"),
      },
      {
        type: "receive",
        lensName: "Alcon Clareon PanOptix Trifocal",
        diopterSpec: "+18.0 ถึง +24.0 D (Consignment)",
        lotNo: "LOT-2609C4",
        expiryLabel: "Exp: 09/2028",
        reference: "PO-2569-0140",
        referenceSub: "Alcon Laboratories",
        quantity: 24,
        recordedBy: "ธนพล ว.",
        createdAt: new Date("2026-12-24T08:20:00+07:00"),
      },
      {
        type: "issue",
        lensName: "J&J Tecnis Eyhance EDOF",
        diopterSpec: "+19.5 D • A-Const 119.3",
        lotNo: "LOT-2512J2",
        expiryLabel: "Exp: 02/2027",
        reference: "OR-1 • HN 66-04790",
        referenceSub: "พญ. ศิริพร (ต้อกระจก)",
        quantity: -1,
        recordedBy: "สุภาวดี ม.",
        createdAt: new Date("2026-12-23T15:10:00+07:00"),
      },
      {
        type: "return",
        lensName: "Zeiss AT Torbi 709M Toric",
        diopterSpec: "+22.0 D / Cyl +2.00 (เลนส์สำรอง)",
        lotNo: "LOT-2604Z9",
        expiryLabel: "Exp: 06/2028",
        reference: "OR-3 • HN 66-04788",
        referenceSub: "ไม่ได้เปิดซีลปลอดเชื้อ",
        quantity: 1,
        recordedBy: "สุภาวดี ม.",
        createdAt: new Date("2026-12-23T14:30:00+07:00"),
      },
      {
        type: "issue",
        lensName: "Hoya Vivinex iSert Monofocal",
        diopterSpec: "+20.5 D • A-Const 118.9",
        lotNo: "LOT-2511H5",
        expiryLabel: "Exp: 01/2027",
        reference: "OR-2 • HN 66-04765",
        referenceSub: "นพ. กิตติพงษ์ (ต้อกระจก)",
        quantity: -1,
        recordedBy: "ธนพล ว.",
        createdAt: new Date("2026-12-23T11:05:00+07:00"),
      },
      {
        type: "receive",
        lensName: "J&J Tecnis Toric II Monofocal",
        diopterSpec: "+19.0 ถึง +23.0 D (คลังโรงพยาบาล)",
        lotNo: "LOT-2608J7",
        expiryLabel: "Exp: 08/2028",
        reference: "PO-2569-0136",
        referenceSub: "Johnson & Johnson Vision",
        quantity: 15,
        recordedBy: "ธนพล ว.",
        createdAt: new Date("2026-12-22T16:00:00+07:00"),
      },
    ],
  });

  // 5. Purchase Orders
  await prisma.purchaseOrder.createMany({
    data: [
      {
        poNumber: "PO-2569-0142",
        supplier: "Alcon Laboratories",
        itemsSummary: "AcrySof IQ Monofocal (+19.0 ถึง +23.5 D)",
        dueDate: "26/12/2026",
        totalQty: 20,
        receivedQty: 0,
        totalAmount: 76000,
        status: "pending",
      },
      {
        poNumber: "PO-2569-0141",
        supplier: "Johnson & Johnson Vision",
        itemsSummary: "Tecnis Eyhance EDOF (+18.5 ถึง +22.5 D)",
        dueDate: "25/12/2026",
        totalQty: 12,
        receivedQty: 6,
        totalAmount: 114000,
        status: "partial",
      },
      {
        poNumber: "PO-2569-0139",
        supplier: "Carl Zeiss Meditec",
        itemsSummary: "AT Torbi 709M Toric (Cyl +1.50 ถึง +3.00)",
        dueDate: "28/12/2026",
        totalQty: 10,
        receivedQty: 0,
        totalAmount: 125000,
        status: "pending",
      },
      {
        poNumber: "PO-2569-0135",
        supplier: "Hoya Surgical Optics",
        itemsSummary: "Vivinex iSert Monofocal (+20.0 ถึง +22.0 D)",
        dueDate: "21/12/2026",
        totalQty: 10,
        receivedQty: 10,
        totalAmount: 35000,
        status: "completed",
      },
    ],
  });

  // 6. Consignment Summary
  await prisma.consignmentSummary.createMany({
    data: [
      {
        consignor: "Alcon Laboratories (PanOptix / Vivity)",
        billingCycle: "รอบวางบิลทุกวันที่ 25 ของเดือน",
        stockInOr: 84,
        usedThisMonth: 9,
        pendingAmount: 135000,
      },
      {
        consignor: "Carl Zeiss Meditec (AT Lisa / Torbi)",
        billingCycle: "รอบวางบิลทุกสิ้นเดือน",
        stockInOr: 56,
        usedThisMonth: 6,
        pendingAmount: 81000,
      },
      {
        consignor: "Johnson & Johnson Vision (Synergy / Toric)",
        billingCycle: "รอบวางบิลทุกสิ้นเดือน",
        stockInOr: 42,
        usedThisMonth: 3,
        pendingAmount: 32500,
      },
    ],
  });

  // 7. OR Cases
  await prisma.orCase.createMany({
    data: [
      {
        caseTime: "10:30 น.",
        orRoom: "OR-1",
        eyeSide: "ตาขวา OD",
        patientName: "คุณสมชาย ใจดี",
        hn: "HN 66-04905",
        surgeon: "พญ. ศิริพร รัตนกุล",
        primaryLens: "Alcon Clareon PanOptix +20.0 D",
        primaryLot: "LOT-2603P1",
        primaryExp: "Exp: 05/2028",
        backupLens: "+19.5 D / +20.5 D",
        backupNote: "จัดชุดสำรองครบ",
        status: "ready",
      },
      {
        caseTime: "13:00 น.",
        orRoom: "OR-2",
        eyeSide: "ตาซ้าย OS",
        patientName: "คุณประณีต สุขเกษม",
        hn: "HN 66-04912",
        surgeon: "นพ. กิตติพงษ์ ชัยชนะ",
        primaryLens: "J&J Tecnis Eyhance EDOF +21.5 D",
        primaryLot: "รอเลือก Lot",
        primaryExp: "FEFO แนะนำ LOT-2512J2",
        backupLens: "+21.0 D / +22.0 D",
        backupNote: "รอหยิบจากตู้ OR",
        status: "pending",
      },
      {
        caseTime: "14:15 น.",
        orRoom: "OR-3",
        eyeSide: "ตาขวา OD",
        patientName: "คุณวิชัย มั่นคง",
        hn: "HN 66-04918",
        surgeon: "นพ. ธนัท ภูมิพัฒน์",
        primaryLens: "Zeiss AT Torbi 709M +22.0 D / Cyl +2.00",
        primaryLot: "รอเลือก Lot",
        primaryExp: "Consignment",
        backupLens: "+21.5 D / +22.5 D",
        backupNote: "รอหยิบจากตู้ OR",
        status: "pending",
      },
      {
        caseTime: "15:00 น.",
        orRoom: "OR-1",
        eyeSide: "ตาซ้าย OS",
        patientName: "คุณมาลี แสงทอง",
        hn: "HN 66-04924",
        surgeon: "พญ. ศิริพร รัตนกุล",
        primaryLens: "Hoya Vivinex iSert +20.5 D",
        primaryLot: "LOT-2511H5",
        primaryExp: "Exp: 01/2027",
        backupLens: "+20.0 D / +21.0 D",
        backupNote: "จัดชุดสำรองครบ",
        status: "ready",
      },
      {
        caseTime: "09:00 น.",
        orRoom: "OR-2",
        eyeSide: "ตาขวา OD",
        patientName: "คุณอำนวย ศรีสุข",
        hn: "HN 66-04821",
        surgeon: "นพ. กิตติพงษ์ ชัยชนะ",
        primaryLens: "Alcon AcrySof IQ +21.0 D",
        primaryLot: "LOT-2601A8",
        primaryExp: "ตัดจ่ายแล้ว",
        backupLens: "+20.5 D / +21.5 D",
        backupNote: "คืนคลังแล้ว",
        status: "done",
      },
    ],
  });

  console.log("Seeded OptiStock IOL database successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
