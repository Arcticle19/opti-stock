"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Toast } from "@/components/Toast";
import { formatThaiDateTime } from "@/lib/helpers";

interface Movement {
  id: string;
  type: string;
  lensName: string;
  diopterSpec: string;
  lotNo: string;
  expiryLabel: string;
  reference: string;
  referenceSub: string;
  quantity: number;
  recordedBy: string;
  createdAt: string;
}

export default function LensMovementsPage() {
  const [movements, setMovements] = useState<Movement[]>([]);
  const [mode, setMode] = useState<"issue" | "receive">("issue");
  const [lotInput, setLotInput] = useState("LOT-2603P1 • Clareon PanOptix +20.0 D");
  const [reference, setReference] = useState("HN 66-04905 • OR-1");
  const [quantity, setQuantity] = useState(1);
  const [filter, setFilter] = useState<"all" | "issue" | "receive" | "return">("all");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const loadMovements = () => {
    fetch("/api/movements")
      .then((r) => r.json())
      .then((d) => setMovements(d.movements || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadMovements();
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleModeChange = (nextMode: "issue" | "receive") => {
    setMode(nextMode);
    setReference(nextMode === "issue" ? "HN 66-04905 • OR-1" : "PO-2569-0142 • Alcon");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/movements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode, lotInput, reference, quantity }),
    });
    if (res.ok) {
      showToast(
        mode === "issue"
          ? "บันทึกตัดจ่ายเลนส์ IOL สำหรับเคส OR เรียบร้อยแล้ว"
          : "บันทึกรับเข้าคลัง IOL เรียบร้อยแล้ว"
      );
      loadMovements();
    }
  };

  const filtered = movements.filter((m) => {
    const matchType = filter === "all" || m.type === filter;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      m.lensName.toLowerCase().includes(q) ||
      m.lotNo.toLowerCase().includes(q) ||
      m.reference.toLowerCase().includes(q);
    return matchType && matchQuery;
  });

  const counts = {
    all: movements.length,
    issue: movements.filter((m) => m.type === "issue").length,
    receive: movements.filter((m) => m.type === "receive").length,
    return: movements.filter((m) => m.type === "return").length,
  };

  return (
    <AppShell
      searchPlaceholder="ค้นหารุ่น IOL, Lot No., HN ผู้ป่วย..."
      searchValue={search}
      onSearchChange={setSearch}
    >
      <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-xl max-w-7xl w-full mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
              รับเข้าและตัดจ่ายเลนส์ IOL
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              บันทึกการรับเลนส์เข้าคลังจากผู้จำหน่าย และสแกน Barcode / Lot No. ตัดจ่ายหลังผ่าตัดห้อง OR
            </p>
          </div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            24/12/2026
          </span>
        </div>

        {/* Quick Scan Form */}
        <section
          aria-label="บันทึกรายการรับเข้าหรือตัดจ่ายด่วน"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-light-primary text-headline-md" aria-hidden="true">
                qr_code_scanner
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                สแกนบันทึกความเคลื่อนไหว (UDI / Lot No.)
              </h2>
            </div>
            <div className="inline-flex rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-xs gap-gutter-xs">
              <button
                type="button"
                onClick={() => handleModeChange("issue")}
                className={`px-gutter-md py-gutter-xs rounded font-label text-label-sm transition-colors duration-state-change ${
                  mode === "issue"
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                ตัดจ่ายเคส OR
              </button>
              <button
                type="button"
                onClick={() => handleModeChange("receive")}
                className={`px-gutter-md py-gutter-xs rounded font-label text-label-sm transition-colors duration-state-change ${
                  mode === "receive"
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                รับเข้าคลัง
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md items-end">
            <div className="flex flex-col gap-gutter-xs lg:col-span-2">
              <label htmlFor="scan-lot" className="font-label text-label-sm text-light-on-surface">
                รหัส UDI / Lot No. เลนส์
              </label>
              <input
                id="scan-lot"
                type="text"
                value={lotInput}
                onChange={(e) => setLotInput(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-mono text-mono-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="scan-ref" className="font-label text-label-sm text-light-on-surface">
                {mode === "issue" ? "HN ผู้ป่วย / ห้อง OR" : "เลขที่ใบสั่งซื้อ (PO) / ผู้จำหน่าย"}
              </label>
              <input
                id="scan-ref"
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-body text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="scan-qty" className="font-label text-label-sm text-light-on-surface">
                จำนวน (ชิ้น)
              </label>
              <input
                id="scan-qty"
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className="w-full px-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-mono text-mono-md text-light-on-surface tabular-nums focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                check_circle
              </span>
              <span>{mode === "issue" ? "ยืนยันตัดจ่าย" : "ยืนยันรับเข้า"}</span>
            </button>
          </form>
        </section>

        {/* History Table */}
        <section
          aria-label="ประวัติการรับเข้าและตัดจ่าย"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden flex flex-col"
        >
          <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              {[
                { key: "all", label: `ทั้งหมด (${counts.all})` },
                { key: "issue", label: `ตัดจ่ายเคส OR (${counts.issue})` },
                { key: "receive", label: `รับเข้าคลัง (${counts.receive})` },
                { key: "return", label: `คืนคลังจาก OR (${counts.return})` },
              ].map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => setFilter(chip.key as "all" | "issue" | "receive" | "return")}
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-state-change ${
                    filter === chip.key
                      ? "bg-light-primary text-light-on-primary"
                      : "bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              แสดง {filtered.length} รายการล่าสุด
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                    วัน-เวลา
                  </th>
                  <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                    ประเภท
                  </th>
                  <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                    รุ่นเลนส์ IOL &amp; Diopter
                  </th>
                  <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                    Lot No. / หมดอายุ
                  </th>
                  <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                    อ้างอิง (OR / PO)
                  </th>
                  <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant text-right whitespace-nowrap">
                    จำนวน
                  </th>
                  <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                    ผู้บันทึก
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-light-surface-container-low transition-colors duration-state-change">
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {formatThaiDateTime(m.createdAt)}
                    </td>
                    <td className="px-gutter-md py-gutter-md whitespace-nowrap">
                      {m.type === "issue" && (
                        <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-light-error-container text-light-on-error-container font-label text-label-sm">
                          ตัดจ่าย OR
                        </span>
                      )}
                      {m.type === "receive" && (
                        <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm">
                          รับเข้าคลัง
                        </span>
                      )}
                      {m.type === "return" && (
                        <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm">
                          คืนคลัง OR
                        </span>
                      )}
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <div className="font-body text-body-sm text-light-on-surface">{m.lensName}</div>
                      <div className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {m.diopterSpec}
                      </div>
                    </td>
                    <td className="px-gutter-md py-gutter-md whitespace-nowrap">
                      <div className="font-mono text-mono-sm text-light-on-surface">{m.lotNo}</div>
                      <div className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {m.expiryLabel}
                      </div>
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <div className="font-body text-body-sm text-light-on-surface">{m.reference}</div>
                      <div className="font-body text-body-sm text-light-on-surface-variant">
                        {m.referenceSub}
                      </div>
                    </td>
                    <td
                      className={`px-gutter-md py-gutter-md text-right font-mono text-mono-md tabular-nums whitespace-nowrap ${
                        m.quantity < 0 ? "text-light-error" : "text-success"
                      }`}
                    >
                      {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">
                      {m.recordedBy}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <Toast message={toast} onClose={() => setToast(null)} />
    </AppShell>
  );
}
