"use client";

import { useEffect } from "react";
import { AlertIcon, CheckIcon, InfoIcon } from "@/components/shared/LineIcons";

export interface ToastMessage {
  id: number;
  title: string;
  description: string;
  tone: "success" | "info" | "error";
}

const TOAST_DURATION_MS = 3500;
// Pesan galat biasanya lebih panjang dan perlu dibaca, jadi tampil lebih lama.
const ERROR_DURATION_MS = 8000;

const toneStyle: Record<ToastMessage["tone"], { border: string; icon: string }> = {
  success: { border: "border-l-[#16a34a]", icon: "bg-[#dcfce7] text-[#16a34a]" },
  info: { border: "border-l-[#2563eb]", icon: "bg-[#dbeafe] text-[#2563eb]" },
  error: { border: "border-l-[#dc2626]", icon: "bg-[#fee2e2] text-[#dc2626]" },
};

export function Toast({ toast, onDismiss }: { toast: ToastMessage | null; onDismiss: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDismiss, toast.tone === "error" ? ERROR_DURATION_MS : TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const style = toneStyle[toast.tone];
  return (
    <div
      role="status"
      className={`fixed right-8 top-20 z-[60] flex w-[340px] items-start gap-3 rounded-xl border border-[#e5e7eb] border-l-4 bg-white px-4 py-3 shadow-[0px_10px_30px_rgba(0,0,0,0.12)] ${style.border}`}
    >
      <span className={`flex size-7 shrink-0 items-center justify-center rounded-full ${style.icon}`}>
        {toast.tone === "success" ? (
          <CheckIcon className="size-4" />
        ) : toast.tone === "error" ? (
          <AlertIcon className="size-4" />
        ) : (
          <InfoIcon className="size-4" />
        )}
      </span>
      <div>
        <p className="font-inter text-sm font-bold leading-5 text-[#191c1d]">{toast.title}</p>
        <p className="font-inter text-xs leading-4 text-[#6b7280]">{toast.description}</p>
      </div>
    </div>
  );
}
