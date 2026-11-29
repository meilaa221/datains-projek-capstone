"use client";

import { useRef, useState } from "react";
import { ChevronDownIcon } from "@/components/shared/LineIcons";
import { useTutupDiLuar } from "@/lib/hooks/useTutupDiLuar";
import { IKON_MENU } from "@/lib/menu-shared";

// Ikon menu utama sidebar situs publik (gambar di /public/shared/nav-*.svg).

const NAMA_IKON: Record<string, string> = {
  dashboard: "Dashboard",
  kpi: "KPI / Target",
  mahasiswa: "Mahasiswa",
  dosen: "Dosen",
  publikasi: "Publikasi",
  tridharma: "Tridharma",
  tatakelola: "Tata Kelola",
};

export function GambarIkon({ ikon, className = "h-4 w-4" }: { ikon: string; className?: string }) {
  return ikon ? <img src={`/shared/nav-${ikon}.svg`} alt="" className={className} /> : <span className="size-1.5 rounded-full bg-white/40" />;
}

/** Tombol ikon; diklik membuka pilihan ikon bergambar. */
export function PilihIkon({ value, onChange, disabled = false }: { value: string; onChange: (ikon: string) => void; disabled?: boolean }) {
  const [buka, setBuka] = useState(false);
  const wadah = useRef<HTMLDivElement>(null);
  useTutupDiLuar(wadah, buka, () => setBuka(false));

  return (
    <div ref={wadah} className="relative shrink-0">
      <button
        type="button"
        disabled={disabled}
        aria-label={`Ikon menu: ${value ? (NAMA_IKON[value] ?? value) : "tanpa ikon"}. Klik untuk mengganti.`}
        aria-expanded={buka}
        title="Ganti ikon"
        onClick={() => setBuka((nilai) => !nilai)}
        className="flex h-9 items-center gap-1 rounded-lg bg-[#064e3b] px-2 hover:bg-[#065f46] disabled:opacity-60"
      >
        <span className="flex size-5 items-center justify-center">
          <GambarIkon ikon={value} />
        </span>
        <ChevronDownIcon className="size-3.5 text-white/70" />
      </button>
      {buka ? (
        <div className="absolute left-0 top-full z-30 mt-1.5 grid w-[248px] grid-cols-4 gap-1.5 rounded-xl border border-[#e5e7eb] bg-white p-2 shadow-lg">
          {["", ...IKON_MENU].map((ikon) => (
            <button
              key={ikon || "kosong"}
              type="button"
              onClick={() => {
                onChange(ikon);
                setBuka(false);
              }}
              className={`flex flex-col items-center gap-1 rounded-lg p-1.5 font-inter text-[10px] leading-3 text-[#404943] hover:bg-[#f0fdf4] ${value === ikon ? "bg-[#f0fdf4] ring-2 ring-[#16a34a]" : ""}`}
            >
              <span className="flex size-8 items-center justify-center rounded-md bg-[#064e3b]">
                <GambarIkon ikon={ikon} />
              </span>
              {ikon ? (NAMA_IKON[ikon] ?? ikon) : "Tanpa ikon"}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** "Beasiswa Prestasi" → "beasiswa-prestasi". */
export const slug = (teks: string) =>
  teks
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
