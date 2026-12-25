"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

interface AppShellProps {
  children: React.ReactNode;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  alertCount?: number;
}

interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: string;
  scope: string;
}

const NAV_ITEMS = [
  { href: "/lens-dashboard", label: "ภาพรวมคลัง IOL", icon: "dashboard" },
  { href: "/lens-inventory", label: "จัดการสต็อกเลนส์ IOL", icon: "inventory_2", showBadge: true },
  { href: "/lens-movements", label: "รับเข้า / ตัดจ่ายเคส OR", icon: "swap_horiz" },
  { href: "/purchase-orders", label: "สั่งซื้อ / Consignment", icon: "receipt_long" },
  { href: "/or-schedule", label: "จองเลนส์ผ่าตัด (OR)", icon: "surgical" },
  { href: "/admin-access", label: "จัดการสิทธิ์ (Admin)", icon: "admin_panel_settings", adminOnly: true },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "OS";
}

export function AppShell({
  children,
  searchPlaceholder = "ค้นหารุ่น IOL, Lot No., ค่า Diopter (D)...",
  searchValue,
  onSearchChange,
  alertCount,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [badgeCount, setBadgeCount] = useState<number>(alertCount ?? 0);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user) setCurrentUser(data.user);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (alertCount !== undefined) {
      setBadgeCount(alertCount);
      return;
    }
    fetch("/api/lenses")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.summary) {
          setBadgeCount(data.summary.outOfStockCount + data.summary.expiringCount);
        }
      })
      .catch(() => {});
  }, [alertCount]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/login");
    router.refresh();
  };

  const visibleNavItems = NAV_ITEMS.filter(
    (item) => !item.adminOnly || currentUser?.role === "admin"
  );

  const isActive = (href: string) => {
    if (href === "/lens-inventory" && pathname.startsWith("/lens-form")) return true;
    if (href === "/lens-movements" && pathname.startsWith("/lens-receive")) return true;
    return pathname === href;
  };

  return (
    <div className="min-h-screen flex bg-light-surface">
      {/* Left Navigation Rail */}
      <aside
        id="sidebar"
        className="w-60 shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant hidden lg:flex lg:flex-col justify-between min-h-screen sticky top-0 h-screen"
      >
        <div className="flex flex-col">
          {/* Brand Header */}
          <div className="h-16 px-gutter-lg flex items-center gap-gutter-sm border-b border-light-outline-variant">
            <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                eyeglasses
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-sm text-light-on-surface">OptiStock</span>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                คลังเลนส์แก้วตาเทียม (IOL)
              </span>
            </div>
          </div>

          {/* Primary Navigation */}
          <nav aria-label="เมนูหลัก" className="p-gutter-md flex flex-col gap-gutter-xs">
            {visibleNavItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "flex items-center justify-between px-gutter-md py-gutter-sm rounded bg-light-surface-variant text-light-primary font-label text-label-lg transition-colors duration-state-change"
                      : "flex items-center justify-between px-gutter-md py-gutter-sm rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface font-label text-label-lg transition-colors duration-state-change"
                  }
                >
                  <span className="flex items-center gap-gutter-sm">
                    <span
                      className="material-symbols-outlined text-headline-md"
                      style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.showBadge && badgeCount > 0 && (
                    <span
                      role="status"
                      className="inline-flex items-center justify-center min-w-5 h-5 px-gutter-xs rounded-full bg-light-error text-light-on-error font-mono text-mono-sm tabular-nums"
                    >
                      {badgeCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Logout & Location Info */}
        <div className="flex flex-col">
          <div className="px-gutter-md pb-gutter-sm">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container font-label text-label-lg transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                logout
              </span>
              <span>ออกจากระบบ</span>
            </button>
          </div>
          <div className="p-gutter-md border-t border-light-outline-variant bg-light-surface-container-low">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-8 h-8 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-label text-label-sm shrink-0">
                {currentUser ? getInitials(currentUser.name) : "OS"}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-label text-label-sm text-light-on-surface truncate">
                  {currentUser?.name || "กำลังโหลด..."}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {currentUser?.scope || "คลัง IOL"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Bar */}
        <header className="h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg lg:px-gutter-xl flex items-center justify-between gap-gutter-md sticky top-0 z-20">
          <div className="flex items-center gap-gutter-md flex-1 max-w-xl">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="เปิดเมนูนำทาง"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 bg-light-surface-container-lowest text-light-on-surface-variant rounded border border-light-outline-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                menu
              </span>
            </button>

            <div className="relative flex-1">
              <span
                className="material-symbols-outlined text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 text-headline-md pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                aria-label={searchPlaceholder}
                placeholder={searchPlaceholder}
                value={searchValue ?? ""}
                onChange={(e) => onSearchChange?.(e.target.value)}
                className="w-full pl-10 pr-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary transition-colors duration-state-change"
              />
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <Link
              href="/lens-receive"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                add
              </span>
              <span>รับเลนส์เข้าคลัง</span>
            </Link>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg py-gutter-md">
            <nav aria-label="เมนูมือถือ" className="flex flex-col gap-gutter-xs">
              {visibleNavItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={
                      active
                        ? "px-gutter-md py-gutter-sm rounded bg-light-surface-variant text-light-primary font-label text-label-lg"
                        : "px-gutter-md py-gutter-sm rounded text-light-on-surface-variant font-label text-label-lg"
                    }
                  >
                    {item.label}
                    {item.showBadge && badgeCount > 0 ? ` (${badgeCount})` : ""}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="text-left px-gutter-md py-gutter-sm rounded text-light-error font-label text-label-lg"
              >
                ออกจากระบบ
              </button>
            </nav>
          </div>
        )}

        {/* Main Workspace */}
        {children}
      </div>
    </div>
  );
}
