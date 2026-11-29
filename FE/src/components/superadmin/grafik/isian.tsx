import type { ReactNode } from "react";

// Gaya isian formulir yang sama di seluruh Pembuat Grafik.

export const labelClassName = "font-inter text-xs font-bold uppercase tracking-[0.6px] text-[#404943]";
export const inputClassName =
  "w-full rounded-lg border border-[#d1d5db] bg-white px-3 py-2.5 font-inter text-sm text-[#191c1d] focus:border-[#005032] focus:outline-none focus:ring-2 focus:ring-[#005032]/15";

/** Label + isian + petunjuk kecil. `wide` = memenuhi dua kolom grid. */
export function Field({ label, children, hint, wide = false }: { label: string; children: ReactNode; hint?: string; wide?: boolean }) {
  return (
    <label className={`flex flex-col gap-2 ${wide ? "col-span-2" : ""}`}>
      <span className={labelClassName}>{label}</span>
      {children}
      {hint ? <span className="font-inter text-xs text-[#6b7280]">{hint}</span> : null}
    </label>
  );
}
