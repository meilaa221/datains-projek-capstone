import { masalahKolom, type DatasetColumn, type DatasetRowData, type RujukanKolom } from "@/lib/charts/types";
import type { HasilQuery } from "./konektor/types";

// Batas yang sama dengan editor dataset manual, supaya grafik tetap ringan.
export const MAX_BARIS = 5000;
const MAX_KOLOM = 40;
const MAX_SEL = 5000;

// Kolom angka bernama seperti ini lebih berguna sebagai kategori (dikelompokkan) daripada dijumlahkan.
const NAMA_DIMENSI = /^(id|kode|nim|nip|nidn|nik|tahun|angkatan|semester|periode|bulan|tingkat)(_|$)|_(id|kode|tahun)$/;

function kunciKolom(nama: string, terpakai: Set<string>) {
  let base = nama
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 36);
  if (!/^[a-z]/.test(base)) base = `k_${base}`.slice(0, 36);
  let key = base;
  for (let suffix = 2; terpakai.has(key); suffix++) key = `${base}_${suffix}`;
  terpakai.add(key);
  return key;
}

function labelKolom(nama: string) {
  const label = nama.replace(/[_\s]+/g, " ").trim();
  return (label.charAt(0).toUpperCase() + label.slice(1)).slice(0, 80) || nama;
}

/**
 * Hasil query → kolom & baris Dataset. Kolom yang semua isinya angka menjadi "ukuran" (nilai),
 * sisanya "dimensi" (kategori). Label & tipe kolom yang sudah ada dipertahankan antar sinkronisasi.
 */
export function bangunDataset(hasil: HasilQuery, kolomLama: DatasetColumn[]) {
  if (hasil.kolom.length === 0) throw new Error("Query tidak menghasilkan kolom.");
  if (hasil.kolom.length > MAX_KOLOM) throw new Error(`Query menghasilkan ${hasil.kolom.length} kolom; maksimal ${MAX_KOLOM}.`);

  const terpakai = new Set<string>();
  const kolom: (DatasetColumn & { sumber: string })[] = hasil.kolom.map((nama) => {
    const key = kunciKolom(nama, terpakai);
    const lama = kolomLama.find((column) => column.key === key);
    const nilai = hasil.rows.map((row) => row[nama]).filter((value) => value !== null);
    const semuaAngka = nilai.length > 0 && nilai.every((value) => typeof value === "number");
    const tipe = lama?.tipe ?? (semuaAngka && !NAMA_DIMENSI.test(key) ? "ukuran" : "dimensi");
    return { key, label: lama?.label ?? labelKolom(nama), tipe, sumber: nama };
  });

  const rows: DatasetRowData[] = hasil.rows.map((raw) => {
    const row: DatasetRowData = {};
    for (const column of kolom) {
      const value = raw[column.sumber];
      if (value === null) continue;
      if (column.tipe === "ukuran") {
        const number = typeof value === "number" ? value : Number(value);
        if (Number.isFinite(number)) row[column.key] = number;
      } else {
        row[column.key] = typeof value === "boolean" ? (value ? "Ya" : "Tidak") : typeof value === "number" ? value : String(value).slice(0, MAX_SEL);
      }
    }
    return row;
  });

  return { kolom: kolom.map(({ key, label, tipe }) => ({ key, label, tipe })), rows };
}

/**
 * Menolak pembaruan data yang membuang kolom yang masih dipakai grafik (data lama dipertahankan).
 * `kolomLain` = kolom dari dataset gabungan/tumpukan grafik itu (lihat denganKolomLain), dianggap tetap ada.
 */
export function cekGrafik(kolom: DatasetColumn[], charts: (RujukanKolom & { judul: string; kolomLain?: DatasetColumn[] })[]) {
  for (const chart of charts) {
    const ada = new Set(kolom.map((column) => column.key));
    const masalah = masalahKolom(chart, [...kolom, ...(chart.kolomLain ?? []).filter((column) => !ada.has(column.key))]);
    if (masalah) throw new Error(`Data baru tidak cocok dengan grafik "${chart.judul}": ${masalah}. Data lama dipertahankan.`);
  }
}

/** Kolom grafik yang perlu dibaca untuk `cekGrafik`. */
export const KOLOM_CEK_GRAFIK = { judul: true, dimensi: true, ukuran: true, filterKolom: true, agregasi: true, rumus: true, template: true, tampilan: true } as const;
