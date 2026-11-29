"use client";

import { distinctValues } from "@/lib/charts/aggregate";
import type { TampilanGrafik } from "@/lib/charts/tampilan";
import type { DatasetRowData } from "@/lib/charts/types";
import { inputClassName, labelClassName } from "./isian";

type Kolom = { key: string; label: string };

/**
 * Melengkapi baris dataset grafik dengan dataset lain yang nilai kolom kuncinya sama,
 * mis. AEE per jenjang (SIAKAD) + AEE ideal per jenjang (Panduan IKU).
 */
export function GabungDataset({
  gabung,
  onChange,
  kolomUtama,
  datasetLain,
}: {
  gabung: TampilanGrafik["gabung"];
  onChange: (gabung: TampilanGrafik["gabung"]) => void;
  /** Kolom dataset grafik saja (tanpa gabungan), untuk memilih kolom pencocok. */
  kolomUtama: Kolom[];
  datasetLain: { id: string; nama: string; kolom: Kolom[]; rows: DatasetRowData[] }[];
}) {
  const pilihan = datasetLain.find((item) => item.id === gabung.datasetId);
  const nilaiSaring = pilihan && gabung.saringKolom ? distinctValues(pilihan.rows, gabung.saringKolom) : [];
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-[#e5e7eb] bg-[#f9fafb] p-3">
      <span className={labelClassName}>Gabungkan dengan dataset lain (opsional)</span>
      <span className="font-inter text-xs text-[#6b7280]">
        Untuk melengkapi baris dengan data dari dataset lain, mis. isi Buku Panduan IKU per jenjang. Baris dicocokkan lewat kolom yang nilainya sama, lalu kolom
        dataset itu bisa dipakai di rumus dan tabel.
      </span>
      <select
        value={gabung.datasetId}
        onChange={(event) => {
          const lain = datasetLain.find((item) => item.id === event.target.value);
          const sama = lain ? kolomUtama.find((kolom) => lain.kolom.some((k) => k.key === kolom.key)) : undefined;
          onChange({ datasetId: event.target.value, kunci: sama?.key ?? "", kunciGabung: sama?.key ?? "", saringKolom: "", saringNilai: "" });
        }}
        className={inputClassName}
      >
        <option value="">Tidak digabung</option>
        {datasetLain.map((item) => (
          <option key={item.id} value={item.id}>
            {item.nama}
          </option>
        ))}
      </select>
      {pilihan ? (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="flex flex-col gap-2">
            <span className={labelClassName}>Kolom pencocok (dataset ini)</span>
            <select value={gabung.kunci} onChange={(event) => onChange({ ...gabung, kunci: event.target.value })} className={inputClassName}>
              <option value="">Pilih kolom...</option>
              {kolomUtama.map((kolom) => (
                <option key={kolom.key} value={kolom.key}>
                  {kolom.label} ({kolom.key})
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2">
            <span className={labelClassName}>Kolom pencocok ({pilihan.nama})</span>
            <select value={gabung.kunciGabung} onChange={(event) => onChange({ ...gabung, kunciGabung: event.target.value })} className={inputClassName}>
              <option value="">Pilih kolom...</option>
              {pilihan.kolom.map((kolom) => (
                <option key={kolom.key} value={kolom.key}>
                  {kolom.label} ({kolom.key})
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2">
            <span className={labelClassName}>Hanya baris dengan (opsional)</span>
            <select
              value={gabung.saringKolom}
              onChange={(event) => onChange({ ...gabung, saringKolom: event.target.value, saringNilai: "" })}
              className={inputClassName}
            >
              <option value="">Semua baris</option>
              {pilihan.kolom.map((kolom) => (
                <option key={kolom.key} value={kolom.key}>
                  {kolom.label} ({kolom.key})
                </option>
              ))}
            </select>
          </label>
          {gabung.saringKolom ? (
            <label className="flex flex-col gap-2">
              <span className={labelClassName}>Bernilai</span>
              <select value={gabung.saringNilai} onChange={(event) => onChange({ ...gabung, saringNilai: event.target.value })} className={inputClassName}>
                <option value="">Pilih nilai...</option>
                {nilaiSaring.map((nilai) => (
                  <option key={nilai} value={nilai}>
                    {nilai}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
