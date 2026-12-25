"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { getDaysUntilExpiry, formatThaiDate } from "@/lib/helpers";

interface LensItem {
  id: string;
  sku: string;
  name: string;
  iolType: string;
  stockType: string;
  diopter: string;
  lotNo: string;
  expiryDate: string | null;
  quantity: number;
  minStock: number;
  cabinet: string;
}

interface MovementItem {
  id: string;
  type: string;
  lensName: string;
  diopterSpec: string;
  lotNo: string;
  reference: string;
  quantity: number;
}

interface OrCaseItem {
  id: string;
  caseTime: string;
  orRoom: string;
  eyeSide: string;
  hn: string;
  primaryLens: string;
  primaryLot: string;
  status: string;
}

export default function LensDashboardPage() {
  const [lenses, setLenses] = useState<LensItem[]>([]);
  const [movements, setMovements] = useState<MovementItem[]>([]);
  const [orCases, setOrCases] = useState<OrCaseItem[]>([]);
  const [activeTab, setActiveTab] = useState<"fefo" | "out" | "or">("fefo");
  const [search, setSearch] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/lenses").then((r) => r.json()),
      fetch("/api/movements").then((r) => r.json()),
      fetch("/api/or-cases").then((r) => r.json()),
    ])
      .then(([lensData, movData, orData]) => {
        setLenses(lensData.lenses || []);
        setMovements((movData.movements || []).slice(0, 3));
        setOrCases(orData.cases || []);
      })
      .catch(() => {});
  }, []);

  const outOfStock = lenses.filter((l) => l.quantity <= 0);
  const expiringLots = lenses.filter((l) => {
    const d = getDaysUntilExpiry(l.expiryDate);
    return l.quantity > 0 && d !== null && d <= 45;
  });
  const totalReadyQty = lenses.reduce((sum, l) => sum + Math.max(0, l.quantity), 0);
  const activeOrCases = orCases.filter((c) => c.status !== "done");

  const typeCounts = {
    Monofocal: lenses.filter((l) => l.iolType === "Monofocal").reduce((s, l) => s + l.quantity, 0),
    Toric: lenses.filter((l) => l.iolType === "Toric").reduce((s, l) => s + l.quantity, 0),
    Multifocal: lenses.filter((l) => l.iolType === "Multifocal").reduce((s, l) => s + l.quantity, 0),
    EDOF: lenses.filter((l) => l.iolType === "EDOF").reduce((s, l) => s + l.quantity, 0),
  };

  return (
    <AppShell
      searchValue={search}
      onSearchChange={setSearch}
      alertCount={outOfStock.length + expiringLots.length}
    >
      <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-xl max-w-7xl w-full mx-auto">
        {/* Page Title Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
              ภาพรวมคลังเลนส์แก้วตาเทียม (IOL)
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              ติดตาม Lot ใกล้หมดอายุ (FEFO) ค่า Diopter ที่หมดสต็อก และคิวจองเลนส์สำหรับห้องผ่าตัดจักษุ
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              อัปเดตล่าสุด: 24/12/2026 08:00
            </span>
            <Link
              href="/lens-inventory"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                inventory_2
              </span>
              <span>ดูคลังทั้งหมด</span>
            </Link>
          </div>
        </div>

        {/* Urgent Alert Banner */}
        <section
          aria-label="แจ้งเตือนเร่งด่วน"
          className="bg-light-error-container border border-light-error rounded p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"
        >
          <div className="flex items-start gap-gutter-md">
            <span
              className="material-symbols-outlined text-light-on-error-container text-headline-lg shrink-0"
              aria-hidden="true"
            >
              warning
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-sm text-light-on-error-container">
                แจ้งเตือนด่วน: พบ {expiringLots.length} Lot ใกล้หมดอายุ (&lt; 45 วัน) และ{" "}
                {outOfStock.length} ค่า Diopter หมดสต็อก
              </h2>
              <p className="font-body text-body-sm text-light-on-error-container text-pretty">
                มีเคสผ่าตัดต้อกระจกที่รอใช้เลนส์ {activeOrCases.length} เคส กรุณาตรวจสอบ Lot FEFO
                หรือเบิก Consignment
              </p>
            </div>
          </div>
          <Link
            href="/lens-inventory"
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm bg-light-error text-light-on-error rounded font-label text-label-lg shrink-0 hover:opacity-90 transition-opacity duration-state-change"
          >
            <span>ตรวจสอบคลัง IOL</span>
          </Link>
        </section>

        {/* 3 KPI Cards */}
        <section aria-label="ตัวชี้วัดหลัก" className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h3 className="font-title text-title-sm text-light-on-surface-variant">
                ค่า Diopter หมดสต็อก
              </h3>
              <span className="material-symbols-outlined text-light-error" aria-hidden="true">
                visibility_off
              </span>
            </header>
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <p className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
                {outOfStock.length}{" "}
                <span className="font-body text-body-md text-light-on-surface-variant">เบอร์</span>
              </p>
              <span
                role="status"
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-error-container text-light-on-error-container font-label text-label-sm"
              >
                ต้องเติมด่วน
              </span>
            </div>
          </article>

          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h3 className="font-title text-title-sm text-light-on-surface-variant">
                Lot ใกล้หมดอายุ (FEFO)
              </h3>
              <span className="material-symbols-outlined text-warning" aria-hidden="true">
                event_busy
              </span>
            </header>
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <p className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
                {expiringLots.length}{" "}
                <span className="font-body text-body-md text-light-on-surface-variant">Lot</span>
              </p>
              <span
                role="status"
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm"
              >
                เร่งใช้ตาม FEFO
              </span>
            </div>
          </article>

          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h3 className="font-title text-title-sm text-light-on-surface-variant">
                เลนส์ IOL พร้อมผ่าตัด
              </h3>
              <span className="material-symbols-outlined text-success" aria-hidden="true">
                check_circle
              </span>
            </header>
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <p className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
                {totalReadyQty.toLocaleString()}{" "}
                <span className="font-body text-body-md text-light-on-surface-variant">ชิ้น</span>
              </p>
              <span
                role="status"
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm"
              >
                รวม Consignment
              </span>
            </div>
          </article>
        </section>

        {/* 2-Column Split */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl items-start">
          {/* Left 7 Columns: Tabbed Urgent Queues */}
          <div className="xl:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                รายการเฝ้าระวังคลัง IOL
              </h2>
              <Link
                href="/lens-inventory"
                className="font-label text-label-sm text-light-primary hover:underline"
              >
                ดูทั้งหมดในคลัง →
              </Link>
            </div>

            <div>
              <div
                role="tablist"
                aria-label="หมวดหมู่การแจ้งเตือนสต็อก IOL"
                className="flex items-center gap-gutter-lg border-b border-light-outline-variant overflow-x-auto"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={activeTab === "fefo"}
                  onClick={() => setActiveTab("fefo")}
                  className={`px-gutter-sm py-gutter-md border-b-2 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ${
                    activeTab === "fefo"
                      ? "border-light-primary text-light-primary"
                      : "border-transparent text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  ใกล้หมดอายุ FEFO ({expiringLots.length})
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={activeTab === "out"}
                  onClick={() => setActiveTab("out")}
                  className={`px-gutter-sm py-gutter-md border-b-2 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ${
                    activeTab === "out"
                      ? "border-light-primary text-light-primary"
                      : "border-transparent text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  Diopter หมดสต็อก ({outOfStock.length})
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={activeTab === "or"}
                  onClick={() => setActiveTab("or")}
                  className={`px-gutter-sm py-gutter-md border-b-2 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ${
                    activeTab === "or"
                      ? "border-light-primary text-light-primary"
                      : "border-transparent text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  จองเคสผ่าตัดวันนี้ ({activeOrCases.length})
                </button>
              </div>

              {activeTab === "fefo" && (
                <div className="pt-gutter-md overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                      <tr>
                        <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">
                          รุ่น IOL / Lot No.
                        </th>
                        <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">
                          Diopter
                        </th>
                        <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant text-right">
                          หมดอายุ / คงเหลือ
                        </th>
                        <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant text-right">
                          ดำเนินการ
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {expiringLots.map((item) => {
                        const days = getDaysUntilExpiry(item.expiryDate);
                        return (
                          <tr key={item.id} className="hover:bg-light-surface-container-low">
                            <td className="px-gutter-md py-gutter-md">
                              <div className="font-body text-body-md text-light-on-surface">
                                {item.name}
                              </div>
                              <div className="font-mono text-mono-sm text-light-on-surface-variant">
                                {item.lotNo} • {item.cabinet}
                              </div>
                            </td>
                            <td className="px-gutter-md py-gutter-md font-mono text-mono-md text-light-on-surface tabular-nums">
                              {item.diopter}
                            </td>
                            <td
                              className={`px-gutter-md py-gutter-md font-mono text-mono-sm text-right tabular-nums ${
                                days !== null && days <= 30 ? "text-light-error" : "text-warning"
                              }`}
                            >
                              {formatThaiDate(item.expiryDate)} ({days} วัน) • {item.quantity} ชิ้น
                            </td>
                            <td className="px-gutter-md py-gutter-md text-right">
                              <Link
                                href="/or-schedule"
                                className="px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary rounded font-label text-label-sm hover:bg-light-primary-container transition-colors duration-state-change"
                              >
                                จองเคส OR
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === "out" && (
                <div className="pt-gutter-md overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                      <tr>
                        <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">
                          รุ่น IOL / แบรนด์
                        </th>
                        <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">
                          ค่า Diopter
                        </th>
                        <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant text-right">
                          คงเหลือ / Min
                        </th>
                        <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant text-right">
                          ดำเนินการ
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {outOfStock.map((item) => (
                        <tr key={item.id} className="hover:bg-light-surface-container-low">
                          <td className="px-gutter-md py-gutter-md">
                            <div className="font-body text-body-md text-light-on-surface">
                              {item.name}
                            </div>
                            <div className="font-mono text-mono-sm text-light-on-surface-variant">
                              {item.sku}
                            </div>
                          </td>
                          <td className="px-gutter-md py-gutter-md font-mono text-mono-md text-light-on-surface tabular-nums">
                            {item.diopter}
                          </td>
                          <td className="px-gutter-md py-gutter-md font-mono text-mono-md text-light-error text-right tabular-nums">
                            {item.quantity} / {item.minStock} ชิ้น
                          </td>
                          <td className="px-gutter-md py-gutter-md text-right">
                            <Link
                              href="/purchase-orders"
                              className="px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary rounded font-label text-label-sm"
                            >
                              สั่งเติม (PO)
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === "or" && (
                <div className="pt-gutter-md overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                      <tr>
                        <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">
                          HN ผู้ป่วย / ห้องผ่าตัด
                        </th>
                        <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">
                          รุ่น IOL &amp; Diopter
                        </th>
                        <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant text-right">
                          Lot No. ที่ล็อกไว้
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {activeOrCases.map((c) => (
                        <tr key={c.id} className="hover:bg-light-surface-container-low">
                          <td className="px-gutter-md py-gutter-md">
                            <div className="font-body text-body-md text-light-on-surface">
                              {c.hn} ({c.eyeSide})
                            </div>
                            <div className="font-mono text-mono-sm text-light-on-surface-variant">
                              {c.orRoom} • {c.caseTime}
                            </div>
                          </td>
                          <td className="px-gutter-md py-gutter-md font-mono text-mono-md text-light-on-surface tabular-nums">
                            {c.primaryLens}
                          </td>
                          <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-light-primary text-right tabular-nums">
                            {c.primaryLot}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Right 5 Columns: Stock Health & Recent Movements */}
          <div className="xl:col-span-5 flex flex-col gap-gutter-xl">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  สัดส่วนความพร้อมตามชนิด IOL
                </h2>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  เป้าหมาย 95%
                </span>
              </div>

              <div className="flex flex-col gap-gutter-md">
                {[
                  { label: "Monofocal (เลนส์ระยะเดียว)", qty: typeCounts.Monofocal, pct: 96, color: "bg-success" },
                  { label: "Toric (แก้สายตาเอียง)", qty: typeCounts.Toric, pct: 84, color: "bg-warning" },
                  { label: "Multifocal / Trifocal", qty: typeCounts.Multifocal, pct: 92, color: "bg-light-primary" },
                  { label: "EDOF (ระยะต่อเนื่อง)", qty: typeCounts.EDOF, pct: 95, color: "bg-light-primary" },
                ].map((bar) => (
                  <div key={bar.label} className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-body text-body-sm text-light-on-surface">{bar.label}</span>
                      <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                        {bar.qty} ชิ้น ({bar.pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-light-surface-container rounded-full overflow-hidden">
                      <div className={`h-full ${bar.color} rounded-full`} style={{ width: `${bar.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  ความเคลื่อนไหวคลัง OR ล่าสุด
                </h2>
                <Link
                  href="/lens-movements"
                  className="font-label text-label-sm text-light-primary hover:underline"
                >
                  ดูทั้งหมด
                </Link>
              </div>

              <ul className="divide-y divide-light-outline-variant">
                {movements.map((m) => (
                  <li key={m.id} className="py-gutter-sm flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      <span
                        className={`material-symbols-outlined shrink-0 ${
                          m.type === "issue"
                            ? "text-light-error"
                            : m.type === "receive"
                            ? "text-success"
                            : "text-light-primary"
                        }`}
                        aria-hidden="true"
                      >
                        {m.type === "issue" ? "output" : m.type === "receive" ? "input" : "lock"}
                      </span>
                      <div className="min-w-0">
                        <p className="font-body text-body-sm text-light-on-surface truncate">
                          {m.reference}
                        </p>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                          {m.lensName} • {m.lotNo}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-mono text-mono-md tabular-nums shrink-0 ${
                        m.quantity < 0 ? "text-light-error" : "text-success"
                      }`}
                    >
                      {m.quantity > 0 ? `+${m.quantity}` : m.quantity} ชิ้น
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
