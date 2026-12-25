"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Toast } from "@/components/Toast";

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("thanaphon.w@eye-hospital.go.th");
  const [otp, setOtp] = useState(["4", "8", "2", "9", "1", "5"]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "ไม่สามารถส่งรหัส OTP ได้");
        return;
      }
      setStep("otp");
      showToast(`ส่งรหัสยืนยัน 6 หลักไปยังอีเมลแล้ว (Demo OTP: ${data.demoOtp})`);
      setTimeout(() => inputRefs.current[0]?.focus(), 50);
    } catch {
      setErrorMsg("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (idx: number, val: string) => {
    const char = val.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[idx] = char;
    setOtp(next);
    if (char && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/lens-dashboard");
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
          {step === "email" ? (
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
                  เข้าสู่ระบบด้วยอีเมล
                </h1>
                <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                  กรอกอีเมลบุคลากรโรงพยาบาลเพื่อรับรหัสยืนยัน 6 หลักสำหรับเข้าใช้งานคลัง IOL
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

              <form onSubmit={handleRequestOtp} className="flex flex-col gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="staff-email" className="font-label text-label-sm text-light-on-surface">
                    อีเมลบุคลากรโรงพยาบาล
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
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@hospital.go.th"
                      className="w-full pl-10 pr-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors duration-state-change"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change disabled:opacity-60"
                >
                  <span>{loading ? "กำลังตรวจสอบสิทธิ์..." : "ส่งรหัสยืนยันทางอีเมล"}</span>
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </form>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h2 className="font-headline text-headline-lg text-light-on-surface">
                    กรอกรหัสจากอีเมล
                  </h2>
                  <button
                    type="button"
                    onClick={() => setStep("email")}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    เปลี่ยนอีเมล
                  </button>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                  ส่งรหัสยืนยัน 6 หลักไปที่{" "}
                  <span className="font-mono text-mono-sm text-light-on-surface">{email}</span> แล้ว
                </p>
              </div>

              <form onSubmit={handleVerifyOtp} className="flex flex-col gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label className="font-label text-label-sm text-light-on-surface">
                    รหัสยืนยัน 6 หลัก (OTP)
                  </label>
                  <div className="grid grid-cols-6 gap-gutter-sm">
                    {otp.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => {
                          inputRefs.current[idx] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        aria-label={`รหัสหลักที่ ${idx + 1}`}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className="w-full py-gutter-sm text-center bg-light-surface-container-low border border-light-outline-variant rounded font-mono text-headline-md text-light-on-surface tabular-nums focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-body-sm">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    รหัสหมดอายุใน 04:55
                  </span>
                  <button
                    type="button"
                    onClick={() => showToast("ส่งรหัสยืนยันชุดใหม่ไปยังอีเมลแล้ว")}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    ส่งรหัสอีกครั้ง
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    verified_user
                  </span>
                  <span>ยืนยันรหัสและเข้าสู่ระบบ</span>
                </button>
              </form>
            </div>
          )}

          {/* Admin Access Link */}
          <div className="pt-gutter-md border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              สำหรับผู้ดูแลระบบ
            </span>
            <Link
              href="/admin-access"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low hover:border-light-primary hover:text-light-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                admin_panel_settings
              </span>
              <span>จัดการสิทธิ์ (Admin)</span>
            </Link>
          </div>
        </section>

        {/* Security Footer Note */}
        <div className="flex items-center justify-center gap-gutter-xs text-center text-light-on-surface-variant">
          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
            lock
          </span>
          <span className="font-body text-body-sm">
            สำหรับเจ้าหน้าที่คลังห้องผ่าตัดจักษุและศัลยแพทย์ที่ได้รับสิทธิ์เท่านั้น
          </span>
        </div>
      </div>

      <Toast message={toast} onClose={() => setToast(null)} />
    </main>
  );
}
