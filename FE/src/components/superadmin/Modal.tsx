"use client";

import type { ReactNode } from "react";
import { useKunciLayar } from "@/lib/hooks/useKunciLayar";

export function Modal({
  open,
  onClose,
  labelledBy,
  maxWidthClassName = "max-w-[590px]",
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  maxWidthClassName?: string;
  children: ReactNode;
}) {
  useKunciLayar(open, onClose);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#0b1c30]/30 px-4 py-10 backdrop-blur-[3px]">
      <div className="absolute inset-0" aria-hidden="true" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={`relative my-auto w-full overflow-hidden rounded-2xl bg-white shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)] ${maxWidthClassName}`}
      >
        {children}
      </div>
    </div>
  );
}
