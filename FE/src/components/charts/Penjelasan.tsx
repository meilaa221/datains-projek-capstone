"use client";

import { useRef, useState } from "react";
import { useTutupDiLuar } from "@/lib/hooks/useTutupDiLuar";
import type { Penjelasan } from "@/lib/charts/penjelasan";
import { formatNumber } from "./chart-utils";

/** Isi penjelasan: langkah hitung dan, untuk rumus, nilai tiap bagiannya. */
export function IsiPenjelasan({ penjelasan }: { penjelasan: Penjelasan }) {
  return (
    <div className="flex flex-col gap-2 font-inter text-xs leading-5 text-[#404943]">
      {penjelasan.masalah ? (
        <p className="rounded-md bg-[#fef3c7] px-2.5 py-1.5 text-[#92400e]">Perlu dicek: {penjelasan.masalah}.</p>
      ) : null}
      <ol className="list-decimal space-y-1 pl-4">
        {penjelasan.langkah.map((langkah) => (
          <li key={langkah}>{langkah}</li>
        ))}
      </ol>
      {penjelasan.rincian.length ? (
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="text-[11px] uppercase tracking-[0.4px] text-[#6b7280]">
              <th className="py-1 pr-2 font-semibold">Bagian rumus</th>
              <th className="py-1 text-right font-semibold">Nilai</th>
            </tr>
          </thead>
          <tbody>
            {penjelasan.rincian.map((bagian) => (
              <tr key={bagian.teks} className="border-t border-[#eceeef] align-top">
                <td className="py-1 pr-2">
                  <code className="font-mono text-[11px] text-[#191c1d]">{bagian.teks}</code>
                  <span className="block text-[#6b7280]">{bagian.arti}</span>
                </td>
                <td className="py-1 text-right font-semibold tabular-nums text-[#191c1d]">{formatNumber(bagian.nilai)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </div>
  );
}

/** Ikon ⓘ kecil; diklik menampilkan cara angka dihitung. */
export function InfoPerhitungan({ penjelasan, gelap = false }: { penjelasan: Penjelasan; gelap?: boolean }) {
  const [buka, setBuka] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useTutupDiLuar(ref, buka, () => setBuka(false));

  return (
    <div ref={ref} className="relative inline-flex shrink-0 align-middle">
      <button
        type="button"
        aria-label="Cara angka ini dihitung"
        aria-expanded={buka}
        title="Cara angka ini dihitung"
        onClick={() => setBuka((value) => !value)}
        className={`inline-flex size-5 items-center justify-center rounded-full text-[13px] ${
          penjelasan.masalah ? "text-[#d97706]" : gelap ? "text-white/70 hover:text-white" : "text-[#9ca3af] hover:text-[#005032]"
        }`}
      >
        <i className={`bi ${penjelasan.masalah ? "bi-exclamation-circle-fill" : "bi-info-circle"}`} aria-hidden="true" />
      </button>
      {buka ? (
        <div role="dialog" aria-label="Cara angka ini dihitung" className="absolute left-0 top-full z-30 mt-1 w-80 max-w-[80vw] rounded-lg border border-[#e5e7eb] bg-white p-3 text-left font-normal normal-case tracking-normal shadow-lg">
          <p className="mb-1.5 font-inter text-xs font-bold text-[#191c1d]">Cara angka ini dihitung</p>
          <IsiPenjelasan penjelasan={penjelasan} />
        </div>
      ) : null}
    </div>
  );
}
