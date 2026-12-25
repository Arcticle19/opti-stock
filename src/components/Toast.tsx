"use client";

import React from "react";

export function Toast({ message, onClose }: { message: string | null; onClose?: () => void }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className="fixed bottom-6 right-6 z-50 bg-light-on-surface text-light-surface px-gutter-lg py-gutter-md rounded border border-light-outline-variant flex items-center gap-gutter-sm shadow-lg"
    >
      <span className="material-symbols-outlined text-success" aria-hidden="true">
        check_circle
      </span>
      <span className="font-label text-label-sm">{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดการแจ้งเตือน"
          className="ml-2 text-light-surface/70 hover:text-light-surface"
        >
          <span className="material-symbols-outlined text-title-sm">close</span>
        </button>
      )}
    </div>
  );
}
