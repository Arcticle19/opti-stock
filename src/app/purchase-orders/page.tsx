"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Toast } from "@/components/Toast";

interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplier: string;
  itemsSummary: string;
  dueDate: string;
  totalQty: number;
  receivedQty: number;
  totalAmount: number;
  status: string;
}

interface Consignment {
  id: string;
  consignor: string;
  billingCycle: string;
  stockInOr: number;
  usedThisMonth: number;
  pendingAmount: number;
}

export default function PurchaseOrdersPage() {
  const [pos, setPos] = useState<PurchaseOrder[]>([]);
  const [consignments, setConsignments] = useState<Consignment[]>([]);
  const [tab, setTab] = useState<"po" | "consignment">("po");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const loadData = () => {
    fetch("/api/purchase-orders")
      .then((r) => r.json())
      .then((d) => {
        setPos(d.purchaseOrders || []);
        setConsignments(d.consignments || []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleCreatePo = async () => {
    const res = await fetch("/api/purchase-orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        supplier: "Alcon Laboratories",
        itemsSummary: "AcrySof IQ Monofocal (+20.5 D, +21.0 D)",
        dueDate: "30/12/2026",
        totalQty: 10,
        totalAmount: 48000,
      }),
    });
    if (res.ok) {
      showToast("สร้างใบสั่งซื้อ (PO) ใหม่เรียบร้อยแล้ว");
      loadData();
    }
  };

  const pendingPoQty = pos.filter((p) => p.status !== "completed").reduce((s, p) => s + p.totalQty, 0);
  const totalConsUsed = consignments.reduce((s, c) => s + c.usedThisMonth, 0);
  const totalConsAmount = consignments.reduce((s, c) => s + c.pendingAmount, 0);

  const filteredPos = pos.filter((p) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      p.poNumber.toLowerCase().includes(q) ||
      p.supplier.toLowerCase().includes(q) ||
      p.itemsSummary.toLowerCase().includes(q)
    );
  });

  return (
    <AppShell
      searchPlaceholder="ค้นหาเลขที่ PO, บริษัทผู้จำหน่าย, รุ่น IOL..."
      searchValue={search}
      onSearchChange={setSearch}
    >
      <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-xl max-w-7xl w-full mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
              สั่งซื้อและคลังฝากขาย (Consignment)
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              ติดตามใบสั่งซื้อเข้าคลังโรงพยาบาล และสรุปยอดตัดจ่ายเลนส์ Consignment เพื่อวางบิลรายเดือน
            </p>
          </div>
          <button
            type="button"
            onClick={handleCreatePo}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              post_add
            </span>
            <span>สร้างใบสั่งซื้อ (PO)</span>
          </button>
        </div>

        {/* KPI Strip */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              ใบสั่งซื้อรอส่งมอบ
            </span>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
                {pos.filter((p) => p.status !== "completed").length} ใบ
              </span>
              <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                รวม {pendingPoQty} ชิ้น
              </span>
            </div>
          </div>

          <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              ตัดจ่าย Consignment รอวางบิล
            </span>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
                {totalConsUsed} ชิ้น
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                ฿{totalConsAmount.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Diopter ต่ำกว่า Min Stock
            </span>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-display text-display-lg-mobile lg:text-display-lg text-light-error tabular-nums">
                2 ค่า
              </span>
              <span className="font-label text-label-sm text-light-error">แนะนำสั่งเติม</span>
            </div>
          </div>
        </section>

        {/* Tabbed Table */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden flex flex-col">
          <div className="border-b border-light-outline-variant px-gutter-lg flex items-center gap-gutter-lg overflow-x-auto" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "po"}
              onClick={() => setTab("po")}
              className={`py-gutter-md border-b-2 font-label text-label-lg whitespace-nowrap ${
                tab === "po"
                  ? "border-light-primary text-light-primary"
                  : "border-transparent text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              ใบสั่งซื้อคลังโรงพยาบาล ({pos.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "consignment"}
              onClick={() => setTab("consignment")}
              className={`py-gutter-md border-b-2 font-label text-label-lg whitespace-nowrap ${
                tab === "consignment"
                  ? "border-light-primary text-light-primary"
                  : "border-transparent text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              สรุปตัดจ่าย Consignment ({consignments.length} บริษัท)
            </button>
          </div>

          {tab === "po" ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                      เลขที่ใบสั่งซื้อ
                    </th>
                    <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                      บริษัทผู้จำหน่าย / รายการ IOL
                    </th>
                    <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                      กำหนดส่งมอบ
                    </th>
                    <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant text-right whitespace-nowrap">
                      จำนวน / มูลค่า
                    </th>
                    <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                      สถานะ
                    </th>
                    <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant text-right whitespace-nowrap">
                      จัดการ
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {filteredPos.map((po) => (
                    <tr key={po.id} className="hover:bg-light-surface-container-low">
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-primary whitespace-nowrap">
                        {po.poNumber}
                      </td>
                      <td className="px-gutter-md py-gutter-md">
                        <div className="font-body text-body-sm text-light-on-surface">{po.supplier}</div>
                        <div className="font-mono text-mono-sm text-light-on-surface-variant">
                          {po.itemsSummary}
                        </div>
                      </td>
                      <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-light-on-surface tabular-nums whitespace-nowrap">
                        {po.dueDate}
                      </td>
                      <td className="px-gutter-md py-gutter-md text-right whitespace-nowrap">
                        <div className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                          {po.totalQty} ชิ้น
                        </div>
                        <div className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          ฿{po.totalAmount.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-gutter-md py-gutter-md whitespace-nowrap">
                        {po.status === "pending" && (
                          <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                            รอส่งมอบ
                          </span>
                        )}
                        {po.status === "partial" && (
                          <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-surface-variant text-light-primary font-label text-label-sm">
                            ส่งมอบบางส่วน ({po.receivedQty}/{po.totalQty})
                          </span>
                        )}
                        {po.status === "completed" && (
                          <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                            ตรวจรับครบ
                          </span>
                        )}
                      </td>
                      <td className="px-gutter-lg py-gutter-md text-right whitespace-nowrap">
                        {po.status === "completed" ? (
                          <span className="font-label text-label-sm text-light-on-surface-variant">
                            ปิด PO แล้ว
                          </span>
                        ) : (
                          <Link
                            href="/lens-receive"
                            className="font-label text-label-sm text-light-primary hover:underline"
                          >
                            {po.status === "partial" ? "รับส่วนที่เหลือ" : "ตรวจรับเข้าคลัง"}
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                      บริษัทผู้ฝากขาย (Consignor)
                    </th>
                    <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant text-right whitespace-nowrap">
                      สต็อกฝากขายใน OR
                    </th>
                    <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant text-right whitespace-nowrap">
                      ตัดจ่ายเดือนนี้
                    </th>
                    <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant text-right whitespace-nowrap">
                      ยอดรอวางบิล
                    </th>
                    <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant text-right whitespace-nowrap">
                      การดำเนินการ
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {consignments.map((c) => (
                    <tr key={c.id} className="hover:bg-light-surface-container-low">
                      <td className="px-gutter-lg py-gutter-md">
                        <div className="font-body text-body-sm text-light-on-surface">{c.consignor}</div>
                        <div className="font-mono text-mono-sm text-light-on-surface-variant">
                          {c.billingCycle}
                        </div>
                      </td>
                      <td className="px-gutter-md py-gutter-md text-right font-mono text-mono-sm text-light-on-surface tabular-nums">
                        {c.stockInOr} ชิ้น
                      </td>
                      <td className="px-gutter-md py-gutter-md text-right font-mono text-mono-sm text-light-primary tabular-nums">
                        {c.usedThisMonth} ชิ้น
                      </td>
                      <td className="px-gutter-md py-gutter-md text-right font-mono text-mono-md text-light-on-surface tabular-nums">
                        ฿{c.pendingAmount.toLocaleString()}
                      </td>
                      <td className="px-gutter-lg py-gutter-md text-right">
                        <button
                          type="button"
                          onClick={() => showToast(`สร้างใบสรุปยอดตัดจ่าย ${c.consignor} เรียบร้อยแล้ว`)}
                          className="font-label text-label-sm text-light-primary hover:underline"
                        >
                          ออกใบสรุปวางบิล
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
      <Toast message={toast} onClose={() => setToast(null)} />
    </AppShell>
  );
}
