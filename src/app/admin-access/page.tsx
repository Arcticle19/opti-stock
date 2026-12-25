"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Toast } from "@/components/Toast";
import { formatThaiDateTime } from "@/lib/helpers";

interface UserItem {
  id: string;
  name: string;
  email: string;
  role: string;
  scope: string;
  status: string;
  lastLoginAt: string | null;
}

interface AuthLogItem {
  id: string;
  email: string;
  result: string;
  note: string;
  createdAt: string;
}

export default function AdminAccessPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [logs, setLogs] = useState<AuthLogItem[]>([]);
  const [tab, setTab] = useState<"users" | "logs">("users");
  const [roleFilter, setRoleFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showInvite, setShowInvite] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "staff",
    scope: "คลัง / จัดซื้อ",
  });
  const [resetTarget, setResetTarget] = useState<UserItem | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const loadData = () => {
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((d) => {
        setUsers(d.users || []);
        setLogs(d.logs || []);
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

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(inviteForm),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setShowInvite(false);
      setInviteForm({
        name: "",
        email: "",
        password: "",
        role: "staff",
        scope: "คลัง / จัดซื้อ",
      });
      showToast("เพิ่มผู้ใช้งานและตั้งรหัสผ่านเรียบร้อยแล้ว");
      loadData();
    } else {
      showToast(data.error || "ไม่สามารถเพิ่มผู้ใช้งานได้");
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    const res = await fetch(`/api/admin/users/${resetTarget.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: newPassword }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      showToast(`รีเซ็ตรหัสผ่านของ ${resetTarget.name} เรียบร้อยแล้ว`);
      setResetTarget(null);
      setNewPassword("");
    } else {
      showToast(data.error || "ไม่สามารถรีเซ็ตรหัสผ่านได้");
    }
  };

  const handleToggleStatus = async (u: UserItem) => {
    const nextStatus = u.status === "suspended" ? "active" : "suspended";
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      showToast(
        nextStatus === "suspended"
          ? "ระงับสิทธิ์การเข้าถึงระบบเรียบร้อยแล้ว"
          : "เปิดสิทธิ์การเข้าถึงระบบเรียบร้อยแล้ว"
      );
      loadData();
    }
  };

  const handleRoleChange = async (u: UserItem, nextRole: string) => {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    if (res.ok) {
      showToast(`อัปเดตบทบาทของ ${u.name} เรียบร้อยแล้ว`);
      loadData();
    }
  };

  const activeCount = users.filter((u) => u.status === "active").length;
  const pendingCount = users.filter((u) => u.status === "pending").length;
  const blockedCount = logs.filter((l) => l.result !== "success").length;

  const filteredUsers = users.filter((u) => {
    const matchRole =
      roleFilter === "all" ||
      (roleFilter === "suspended" && u.status === "suspended") ||
      (roleFilter === "clinical" && (u.role === "surgeon" || u.role === "nurse")) ||
      u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    return matchRole && matchQuery;
  });

  return (
    <AppShell
      searchPlaceholder="ค้นหาชื่อบุคลากร, อีเมล, บทบาท..."
      searchValue={search}
      onSearchChange={setSearch}
    >
      <main className="flex-1 p-gutter-lg lg:p-gutter-xl pb-24 flex flex-col gap-gutter-xl max-w-7xl w-full mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
              จัดการสิทธิ์และการเข้าถึงระบบ (Admin)
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              เพิ่มบัญชีบุคลากร ตั้งและรีเซ็ตรหัสผ่าน จัดการบทบาท และตรวจสอบประวัติการเข้าใช้งาน
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowInvite((v) => !v)}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change shrink-0"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              person_add
            </span>
            <span>เพิ่มผู้ใช้งานที่ได้รับสิทธิ์</span>
          </button>
        </div>

        {/* KPI Strip */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              บัญชีที่เปิดใช้งาน (Active)
            </span>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
                {activeCount} บัญชี
              </span>
              <span className="font-mono text-mono-sm text-success tabular-nums">
                จากทั้งหมด {users.length}
              </span>
            </div>
          </div>

          <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              รอเข้าสู่ระบบครั้งแรก
            </span>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-display text-display-lg-mobile lg:text-display-lg text-warning tabular-nums">
                {pendingCount} บัญชี
              </span>
              <span className="font-label text-label-sm text-warning">ยังไม่เคยเข้าใช้งาน</span>
            </div>
          </div>

          <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              การเข้าถึงที่ถูกปฏิเสธ
            </span>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-display text-display-lg-mobile lg:text-display-lg text-light-error tabular-nums">
                {blockedCount} ครั้ง
              </span>
              <span className="font-label text-label-sm text-light-error">รหัสผิด / ถูกระงับ</span>
            </div>
          </div>
        </section>

        {/* Create User Panel */}
        {showInvite && (
          <section className="bg-light-surface-container-lowest border border-light-primary rounded p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                เพิ่มบัญชีบุคลากรที่ได้รับสิทธิ์เข้าใช้งาน
              </h2>
              <button
                type="button"
                onClick={() => setShowInvite(false)}
                className="font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface"
              >
                ปิด
              </button>
            </div>

            <form onSubmit={handleInvite} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-gutter-md items-end">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="new-name" className="font-label text-label-sm text-light-on-surface">
                  ชื่อ-นามสกุล
                </label>
                <input
                  id="new-name"
                  type="text"
                  required
                  value={inviteForm.name}
                  onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
                  placeholder="เช่น คุณสมหญิง ใจดี"
                  className="w-full px-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-body text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="new-email" className="font-label text-label-sm text-light-on-surface">
                  อีเมลเข้าสู่ระบบ
                </label>
                <input
                  id="new-email"
                  type="email"
                  required
                  value={inviteForm.email}
                  onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                  placeholder="name@hospital.go.th"
                  className="w-full px-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-mono text-mono-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="new-password" className="font-label text-label-sm text-light-on-surface">
                  รหัสผ่านเริ่มต้น (อย่างน้อย 6 ตัว)
                </label>
                <input
                  id="new-password"
                  type="password"
                  required
                  minLength={6}
                  value={inviteForm.password}
                  onChange={(e) => setInviteForm({ ...inviteForm, password: e.target.value })}
                  placeholder="ตั้งรหัสผ่าน"
                  className="w-full px-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-body text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="new-role" className="font-label text-label-sm text-light-on-surface">
                  บทบาท (Role)
                </label>
                <select
                  id="new-role"
                  value={inviteForm.role}
                  onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
                  className="w-full px-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-body text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                >
                  <option value="staff">เจ้าหน้าที่คลัง / จัดซื้อ</option>
                  <option value="nurse">พยาบาลห้องผ่าตัด</option>
                  <option value="surgeon">ศัลยแพทย์จักษุ (ดูสต็อก/จอง)</option>
                  <option value="admin">Admin คลัง IOL</option>
                </select>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="new-scope" className="font-label text-label-sm text-light-on-surface">
                  แผนก / ขอบเขต
                </label>
                <input
                  id="new-scope"
                  type="text"
                  value={inviteForm.scope}
                  onChange={(e) => setInviteForm({ ...inviteForm, scope: e.target.value })}
                  placeholder="เช่น แผนกจัดซื้อ, คลัง OR"
                  className="w-full px-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-body text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  person_add
                </span>
                <span>สร้างบัญชี</span>
              </button>
            </form>
          </section>
        )}

        {/* Reset Password Panel */}
        {resetTarget && (
          <section className="bg-light-surface-container-lowest border border-light-primary rounded p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                รีเซ็ตรหัสผ่าน: {resetTarget.name} ({resetTarget.email})
              </h2>
              <button
                type="button"
                onClick={() => {
                  setResetTarget(null);
                  setNewPassword("");
                }}
                className="font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface"
              >
                ยกเลิก
              </button>
            </div>
            <form onSubmit={handleResetPassword} className="flex flex-col sm:flex-row gap-gutter-md items-end">
              <div className="flex-1 flex flex-col gap-gutter-xs w-full">
                <label htmlFor="reset-password" className="font-label text-label-sm text-light-on-surface">
                  รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)
                </label>
                <input
                  id="reset-password"
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่านใหม่"
                  className="w-full px-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-body text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change shrink-0"
              >
                บันทึกรหัสผ่านใหม่
              </button>
            </form>
          </section>
        )}

        {/* Tabbed Table */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden flex flex-col">
          <div className="border-b border-light-outline-variant px-gutter-lg flex items-center gap-gutter-lg overflow-x-auto" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "users"}
              onClick={() => setTab("users")}
              className={`py-gutter-md border-b-2 font-label text-label-lg whitespace-nowrap ${
                tab === "users"
                  ? "border-light-primary text-light-primary"
                  : "border-transparent text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              รายชื่อผู้ใช้งานและสิทธิ์ ({users.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "logs"}
              onClick={() => setTab("logs")}
              className={`py-gutter-md border-b-2 font-label text-label-lg whitespace-nowrap ${
                tab === "logs"
                  ? "border-light-primary text-light-primary"
                  : "border-transparent text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              ประวัติการเข้าสู่ระบบ ({logs.length})
            </button>
          </div>

          {tab === "users" ? (
            <div className="flex flex-col">
              <div className="p-gutter-lg border-b border-light-outline-variant flex flex-wrap items-center gap-gutter-sm">
                {[
                  { key: "all", label: `ทั้งหมด (${users.length})` },
                  { key: "admin", label: "Admin" },
                  { key: "staff", label: "เจ้าหน้าที่คลัง / จัดซื้อ" },
                  { key: "clinical", label: "พยาบาล / ศัลยแพทย์" },
                  { key: "suspended", label: "ระงับสิทธิ์" },
                ].map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => setRoleFilter(chip.key)}
                    className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm ${
                      roleFilter === chip.key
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
                      <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                        บุคลากร / อีเมล
                      </th>
                      <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                        บทบาทหน้าที่
                      </th>
                      <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                        แผนก / ขอบเขต
                      </th>
                      <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                        เข้าสู่ระบบล่าสุด
                      </th>
                      <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                        สถานะสิทธิ์
                      </th>
                      <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant text-right whitespace-nowrap">
                        จัดการ
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-light-surface-container-low">
                        <td className="px-gutter-lg py-gutter-md">
                          <div className="font-body text-body-sm text-light-on-surface">{u.name}</div>
                          <div className="font-mono text-mono-sm text-light-on-surface-variant">
                            {u.email}
                          </div>
                        </td>
                        <td className="px-gutter-md py-gutter-md whitespace-nowrap">
                          {u.role === "admin" ? (
                            <span className="font-label text-label-sm text-light-primary">
                              Admin คลัง IOL
                            </span>
                          ) : (
                            <select
                              aria-label={`บทบาทของ ${u.name}`}
                              value={u.role}
                              onChange={(e) => handleRoleChange(u, e.target.value)}
                              className="px-gutter-sm py-gutter-xs bg-light-surface-container-low border border-light-outline-variant rounded font-body text-body-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                            >
                              <option value="staff">เจ้าหน้าที่คลัง / จัดซื้อ</option>
                              <option value="nurse">พยาบาลห้องผ่าตัด</option>
                              <option value="surgeon">ศัลยแพทย์จักษุ (ดูสต็อก/จอง)</option>
                              <option value="admin">Admin คลัง IOL</option>
                            </select>
                          )}
                        </td>
                        <td className="px-gutter-md py-gutter-md font-body text-body-sm text-light-on-surface whitespace-nowrap">
                          {u.scope}
                        </td>
                        <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                          {formatThaiDateTime(u.lastLoginAt)}
                        </td>
                        <td className="px-gutter-md py-gutter-md whitespace-nowrap">
                          {u.status === "active" && (
                            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm">
                              เปิดใช้งาน
                            </span>
                          )}
                          {u.status === "pending" && (
                            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm">
                              รอเข้าใช้งานครั้งแรก
                            </span>
                          )}
                          {u.status === "suspended" && (
                            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-light-error-container text-light-on-error-container font-label text-label-sm">
                              ระงับสิทธิ์
                            </span>
                          )}
                        </td>
                        <td className="px-gutter-lg py-gutter-md text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-gutter-md">
                            <button
                              type="button"
                              onClick={() => {
                                setResetTarget(u);
                                setNewPassword("");
                              }}
                              className="font-label text-label-sm text-light-primary hover:underline"
                            >
                              รีเซ็ตรหัสผ่าน
                            </button>
                            {u.role !== "admin" && (
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(u)}
                                className={`font-label text-label-sm hover:underline ${
                                  u.status === "suspended" ? "text-light-primary" : "text-light-error"
                                }`}
                              >
                                {u.status === "suspended" ? "เปิดสิทธิ์" : "ระงับสิทธิ์"}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                      วัน-เวลา
                    </th>
                    <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                      อีเมลที่ร้องขอเข้าสู่ระบบ
                    </th>
                    <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                      ผลการตรวจสอบ
                    </th>
                    <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                      หมายเหตุ / อุปกรณ์
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-light-surface-container-low">
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {formatThaiDateTime(log.createdAt)}
                      </td>
                      <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-light-on-surface">
                        {log.email}
                      </td>
                      <td className="px-gutter-md py-gutter-md whitespace-nowrap">
                        {log.result === "success" ? (
                          <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm">
                            เข้าสู่ระบบสำเร็จ
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-light-error-container text-light-on-error-container font-label text-label-sm">
                            {log.result === "blocked_suspended"
                              ? "ปฏิเสธ (บัญชีถูกระงับ)"
                              : log.result === "blocked_password"
                              ? "ปฏิเสธ (รหัสผ่านผิด)"
                              : "ปฏิเสธ (นอก Whitelist)"}
                          </span>
                        )}
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-light-on-surface-variant">
                        {log.note}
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
