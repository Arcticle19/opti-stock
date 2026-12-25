"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { getLensStatus, getDaysUntilExpiry, formatThaiDate } from "@/lib/helpers";

interface LensItem {
  id: string;
  sku: string;
  name: string;
  brand: string;
  iolType: string;
  stockType: string;
  diopter: string;
  lotNo: string;
  expiryDate: string | null;
  quantity: number;
  minStock: number;
  cabinet: string;
}

export default function LensInventoryPage() {
  const [lenses, setLenses] = useState<LensItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | "out" | "low" | "normal">("all");
  const [stockTypeFilter, setStockTypeFilter] = useState("all");
  const [iolTypeFilter, setIolTypeFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/lenses")
      .then((r) => r.json())
      .then((d) => setLenses(d.lenses || []))
      .catch(() => {});
  }, []);

  const enriched = lenses.map((l) => ({
    ...l,
    computedStatus: getLensStatus(l.quantity, l.minStock, l.expiryDate),
    daysLeft: getDaysUntilExpiry(l.expiryDate),
  }));

  const counts = {
    all: enriched.length,
    out: enriched.filter((l) => l.computedStatus === "out").length,
    low: enriched.filter((l) => l.computedStatus === "low").length,
    normal: enriched.filter((l) => l.computedStatus === "normal").length,
  };

  const filtered = enriched.filter((row) => {
    const matchStatus = statusFilter === "all" || row.computedStatus === statusFilter;
    const matchStock = stockTypeFilter === "all" || row.stockType === stockTypeFilter;
    const matchIol = iolTypeFilter === "all" || row.iolType === iolTypeFilter;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      row.name.toLowerCase().includes(q) ||
      row.sku.toLowerCase().includes(q) ||
      row.lotNo.toLowerCase().includes(q) ||
      row.diopter.toLowerCase().includes(q);
    return matchStatus && matchStock && matchIol && matchQuery;
  });

  return (
    <AppShell
      searchValue={search}
      onSearchChange={setSearch}
      alertCount={counts.out + counts.low}
    >
      <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-7xl w-full mx-auto">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
              จัดการสต็อกเลนส์แก้วตาเทียม (IOL Inventory)
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              ตรวจสอบ Lot No. วันหมดอายุ ค่า Diopter และประเภทสต็อก (คลังโรงพยาบาล / Consignment)
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <Link
              href="/lens-form?mode=add"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                add_circle
              </span>
              <span>เพิ่มข้อมูล IOL ใหม่</span>
            </Link>
          </div>
        </div>

        {/* Filter & Control Bar */}
        <section
          aria-label="ตัวกรองสต็อก IOL"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
        >
          <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="กรองตามสถานะสต็อก">
            {[
              { key: "all", label: `ทั้งหมด (${counts.all})` },
              { key: "out", label: `หมดสต็อก (${counts.out})` },
              { key: "low", label: `ใกล้หมดอายุ / ต่ำ (${counts.low})` },
              { key: "normal", label: `พร้อมใช้ (${counts.normal})` },
            ].map((chip) => {
              const active = statusFilter === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(chip.key as "all" | "out" | "low" | "normal")}
                  className={
                    active
                      ? "px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-sm transition-colors duration-state-change"
                      : "px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:text-light-on-surface font-label text-label-sm transition-colors duration-state-change"
                  }
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <select
              aria-label="เลือกประเภทสต็อก"
              value={stockTypeFilter}
              onChange={(e) => setStockTypeFilter(e.target.value)}
              className="px-gutter-md py-gutter-xs bg-light-surface-container-lowest border border-light-outline-variant rounded font-body text-body-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            >
              <option value="all">ประเภท: ทั้งหมด</option>
              <option value="Hospital">คลังโรงพยาบาล</option>
              <option value="Consignment">Consignment (ฝากขาย)</option>
            </select>

            <select
              aria-label="เลือกชนิดเลนส์ IOL"
              value={iolTypeFilter}
              onChange={(e) => setIolTypeFilter(e.target.value)}
              className="px-gutter-md py-gutter-xs bg-light-surface-container-lowest border border-light-outline-variant rounded font-body text-body-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            >
              <option value="all">ชนิด IOL: ทั้งหมด</option>
              <option value="Monofocal">Monofocal</option>
              <option value="Toric">Toric</option>
              <option value="Multifocal">Multifocal / Trifocal</option>
              <option value="EDOF">EDOF</option>
            </select>
          </div>
        </section>

        {/* Data Table */}
        <section
          aria-label="ตารางรายการเลนส์ IOL ในคลัง"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden"
        >
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant">
                    รุ่น IOL / Lot No.
                  </th>
                  <th className="px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant">
                    ชนิด / ประเภท
                  </th>
                  <th className="px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant">
                    Diopter (D)
                  </th>
                  <th className="px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant">
                    วันหมดอายุ
                  </th>
                  <th className="px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant text-right">
                    คงเหลือ
                  </th>
                  <th className="px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant">
                    สถานะ
                  </th>
                  <th className="px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant text-right">
                    จัดการ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filtered.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                  >
                    <td className="px-gutter-lg py-gutter-md">
                      <div className="font-body text-body-md text-light-on-surface">{row.name}</div>
                      <div className="font-mono text-mono-sm text-light-on-surface-variant">
                        {row.lotNo !== "-" ? row.lotNo : row.sku} • {row.cabinet}
                      </div>
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-light-on-surface">
                      {row.iolType} • {row.stockType === "Hospital" ? "คลัง รพ." : "Consignment"}
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface tabular-nums">
                      {row.diopter}
                    </td>
                    <td
                      className={`px-gutter-lg py-gutter-md font-mono text-mono-sm tabular-nums ${
                        row.daysLeft !== null && row.daysLeft <= 30
                          ? "text-light-error"
                          : "text-light-on-surface-variant"
                      }`}
                    >
                      {row.expiryDate
                        ? `${formatThaiDate(row.expiryDate)}${
                            row.daysLeft !== null && row.daysLeft <= 45 ? ` (${row.daysLeft} วัน)` : ""
                          }`
                        : "-"}
                    </td>
                    <td
                      className={`px-gutter-lg py-gutter-md font-mono text-mono-md text-right tabular-nums ${
                        row.computedStatus === "out"
                          ? "text-light-error"
                          : row.computedStatus === "low"
                          ? "text-warning"
                          : "text-light-on-surface"
                      }`}
                    >
                      {row.quantity} ชิ้น
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      {row.computedStatus === "out" && (
                        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-error-container text-light-on-error-container font-label text-label-sm">
                          <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                            error
                          </span>
                          <span>หมดสต็อก</span>
                        </span>
                      )}
                      {row.computedStatus === "low" && (
                        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm">
                          <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                            warning
                          </span>
                          <span>ใกล้หมดอายุ</span>
                        </span>
                      )}
                      {row.computedStatus === "normal" && (
                        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm">
                          <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                            check_circle
                          </span>
                          <span>พร้อมใช้</span>
                        </span>
                      )}
                    </td>
                    <td className="px-gutter-lg py-gutter-md text-right">
                      {row.computedStatus === "out" ? (
                        <Link
                          href="/purchase-orders"
                          className="px-gutter-sm py-gutter-xs bg-light-primary text-light-on-primary rounded font-label text-label-sm hover:bg-light-primary-container transition-colors duration-state-change"
                        >
                          {row.stockType === "Consignment" ? "เบิกบริษัท" : "สั่งเติม"}
                        </Link>
                      ) : (
                        <Link
                          href={`/lens-form?id=${row.id}`}
                          className="px-gutter-sm py-gutter-xs bg-light-surface-container-low border border-light-outline-variant rounded font-label text-label-sm text-light-on-surface hover:bg-light-surface-container"
                        >
                          แก้ไข
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-gutter-lg py-gutter-md bg-light-surface-container-low border-t border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              แสดง {filtered.length} จาก {lenses.length} รายการ
            </span>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
