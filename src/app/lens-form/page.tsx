"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";

function LensFormContent() {
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");
  const initialAdd = searchParams.get("mode") === "add" || !editId;

  const [isAddMode, setIsAddMode] = useState(initialAdd);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    sku: "SKU-ALC-SN60WF",
    brand: "Alcon",
    name: "Alcon AcrySof IQ Monofocal (SN60WF)",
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
    isActive: true,
  });

  useEffect(() => {
    if (editId) {
      setIsAddMode(false);
      fetch(`/api/lenses/${editId}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data) {
            setForm({
              sku: data.sku || "",
              brand: data.brand || "Alcon",
              name: data.name || "",
              iolType: data.iolType || "Monofocal",
              stockType: data.stockType || "Hospital",
              diopter: data.diopter || "+20.0 D",
              cylinder: data.cylinder || "-",
              aConstant: data.aConstant || "119.0",
              dimensions: data.dimensions || "6.0 / 13.0 mm",
              lotNo: data.lotNo || "",
              expiryDate: data.expiryDate || "2028-01-01",
              quantity: data.quantity ?? 0,
              minStock: data.minStock ?? 5,
              cabinet: data.cabinet || "ตู้ OR-A01",
              unitPrice: data.unitPrice ?? 4800,
              isActive: data.isActive ?? true,
            });
          }
        })
        .catch(() => {});
    } else if (searchParams.get("mode") === "add") {
      setIsAddMode(true);
      setForm({
        sku: "",
        brand: "Alcon",
        name: "",
        iolType: "Monofocal",
        stockType: "Hospital",
        diopter: "+20.0 D",
        cylinder: "-",
        aConstant: "119.0",
        dimensions: "6.0 / 13.0 mm",
        lotNo: "",
        expiryDate: "2028-12-31",
        quantity: 5,
        minStock: 5,
        cabinet: "ตู้ OR-A01",
        unitPrice: 4800,
        isActive: true,
      });
    }
  }, [editId, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const url = !isAddMode && editId ? `/api/lenses/${editId}` : "/api/lenses";
      const method = !isAddMode && editId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSavedMsg(`บันทึกข้อมูล ${form.lotNo || form.sku || "เลนส์ IOL ใหม่"} เรียบร้อยแล้ว`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-5xl w-full mx-auto">
      <div className="flex flex-col gap-gutter-sm">
        <Link
          href="/lens-inventory"
          className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-primary hover:underline w-fit"
        >
          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
            arrow_back
          </span>
          <span>กลับไปจัดการสต็อกเลนส์ IOL</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
              {isAddMode ? "เพิ่มข้อมูลเลนส์ IOL ใหม่เข้าคลัง" : `แก้ไขข้อมูลเลนส์ IOL: ${form.lotNo || form.sku}`}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              กำหนดรายละเอียดรุ่นเลนส์แก้วตาเทียม ค่า Diopter, Lot No., วันหมดอายุ และจุดสั่งซื้อขั้นต่ำ
            </p>
          </div>

          <div className="inline-flex items-center gap-gutter-xs p-gutter-xs bg-light-surface-container-low rounded border border-light-outline-variant shrink-0">
            <button
              type="button"
              onClick={() => setIsAddMode(false)}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm font-label text-label-sm transition-colors duration-state-change ${
                !isAddMode
                  ? "bg-light-surface-container-lowest text-light-primary border border-light-outline-variant"
                  : "text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                edit
              </span>
              <span>โหมดแก้ไข</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAddMode(true)}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm font-label text-label-sm transition-colors duration-state-change ${
                isAddMode
                  ? "bg-light-surface-container-lowest text-light-primary border border-light-outline-variant"
                  : "text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                add_circle
              </span>
              <span>โหมดเพิ่มใหม่</span>
            </button>
          </div>
        </div>
      </div>

      {savedMsg && (
        <div
          role="status"
          className="bg-success-container border border-success rounded p-gutter-md flex items-center justify-between gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-sm text-on-success-container">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              check_circle
            </span>
            <span className="font-label text-label-lg">{savedMsg}</span>
          </div>
          <Link href="/lens-inventory" className="font-label text-label-sm text-on-success-container underline">
            ดูในตารางสต็อก
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-xl">
        {/* Section 1 */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
          <header className="border-b border-light-outline-variant pb-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              1. ข้อมูลรุ่นเลนส์แก้วตาเทียม (IOL Identity)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              ระบุรหัส SKU / UDI ชื่อรุ่น ผู้ผลิต และประเภทการจัดเก็บในโรงพยาบาล
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="lens-sku" className="font-label text-label-sm text-light-on-surface">
                รหัส SKU / UDI <span className="text-light-error">*</span>
              </label>
              <input
                id="lens-sku"
                type="text"
                required
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="เช่น SKU-ALC-SN60WF"
                className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="lens-brand" className="font-label text-label-sm text-light-on-surface">
                บริษัทผู้ผลิต <span className="text-light-error">*</span>
              </label>
              <select
                id="lens-brand"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              >
                <option value="Alcon">Alcon</option>
                <option value="Johnson & Johnson Vision">Johnson &amp; Johnson Vision</option>
                <option value="Carl Zeiss Meditec">Carl Zeiss Meditec</option>
                <option value="Hoya Surgical Optics">Hoya Surgical Optics</option>
                <option value="Bausch + Lomb">Bausch + Lomb</option>
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs md:col-span-2">
              <label htmlFor="lens-name" className="font-label text-label-sm text-light-on-surface">
                ชื่อรุ่นเลนส์ IOL <span className="text-light-error">*</span>
              </label>
              <input
                id="lens-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="เช่น Alcon AcrySof IQ Monofocal"
                className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="lens-type" className="font-label text-label-sm text-light-on-surface">
                ชนิดเลนส์ IOL
              </label>
              <select
                id="lens-type"
                value={form.iolType}
                onChange={(e) => setForm({ ...form, iolType: e.target.value })}
                className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              >
                <option value="Monofocal">Monofocal (เลนส์ระยะเดียว)</option>
                <option value="Toric">Toric (แก้สายตาเอียง)</option>
                <option value="Multifocal">Multifocal / Trifocal (หลายระยะ)</option>
                <option value="EDOF">EDOF (ระยะต่อเนื่อง)</option>
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="lens-stock-type" className="font-label text-label-sm text-light-on-surface">
                ประเภทสต็อก
              </label>
              <select
                id="lens-stock-type"
                value={form.stockType}
                onChange={(e) => setForm({ ...form, stockType: e.target.value })}
                className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              >
                <option value="Hospital">คลังโรงพยาบาล (Hospital Stock)</option>
                <option value="Consignment">Consignment (ฝากขาย)</option>
              </select>
            </div>
          </div>
        </section>

        {/* Section 2 */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
          <header className="border-b border-light-outline-variant pb-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              2. ค่ากำลังเลนส์และข้อมูลทางคลินิก (Optical &amp; Surgical Specs)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              ค่า Diopter และพารามิเตอร์สำหรับคำนวณกำลังเลนส์ก่อนผ่าตัด (Biometry)
            </p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="lens-sph" className="font-label text-label-sm text-light-on-surface">
                ค่า Diopter (D)
              </label>
              <input
                id="lens-sph"
                type="text"
                value={form.diopter}
                onChange={(e) => setForm({ ...form, diopter: e.target.value })}
                className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="lens-cyl" className="font-label text-label-sm text-light-on-surface">
                ค่า Toric / Cylinder
              </label>
              <input
                id="lens-cyl"
                type="text"
                value={form.cylinder}
                onChange={(e) => setForm({ ...form, cylinder: e.target.value })}
                className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="lens-aconst" className="font-label text-label-sm text-light-on-surface">
                A-Constant
              </label>
              <input
                id="lens-aconst"
                type="text"
                value={form.aConstant}
                onChange={(e) => setForm({ ...form, aConstant: e.target.value })}
                className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="lens-dia" className="font-label text-label-sm text-light-on-surface">
                Optic / Overall (mm)
              </label>
              <input
                id="lens-dia"
                type="text"
                value={form.dimensions}
                onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Section 3 */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
          <header className="border-b border-light-outline-variant pb-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              3. Lot No. วันหมดอายุ และจำนวนคงเหลือ (Traceability)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              ใช้สำหรับติดตามย้อนกลับ (Implant Traceability) และแจ้งเตือน FEFO ก่อนหมดอายุ 30 วัน
            </p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="lens-lot" className="font-label text-label-sm text-light-on-surface">
                Lot / Serial No. <span className="text-light-error">*</span>
              </label>
              <input
                id="lens-lot"
                type="text"
                required
                value={form.lotNo}
                onChange={(e) => setForm({ ...form, lotNo: e.target.value })}
                className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="lens-exp" className="font-label text-label-sm text-light-on-surface">
                วันหมดอายุ (Sterile Exp) <span className="text-light-error">*</span>
              </label>
              <input
                id="lens-exp"
                type="date"
                required
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="lens-qty" className="font-label text-label-sm text-light-on-surface">
                จำนวนคงเหลือ (ชิ้น)
              </label>
              <input
                id="lens-qty"
                type="number"
                min={0}
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="lens-min" className="font-label text-label-sm text-light-on-surface">
                จุดสั่งซื้อขั้นต่ำ (Min)
              </label>
              <input
                id="lens-min"
                type="number"
                min={0}
                value={form.minStock}
                onChange={(e) => setForm({ ...form, minStock: Number(e.target.value) })}
                className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="lens-shelf" className="font-label text-label-sm text-light-on-surface">
                ตู้จัดเก็บในห้องผ่าตัด (OR Cabinet)
              </label>
              <input
                id="lens-shelf"
                type="text"
                value={form.cabinet}
                onChange={(e) => setForm({ ...form, cabinet: e.target.value })}
                className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="lens-cost" className="font-label text-label-sm text-light-on-surface">
                ราคาอ้างอิงเบิกจ่าย (บาท/ชิ้น)
              </label>
              <input
                id="lens-cost"
                type="number"
                min={0}
                value={form.unitPrice}
                onChange={(e) => setForm({ ...form, unitPrice: Number(e.target.value) })}
                className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-t border-light-outline-variant">
            <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
              />
              <span className="font-body text-body-md text-light-on-surface">
                เปิดใช้งานรายการนี้ในคลังห้องผ่าตัด (Active Implant)
              </span>
            </label>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              แก้ไขล่าสุด: 24/12/2026
            </span>
          </div>
        </section>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-gutter-md pb-gutter-xl">
          <Link
            href="/lens-inventory"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
          >
            ยกเลิก
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              save
            </span>
            <span>{isAddMode ? "เพิ่มรายการ IOL" : "บันทึกการแก้ไข"}</span>
          </button>
        </div>
      </form>
    </main>
  );
}

export default function LensFormPage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="p-gutter-xl font-body text-body-sm">กำลังโหลดข้อมูล...</div>}>
        <LensFormContent />
      </Suspense>
    </AppShell>
  );
}
