"use client";

import { type ReactNode, useRef, useState } from "react";
import { SearchIcon } from "@/components/shared/LineIcons";
import { useNavigasiDaftar } from "@/lib/hooks/useNavigasiDaftar";
import { usePintasanCari } from "@/lib/hooks/usePintasanCari";
import { useTutupDiLuar } from "@/lib/hooks/useTutupDiLuar";

/**
 * Kotak cari dengan daftar hasil (combobox): Ctrl+K untuk fokus, ↑ ↓ Enter untuk memilih, klik di luar untuk menutup.
 * Isi hasil (filter lokal atau hasil dari server) diatur pemanggil lewat `kata` / `onKata` / `hasil`.
 */
export function KotakCari<T>({
  id,
  label,
  placeholder,
  kata,
  onKata,
  hasil,
  kunci,
  isi,
  onPilih,
  pesan,
  tampilDaftar = true,
  className = "max-w-sm",
}: {
  id: string;
  label: string;
  placeholder: string;
  kata: string;
  onKata: (kata: string) => void;
  hasil: T[];
  kunci: (item: T) => string;
  isi: (item: T) => ReactNode;
  onPilih: (item: T) => void;
  /** Teks pengganti daftar, mis. "Mencari…" atau "Tidak ada hasil". */
  pesan?: string;
  /** Mis. false selama kata kurang dari 2 huruf. */
  tampilDaftar?: boolean;
  className?: string;
}) {
  const [buka, setBuka] = useState(false);
  const wadah = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const tutup = () => {
    setBuka(false);
    input.current?.blur();
  };
  const pilih = (item: T) => {
    tutup();
    onPilih(item);
  };
  const navigasi = useNavigasiDaftar(hasil, pilih, tutup);

  useTutupDiLuar(wadah, buka, () => setBuka(false));
  usePintasanCari(() => {
    input.current?.focus();
    setBuka(true);
  });

  const terbuka = buka && tampilDaftar;

  return (
    <div ref={wadah} className={`relative w-full ${className}`}>
      <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-500" />
      <input
        ref={input}
        type="search"
        role="combobox"
        aria-expanded={terbuka}
        aria-controls={id}
        aria-label={label}
        placeholder={placeholder}
        value={kata}
        onFocus={() => setBuka(true)}
        onChange={(event) => {
          onKata(event.target.value);
          navigasi.setPilih(0);
          setBuka(true);
        }}
        onKeyDown={navigasi.onKeyDown}
        className="w-full rounded-full bg-gray-100 py-2.5 pl-10 pr-4 text-sm text-gray-700 placeholder:text-gray-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#003421]/20 md:pr-14 [&::-webkit-search-cancel-button]:hidden"
      />
      <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-gray-300 bg-white px-1.5 py-0.5 font-inter text-[10px] text-gray-500 md:block">
        Ctrl K
      </kbd>

      {terbuka ? (
        <ul
          id={id}
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-xl border border-[#eceeef] bg-white p-1.5 shadow-lg sm:min-w-[380px]"
        >
          {pesan ? (
            <li className="px-3 py-4 text-center font-inter text-sm text-gray-500">{pesan}</li>
          ) : (
            hasil.map((item, index) => (
              <li key={kunci(item)} role="option" aria-selected={index === navigasi.pilih}>
                <button
                  type="button"
                  onMouseEnter={() => navigasi.setPilih(index)}
                  onClick={() => pilih(item)}
                  className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left ${index === navigasi.pilih ? "bg-emerald-50" : ""}`}
                >
                  {isi(item)}
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}
