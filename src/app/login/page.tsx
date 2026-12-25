"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Toast } from "@/components/Toast";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "ไม่สามารถเข้าสู่ระบบได้");
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const nextPath = params.get("next");
      const target =
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : "/lens-dashboard";

      router.push(target);
      router.refresh();
    } catch {
      setErrorMsg("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-gutter-lg bg-light-surface">
      <div className="w-full max-w-md flex flex-col gap-gutter-xl">
        {/* Brand Mark */}
        <div className="flex flex-col items-center text-center gap-gutter-sm">
          <div className="w-11 h-11 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
              eyeglasses
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-headline text-headline-md text-light-on-surface">OptiStock</span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              ระบบคลังเลนส์แก้วตาเทียม (IOL) ห้องผ่าตัดจักษุ
            </span>
          </div>
        </div>

        {/* Auth Card */}
        <section
          aria-label="ยืนยันตัวตนเข้าสู่ระบบ"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-xl flex flex-col gap-gutter-lg"
        >
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
              เข้าสู่ระบบ
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              กรอกอีเมลและรหัสผ่านที่ได้รับจากผู้ดูแลระบบเพื่อเข้าใช้งานคลัง IOL
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="bg-light-error-container border border-light-error rounded p-gutter-md font-body text-body-sm text-light-on-error-container"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="staff-email" className="font-label text-label-sm text-light-on-surface">
                อีเมลบุคลากร
              </label>
              <div className="relative">
                <span
                  className="material-symbols-outlined text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 text-headline-md pointer-events-none"
                  aria-hidden="true"
                >
                  mail
                </span>
                <input
                  id="staff-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@hospital.go.th"
                  className="w-full pl-10 pr-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors duration-state-change"
                />
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="staff-password" className="font-label text-label-sm text-light-on-surface">
                รหัสผ่าน
              </label>
              <div className="relative">
                <span
                  className="material-symbols-outlined text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 text-headline-md pointer-events-none"
                  aria-hidden="true"
                >
                  key
                </span>
                <input
                  id="staff-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่าน"
                  className="w-full pl-10 pr-10 py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors duration-state-change"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface p-1"
                >
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change disabled:opacity-60"
            >
              <span>{loading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ"}</span>
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                login
              </span>
            </button>
          </form>

          <p className="pt-gutter-md border-t border-light-outline-variant font-body text-body-sm text-light-on-surface-variant text-center">
            หากลืมรหัสผ่านหรือยังไม่มีบัญชี กรุณาติดต่อผู้ดูแลระบบ (Admin)
          </p>
        </section>

        {/* Security Footer Note */}
        <div className="flex items-center justify-center gap-gutter-xs text-center text-light-on-surface-variant">
          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
            lock
          </span>
          <span className="font-body text-body-sm">
            สำหรับเจ้าหน้าที่แผนกจัดซื้อ คลัง และบุคลากรที่ได้รับสิทธิ์เท่านั้น
          </span>
        </div>
      </div>

      <Toast message={toast} onClose={() => setToast(null)} />
    </main>
  );
}
