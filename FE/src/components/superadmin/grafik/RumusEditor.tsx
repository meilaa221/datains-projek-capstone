"use client";

import { useRef } from "react";
import { formatNumber } from "@/components/charts/chart-utils";
import { cekRumus } from "@/lib/charts/rumus";
import type { DatasetColumn } from "@/lib/charts/types";

const tombolClassName =
  "rounded-md border border-[#d1d5db] bg-white px-2.5 py-1 font-mono text-sm text-[#191c1d] hover:border-[#005032] hover:bg-[#e3efe8]";

// Teks yang disisipkan; "|" menandai posisi kursor sesudahnya.
const OPERATOR = [
  { label: "+", sisip: " + " },
  { label: "−", sisip: " - " },
  { label: "×", sisip: " * " },
  { label: "÷", sisip: " / " },
  { label: "(", sisip: "(" },
  { label: ")", sisip: ")" },
  { label: "=", sisip: " = " },
  { label: "≠", sisip: " <> " },
  { label: ">", sisip: " > " },
  { label: "<", sisip: " < " },
  { label: "\"teks\"", sisip: '"|"' },
  { label: "DAN", sisip: " DAN " },
  { label: "ATAU", sisip: " ATAU " },
  { label: ",", sisip: ", " },
];

const FUNGSI = [
  { label: "SUM( )", sisip: "SUM(|)", arti: "Jumlah total kolom" },
  { label: "AVG( )", sisip: "AVG(|)", arti: "Rata-rata kolom" },
  { label: "COUNT( )", sisip: "COUNT(|)", arti: "Banyak baris; COUNT(status = \"Aktif\") = banyak baris yang memenuhi syarat" },
  { label: "UNIK( )", sisip: "UNIK(|)", arti: "Banyak nilai berbeda" },
  { label: "MIN( )", sisip: "MIN(|)", arti: "Nilai terkecil" },
  { label: "MAX( )", sisip: "MAX(|)", arti: "Nilai terbesar" },
];

/** Nama kolom seperti di database; diberi kurung siku bila bukan satu kata. */
const namaKolom = (key: string) => (/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) ? key : `[${key}]`);

export function RumusEditor({
  value,
  onChange,
  columns,
  hasil,
}: {
  value: string;
  onChange: (rumus: string) => void;
  columns: DatasetColumn[];
  /** Hasil rumus pada seluruh data (setelah filter), untuk ditampilkan langsung. */
  hasil: number | null;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const salah = value.trim() ? cekRumus(value, columns) : null;

  function sisipkan(teks: string) {
    const el = ref.current;
    const [kiri, kanan] = teks.split("|");
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + kiri + (kanan ?? "") + value.slice(end);
    onChange(next);
    const kursor = start + kiri.length;
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(kursor, kursor);
    });
  }

  const contoh = [
    { label: "Persen mahasiswa aktif", rumus: 'COUNT(status = "Aktif") / COUNT() * 100' },
    { label: "Rata-rata IPK yang aktif", rumus: 'AVG(ipk, status = "Aktif")' },
    { label: "Selisih dua kolom", rumus: "SUM(lulus) - SUM(tidak_lulus)" },
  ];

  return (
    <div className="flex flex-col gap-3">
      <textarea
        ref={ref}
        rows={3}
        value={value}
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
        placeholder='Contoh: COUNT(status = "Aktif") / COUNT() * 100'
        aria-label="Rumus"
        aria-invalid={Boolean(salah)}
        className={`w-full resize-y rounded-lg border bg-white px-3 py-2.5 font-mono text-sm text-[#191c1d] focus:outline-none focus:ring-2 ${
          salah ? "border-[#dc2626] focus:ring-[#dc2626]/15" : "border-[#d1d5db] focus:border-[#005032] focus:ring-[#005032]/15"
        }`}
      />
      {salah ? (
        <p className="rounded-lg bg-[#fee2e2] px-3 py-2 font-inter text-xs text-[#b91c1c]">{salah}</p>
      ) : value.trim() && hasil !== null ? (
        <p className="rounded-lg bg-[#e3efe8] px-3 py-2 font-inter text-xs text-[#003421]">
          Hasil pada data sekarang: <strong className="tabular-nums">{formatNumber(hasil)}</strong>
        </p>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <span className="font-inter text-xs font-semibold text-[#404943]">Kolom dataset (klik untuk menyisipkan)</span>
        <div className="flex flex-wrap gap-1.5">
          {columns.map((column) => (
            <button
              key={column.key}
              type="button"
              title={`${column.label} · ${column.tipe === "ukuran" ? "angka" : "teks/kategori"}`}
              onClick={() => sisipkan(namaKolom(column.key))}
              className={`rounded-md border px-2.5 py-1 font-mono text-xs ${
                column.tipe === "ukuran" ? "border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]" : "border-[#d1d5db] bg-[#f9fafb] text-[#404943]"
              } hover:border-[#005032]`}
            >
              {column.key}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="font-inter text-xs font-semibold text-[#404943]">Operasi</span>
        <div className="flex flex-wrap gap-1.5">
          {OPERATOR.map((item) => (
            <button key={item.label} type="button" onClick={() => sisipkan(item.sisip)} className={tombolClassName}>
              {item.label}
            </button>
          ))}
          <button type="button" onClick={() => onChange("")} className="rounded-md px-2.5 py-1 font-inter text-xs font-semibold text-[#b91c1c] hover:bg-[#fee2e2]">
            Kosongkan
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="font-inter text-xs font-semibold text-[#404943]">Fungsi</span>
        <div className="flex flex-wrap gap-1.5">
          {FUNGSI.map((item) => (
            <button key={item.label} type="button" title={item.arti} onClick={() => sisipkan(item.sisip)} className={tombolClassName}>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <details className="rounded-lg bg-[#f9fafb] px-3 py-2 font-inter text-xs text-[#404943]">
        <summary className="cursor-pointer font-semibold text-[#191c1d]">Cara menulis rumus</summary>
        <ul className="list-disc space-y-1 pl-4 pt-2">
          <li>Nama kolom saja berarti jumlah totalnya: <code>lulus / total * 100</code>.</li>
          <li>
            <code>=</code> dipakai untuk syarat di dalam fungsi: <code>COUNT(status = &quot;Aktif&quot;)</code>, <code>SUM(sks, status = &quot;Aktif&quot;)</code>. Gabungkan syarat dengan DAN / ATAU.
          </li>
          <li>Teks ditulis dalam tanda kutip; huruf besar/kecil tidak dibedakan.</li>
          <li>Rumus dihitung per kategori (grafik) atau untuk seluruh data (Kartu Angka). Pembagian dengan nol menghasilkan 0.</li>
        </ul>
        <div className="flex flex-wrap gap-1.5 pt-2">
          {contoh.map((item) => (
            <button key={item.label} type="button" onClick={() => onChange(item.rumus)} className="rounded-full bg-white px-2.5 py-1 font-semibold text-[#005032] ring-1 ring-[#d1d5db] hover:ring-[#005032]">
              {item.label}
            </button>
          ))}
        </div>
      </details>
    </div>
  );
}
