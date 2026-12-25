"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Toast } from "@/components/Toast";

interface ReceiveRow {
  id: string;
  name: string;
  diopter: string;
  lotNo: string;
  expiryDate: string;
  cabinet: string;
  quantity: number;
}

export default function LensReceivePage() {
  const [source, setSource] = useState<"po" | "consignment">("po");
  const [poNumber, setPoNumber] = useState("PO-2569-0142");
  const [supplier, setSupplier] = useState("Alcon Laboratories (Thailand)");
  const [invoiceNo, setInvoiceNo] = useState("INV-ALC-2026-8841");
  const [receiveDate, setReceiveDate] = useState("2026-12-24");
  const [inspector, setInspector] = useState("ธนพล วงศ์สุวรรณ (คลังห้องผ่าตัดจักษุ OR 1)");
  const [note, setNote] = useState("");
  const [udiScan, setUdiScan] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const [rows, setRows] = useState<ReceiveRow[]>([
    {
      id: "1",
      name: "Alcon AcrySof IQ Monofocal",
      diopter: "+20.5 D",
      lotNo: "LOT-2612A1",
      expiryDate: "2028-11-30",
      cabinet: "ตู้ A1 (OR-1)",
      quantity: 4,
    },
    {
      id: "2",
      name: "Alcon AcrySof IQ Monofocal",
      diopter: "+21.0 D",
      lotNo: "LOT-2612A2",
      expiryDate: "2028-11-30",
      cabinet: "ตู้ A1 (OR-1)",
      quantity: 5,
    },
    {
      id: "3",
      name: "Alcon AcrySof IQ Monofocal",
      diopter: "+21.5 D",
      lotNo: "LOT-2612A3",
      expiryDate: "2028-10-31",
      cabinet: "ตู้ A1 (OR-1)",
      quantity: 3,
    },
  ]);

  const totalQty = rows.reduce((sum, r) => sum + Math.max(0, Number(r.quantity || 0)), 0);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const addRow = () => {
    const idx = rows.length + 1;
    setRows([
      ...rows,
      {
        id: String(Date.now()),
        name: "Alcon AcrySof IQ Monofocal",
        diopter: `+${21.5 + idx * 0.5} D`,
        lotNo: `LOT-2612A${idx}`,
        expiryDate: "2028-11-30",
        cabinet: source === "consignment" ? "ตู้ Consignment" : "ตู้ A1 (OR-1)",
        quantity: 2,
      },
    ]);
  };

  const updateRow = (id: string, field: keyof ReceiveRow, value: string | number) => {
    setRows(rows.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/receive", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source,
        poNumber,
        supplier,
        invoiceNo,
        receiveDate,
        inspector,
        note,
        items: rows,
      }),
    });
    if (res.ok) {
      showToast(`บันทึกรับเลนส์ IOL เข้าคลัง (${totalQty} ชิ้น) เรียบร้อยแล้ว`);
    }
  };

  return (
    <AppShell>
      <main className="flex-1 p-gutter-lg lg:p-gutter-xl pb-24 flex flex-col gap-gutter-xl max-w-6xl w-full mx-auto">
        <div className="flex flex-col gap-gutter-sm">
          <Link
            href="/lens-movements"
            className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-primary hover:underline w-fit"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              arrow_back
            </span>
            <span>กลับไปหน้ารับเข้า / ตัดจ่ายเคส OR</span>
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
                รับเลนส์แก้วตาเทียม (IOL) เข้าคลัง
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                ตรวจรับสินค้าตามใบสั่งซื้อ (PO) หรือรับเข้าคลังฝากขาย (Consignment) พร้อมบันทึก Lot No. และวันหมดอายุปลอดเชื้อ
              </p>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              เลขที่ใบรับ: RCV-2569-0084
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-xl">
          {/* Section 1 */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                1. ข้อมูลใบส่งของและประเภทคลัง
              </h2>
              <div className="inline-flex rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-xs gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => setSource("po")}
                  className={`px-gutter-md py-gutter-xs rounded font-label text-label-sm transition-colors duration-state-change ${
                    source === "po"
                      ? "bg-light-primary text-light-on-primary"
                      : "text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  รับตามใบสั่งซื้อ (PO)
                </button>
                <button
                  type="button"
                  onClick={() => setSource("consignment")}
                  className={`px-gutter-md py-gutter-xs rounded font-label text-label-sm transition-colors duration-state-change ${
                    source === "consignment"
                      ? "bg-light-primary text-light-on-primary"
                      : "text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  รับเข้า Consignment (ฝากขาย)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="po-select" className="font-label text-label-sm text-light-on-surface">
                  {source === "po" ? "อ้างอิงใบสั่งซื้อ (PO)" : "เลขที่สัญญา Consignment"}
                </label>
                <select
                  id="po-select"
                  value={poNumber}
                  onChange={(e) => setPoNumber(e.target.value)}
                  className="w-full px-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-mono text-mono-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                >
                  <option value="PO-2569-0142">PO-2569-0142 (Alcon)</option>
                  <option value="PO-2569-0141">PO-2569-0141 (J&amp;J Vision)</option>
                  <option value="PO-2569-0139">PO-2569-0139 (Carl Zeiss)</option>
                </select>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="supplier-select" className="font-label text-label-sm text-light-on-surface">
                  บริษัทผู้จำหน่าย
                </label>
                <select
                  id="supplier-select"
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  className="w-full px-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-body text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                >
                  <option value="Alcon Laboratories (Thailand)">Alcon Laboratories (Thailand)</option>
                  <option value="Johnson & Johnson Vision">Johnson &amp; Johnson Vision</option>
                  <option value="Carl Zeiss Meditec">Carl Zeiss Meditec</option>
                  <option value="Hoya Surgical Optics">Hoya Surgical Optics</option>
                </select>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="invoice-no" className="font-label text-label-sm text-light-on-surface">
                  เลขที่ใบส่งของ / Invoice
                </label>
                <input
                  id="invoice-no"
                  type="text"
                  value={invoiceNo}
                  onChange={(e) => setInvoiceNo(e.target.value)}
                  className="w-full px-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-mono text-mono-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="receive-date" className="font-label text-label-sm text-light-on-surface">
                  วันที่รับเข้าคลัง
                </label>
                <input
                  id="receive-date"
                  type="date"
                  value={receiveDate}
                  onChange={(e) => setReceiveDate(e.target.value)}
                  className="w-full px-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-mono text-mono-md text-light-on-surface tabular-nums focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Section 2 */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden flex flex-col">
            <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  2. รายการเลนส์ IOL ที่ตรวจรับ
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  สแกน UDI / GS1 Barcode ข้างกล่องเลนส์เพื่อดึงค่า Diopter, Lot No. และวันหมดอายุอัตโนมัติ
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm w-full md:w-auto">
                <div className="relative flex-1 md:w-72">
                  <span
                    className="material-symbols-outlined text-light-primary absolute left-3 top-1/2 -translate-y-1/2 text-headline-md pointer-events-none"
                    aria-hidden="true"
                  >
                    qr_code_scanner
                  </span>
                  <input
                    type="text"
                    value={udiScan}
                    onChange={(e) => setUdiScan(e.target.value)}
                    placeholder="สแกน Barcode UDI กล่องเลนส์..."
                    className="w-full pl-10 pr-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-mono text-mono-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={addRow}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-surface-container-lowest text-light-primary border border-light-primary rounded font-label text-label-sm hover:bg-light-surface-variant transition-colors duration-state-change shrink-0"
                >
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    add
                  </span>
                  <span>เพิ่มแถว</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                      รุ่นเลนส์ IOL / ค่า Diopter
                    </th>
                    <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                      Lot / Serial No.
                    </th>
                    <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                      หมดอายุปลอดเชื้อ
                    </th>
                    <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                      ตู้จัดเก็บ OR
                    </th>
                    <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant text-right whitespace-nowrap">
                      จำนวน (ชิ้น)
                    </th>
                    <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                      สภาพซีล
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className="px-gutter-lg py-gutter-md">
                        <div className="font-body text-body-sm text-light-on-surface">{row.name}</div>
                        <div className="font-mono text-mono-sm text-light-primary tabular-nums">
                          {row.diopter} • A-Const 118.7
                        </div>
                      </td>
                      <td className="px-gutter-md py-gutter-md">
                        <input
                          type="text"
                          value={row.lotNo}
                          onChange={(e) => updateRow(row.id, "lotNo", e.target.value)}
                          className="w-32 px-gutter-sm py-gutter-xs bg-light-surface-container-low border border-light-outline-variant rounded font-mono text-mono-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-gutter-md py-gutter-md">
                        <input
                          type="date"
                          value={row.expiryDate}
                          onChange={(e) => updateRow(row.id, "expiryDate", e.target.value)}
                          className="px-gutter-sm py-gutter-xs bg-light-surface-container-low border border-light-outline-variant rounded font-mono text-mono-sm text-light-on-surface tabular-nums focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-gutter-md py-gutter-md">
                        <select
                          value={row.cabinet}
                          onChange={(e) => updateRow(row.id, "cabinet", e.target.value)}
                          className="px-gutter-sm py-gutter-xs bg-light-surface-container-low border border-light-outline-variant rounded font-body text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                        >
                          <option value="ตู้ A1 (OR-1)">ตู้ A1 (OR-1)</option>
                          <option value="ตู้ B2 (OR-2)">ตู้ B2 (OR-2)</option>
                          <option value="ตู้ Consignment">ตู้ Consignment</option>
                        </select>
                      </td>
                      <td className="px-gutter-md py-gutter-md text-right">
                        <input
                          type="number"
                          min={1}
                          value={row.quantity}
                          onChange={(e) => updateRow(row.id, "quantity", Math.max(1, Number(e.target.value)))}
                          className="w-20 text-right px-gutter-sm py-gutter-xs bg-light-surface-container-low border border-light-outline-variant rounded font-mono text-mono-md text-light-on-surface tabular-nums focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-gutter-lg py-gutter-md whitespace-nowrap">
                        <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm">
                          ซีลปกติ
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 3 */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="inspector-name" className="font-label text-label-sm text-light-on-surface">
                  เจ้าหน้าที่ผู้ตรวจรับเข้าคลัง
                </label>
                <input
                  id="inspector-name"
                  type="text"
                  value={inspector}
                  onChange={(e) => setInspector(e.target.value)}
                  className="w-full px-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-body text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="receive-note" className="font-label text-label-sm text-light-on-surface">
                  หมายเหตุการตรวจรับ
                </label>
                <input
                  id="receive-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="ระบุสภาพกล่องปลอดเชื้อหรือหมายเหตุเพิ่มเติม (ถ้ามี)..."
                  className="w-full px-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  ยอดรวมตรวจรับครั้งนี้:
                </span>
                <span className="font-headline text-headline-md text-light-primary tabular-nums">
                  {totalQty} ชิ้น
                </span>
              </div>

              <div className="flex items-center justify-end gap-gutter-sm">
                <Link
                  href="/lens-movements"
                  className="px-gutter-lg py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
                >
                  ยกเลิก
                </Link>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    inventory
                  </span>
                  <span>ยืนยันรับเลนส์เข้าคลัง</span>
                </button>
              </div>
            </div>
          </section>
        </form>
      </main>
      <Toast message={toast} onClose={() => setToast(null)} />
    </AppShell>
  );
}
