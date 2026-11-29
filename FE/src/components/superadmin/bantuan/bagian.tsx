import type { ReactNode } from "react";
import { SearchIcon } from "@/components/shared/LineIcons";

// Potongan tampilan kecil yang dipakai bersama oleh tab-tab panel Bantuan.

export function Bagian({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="font-inter text-[11px] font-bold uppercase tracking-[0.8px] text-[#446464]">{judul}</h3>
      {children}
    </section>
  );
}

export function KolomCari({ nilai, onNilai, placeholder, label }: { nilai: string; onNilai: (nilai: string) => void; placeholder: string; label: string }) {
  return (
    <label className="relative">
      <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#6b7280]" />
      <input
        type="search"
        value={nilai}
        onChange={(event) => onNilai(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="w-full rounded-lg border border-[#d1d5db] bg-[#f8f9fa] py-2.5 pl-10 pr-3 font-inter text-sm focus:border-[#005032] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#005032]/15"
      />
    </label>
  );
}

export function PesanKosong({ children }: { children: ReactNode }) {
  return <p className="py-8 text-center font-inter text-sm text-[#6b7280]">{children}</p>;
}
