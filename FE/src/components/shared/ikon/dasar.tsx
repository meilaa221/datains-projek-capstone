import type { ReactNode } from "react";

export type IconProps = { className?: string };

/** Kerangka SVG 24×24 bergaris; `filled` untuk ikon berisi warna. */
export function Icon({ className, children, filled = false }: { className?: string; children: ReactNode; filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}
