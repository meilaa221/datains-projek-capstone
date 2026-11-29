"use client";

import type { KelompokFitur } from "@/lib/bantuan/fitur";
import { normalTeks } from "@/lib/teks";
import { KolomCari, PesanKosong } from "./bagian";
import { ContohFitur } from "./ContohFitur";

/**
 * Penjelasan setiap fitur, dikelompokkan seperti di layar. `awalVideo` = indeks langkah video pertama
 * (bab "Cara memakai" ada di depan), dipakai tombol "▶ Tonton" tiap kelompok.
 */
export function TabFitur({
  judul,
  fitur,
  awalVideo,
  kata,
  onKata,
  onTonton,
}: {
  judul: string;
  fitur: KelompokFitur[];
  awalVideo: number;
  kata: string;
  onKata: (kata: string) => void;
  onTonton: (langkahKe: number) => void;
}) {
  const kunci = normalTeks(kata.trim());
  // Langkah video pertama tiap kelompok = awalVideo + jumlah fitur kelompok-kelompok sebelumnya.
  const mulaiKelompok = fitur.map((_, index) => awalVideo + fitur.slice(0, index).reduce((total, item) => total + item.daftar.length, 0));
  const kelompok = fitur
    .map((item, index) => {
      const daftar = kunci ? item.daftar.filter((f) => normalTeks(`${item.bagian} ${f.nama} ${f.teks} ${f.awas ?? ""}`).includes(kunci)) : item.daftar;
      return { ...item, daftar, mulai: mulaiKelompok[index] };
    })
    .filter((item) => item.daftar.length);

  return (
    <div className="flex flex-col gap-4">
      <p className="font-inter text-sm leading-6 text-[#404943]">
        Penjelasan setiap tombol, isian, dan pilihan di {judul}. Klik <strong>▶ Tonton</strong> untuk melihat kelompok fitur itu dalam video bergambar.
      </p>
      <KolomCari nilai={kata} onNilai={onKata} placeholder="Cari fitur, mis. unggah, filter, hapus…" label="Cari fitur" />
      {kelompok.map((item) => (
        <section key={item.bagian} className="overflow-hidden rounded-xl border border-[#e5e7eb]">
          <div className="flex items-center gap-2 border-b border-[#eceeef] bg-[#f8f9fa] px-4 py-2.5">
            <h3 className="flex-1 font-inter text-sm font-bold text-[#003421]">
              {item.bagian} <span className="font-normal text-[#6b7280]">· {item.daftar.length}</span>
            </h3>
            <button
              type="button"
              onClick={() => onTonton(item.mulai)}
              className="shrink-0 rounded-full bg-[#003421] px-2.5 py-1 font-inter text-[11px] font-semibold text-white hover:bg-[#004d33]"
            >
              ▶ Tonton
            </button>
          </div>
          <dl className="divide-y divide-[#eceeef]">
            {item.daftar.map((f) => (
              <div key={f.nama} className="px-4 py-3">
                <dt className="font-inter text-sm font-semibold text-[#191c1d]">{f.nama}</dt>
                <dd className="pt-0.5 font-inter text-[13px] leading-[1.6] text-[#404943]">{f.teks}</dd>
                {f.awas ? <dd className="mt-1.5 rounded-md bg-[#fffbeb] px-2.5 py-1.5 font-inter text-xs leading-5 text-[#92400e]">⚠ {f.awas}</dd> : null}
                {f.contoh ? (
                  <dd className="mt-2">
                    <ContohFitur contoh={f.contoh} />
                  </dd>
                ) : null}
              </div>
            ))}
          </dl>
        </section>
      ))}
      {kelompok.length ? null : <PesanKosong>Tidak ada fitur yang cocok dengan &quot;{kata}&quot;.</PesanKosong>}
    </div>
  );
}
