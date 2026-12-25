"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Toast } from "@/components/Toast";

interface OrCase {
  id: string;
  caseTime: string;
  orRoom: string;
  eyeSide: string;
  patientName: string;
  hn: string;
  surgeon: string;
  primaryLens: string;
  primaryLot: string;
  primaryExp: string;
  backupLens: string;
  backupNote: string;
  status: string;
}

export default function OrSchedulePage() {
  const [cases, setCases] = useState<OrCase[]>([]);
  const [roomFilter, setRoomFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "ready" | "done">("all");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const loadCases = () => {
    fetch("/api/or-cases")
      .then((r) => r.json())
      .then((d) => setCases(d.cases || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadCases();
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleAdvanceStatus = async (c: OrCase) => {
    const nextStatus = c.status === "pending" ? "ready" : "done";
    const res = await fetch(`/api/or-cases/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      showToast(
        nextStatus === "ready"
          ? "ยืนยันจัดเตรียมเลนส์หลักและเลนส์สำรองเรียบร้อยแล้ว"
          : "บันทึกตัดจ่ายเลนส์หลังผ่าตัดเรียบร้อยแล้ว"
      );
      loadCases();
    }
  };

  const handleNewCase = async () => {
    const res = await fetch("/api/or-cases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        caseTime: "16:00 น.",
        orRoom: "OR-1",
        eyeSide: "ตาขวา OD",
        patientName: "คุณสมหญิง รักษาดี",
        hn: `HN 66-049${Math.floor(30 + Math.random() * 60)}`,
        surgeon: "พญ. ศิริพร รัตนกุล",
        primaryLens: "Alcon AcrySof IQ +21.0 D",
      }),
    });
    if (res.ok) {
      showToast("เพิ่มคิวจองเลนส์ IOL สำหรับเคสผ่าตัดใหม่แล้ว");
      loadCases();
    }
  };

  const filtered = cases.filter((c) => {
    const matchRoom = roomFilter === "all" || c.orRoom === roomFilter;
    const matchStatus = statusFilter === "all" || c.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      c.patientName.toLowerCase().includes(q) ||
      c.hn.toLowerCase().includes(q) ||
      c.surgeon.toLowerCase().includes(q) ||
      c.primaryLens.toLowerCase().includes(q);
    return matchRoom && matchStatus && matchQuery;
  });

  const counts = {
    all: cases.length,
    pending: cases.filter((c) => c.status === "pending").length,
    ready: cases.filter((c) => c.status === "ready").length,
    done: cases.filter((c) => c.status === "done").length,
  };

  return (
    <AppShell
      searchPlaceholder="ค้นหา HN ผู้ป่วย, ศัลยแพทย์, รุ่น IOL..."
      searchValue={search}
      onSearchChange={setSearch}
    >
      <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-xl max-w-7xl w-full mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
              จองเลนส์ผ่าตัดห้อง OR
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              ผูกค่า Diopter และ Lot No. กับเคสผ่าตัดต้อกระจก พร้อมจัดเตรียมเลนส์หลักและเลนส์สำรอง (±0.5 D)
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <select
              aria-label="เลือกห้องผ่าตัด"
              value={roomFilter}
              onChange={(e) => setRoomFilter(e.target.value)}
              className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded font-label text-label-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            >
              <option value="all">ทุกห้องผ่าตัด (OR 1–3)</option>
              <option value="OR-1">ห้อง OR-1</option>
              <option value="OR-2">ห้อง OR-2</option>
              <option value="OR-3">ห้อง OR-3</option>
            </select>
            <button
              type="button"
              onClick={handleNewCase}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                event_available
              </span>
              <span>+ จองเลนส์เคสใหม่</span>
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              เคสผ่าตัดวันนี้ (24/12/2026)
            </span>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
                {counts.all} เคส
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                OR-1 ถึง OR-3
              </span>
            </div>
          </div>

          <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              จัดเตรียมเลนส์หลัก + สำรองแล้ว
            </span>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-display text-display-lg-mobile lg:text-display-lg text-success tabular-nums">
                {counts.ready + counts.done} เคส
              </span>
              <span className="font-label text-label-sm text-success">พร้อมเข้าห้องผ่าตัด</span>
            </div>
          </div>

          <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              รอจัดเลนส์ / ยืนยัน Lot
            </span>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-display text-display-lg-mobile lg:text-display-lg text-warning tabular-nums">
                {counts.pending} เคส
              </span>
              <span className="font-label text-label-sm text-warning">ต้องเตรียมก่อน 13:00 น.</span>
            </div>
          </div>
        </section>

        {/* Table */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden flex flex-col">
          <div className="p-gutter-lg border-b border-light-outline-variant flex flex-wrap items-center gap-gutter-sm">
            {[
              { key: "all", label: `ทั้งหมด (${counts.all})` },
              { key: "pending", label: `รอจัดเลนส์ (${counts.pending})` },
              { key: "ready", label: `จัดเตรียมแล้ว (${counts.ready})` },
              { key: "done", label: `ตัดจ่ายแล้ว (${counts.done})` },
            ].map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => setStatusFilter(chip.key as "all" | "pending" | "ready" | "done")}
                className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm ${
                  statusFilter === chip.key
                    ? "bg-light-primary text-light-on-primary"
                    : "bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                    เวลา / ห้อง OR
                  </th>
                  <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                    ผู้ป่วย (HN) / ศัลยแพทย์
                  </th>
                  <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                    เลนส์หลักที่จอง (Lot No.)
                  </th>
                  <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                    เลนส์สำรอง (±0.5 D)
                  </th>
                  <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                    สถานะ
                  </th>
                  <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant text-right whitespace-nowrap">
                    การดำเนินการ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-light-surface-container-low">
                    <td className="px-gutter-lg py-gutter-md whitespace-nowrap">
                      <div className="font-mono text-mono-md text-light-primary tabular-nums">
                        {c.caseTime}
                      </div>
                      <div className="font-label text-label-sm text-light-on-surface">
                        {c.orRoom} ({c.eyeSide})
                      </div>
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <div className="font-body text-body-sm text-light-on-surface">
                        {c.patientName} ({c.hn})
                      </div>
                      <div className="font-body text-body-sm text-light-on-surface-variant">
                        {c.surgeon}
                      </div>
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <div className="font-body text-body-sm text-light-on-surface">{c.primaryLens}</div>
                      <div
                        className={`font-mono text-mono-sm ${
                          c.status === "pending" ? "text-warning" : "text-light-on-surface-variant"
                        }`}
                      >
                        {c.primaryLot} • {c.primaryExp}
                      </div>
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <div className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                        {c.backupLens}
                      </div>
                      <div className="font-body text-body-sm text-light-on-surface-variant">
                        {c.backupNote}
                      </div>
                    </td>
                    <td className="px-gutter-md py-gutter-md whitespace-nowrap">
                      {c.status === "pending" && (
                        <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                          รอจัดเลนส์
                        </span>
                      )}
                      {c.status === "ready" && (
                        <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                          จัดเตรียมแล้ว
                        </span>
                      )}
                      {c.status === "done" && (
                        <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">
                          ตัดจ่ายแล้ว
                        </span>
                      )}
                    </td>
                    <td className="px-gutter-lg py-gutter-md text-right whitespace-nowrap">
                      {c.status === "done" ? (
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          เสร็จสิ้น
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAdvanceStatus(c)}
                          className="font-label text-label-sm text-light-primary hover:underline"
                        >
                          {c.status === "pending" ? "ยืนยันจัดเลนส์" : "ตัดจ่ายหลังผ่าตัด"}
                        </button>
                      )}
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
