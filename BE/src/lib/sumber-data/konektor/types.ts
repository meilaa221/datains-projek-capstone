export interface KonfigurasiKoneksi {
  host: string;
  port: number;
  database: string;
  skema: string;
  username: string;
  password: string;
  ssl: boolean;
}

export type NilaiSel = string | number | boolean | null;

export interface HasilQuery {
  kolom: string[];
  rows: Record<string, NilaiSel>[];
  /** true bila hasil dipotong karena melebihi batas baris. */
  terpotong: boolean;
}

/**
 * Satu jenis sumber data. Setiap konektor hanya membaca: konektor SQL menjalankan query di dalam
 * transaksi READ ONLY lalu di-rollback; konektor web service hanya memanggil operasi baca (Get...).
 */
export interface Konektor {
  /** Periksa & rapikan teks query (SQL, atau JSON untuk konektor non-SQL) sebelum disimpan/dijalankan. */
  validasi(query: string): { query: string } | { error: string };
  uji(config: KonfigurasiKoneksi): Promise<void>;
  jalankan(config: KonfigurasiKoneksi, query: string, batasBaris: number): Promise<HasilQuery>;
  /** Hanya konektor SQL: menjelajah tabel & kolom untuk pembuat dataset tanpa SQL. */
  jelajah?: Jelajah;
}

export const CONNECT_TIMEOUT_MS = 10_000;
export const QUERY_TIMEOUT_MS = 60_000;

/**
 * Query admin dibungkus sebagai subquery agar jumlah baris bisa dibatasi. Query diletakkan di baris
 * sendiri supaya komentar "--" di akhir query tidak ikut mematikan penutup kurungnya.
 */
export function bungkusQuery(sql: string, batasBaris: number) {
  return `SELECT * FROM (\n${sql}\n) AS datains_q LIMIT ${batasBaris + 1}`;
}

/** Samakan nilai dari berbagai driver menjadi tipe yang bisa disimpan sebagai JSON. */
export function normalisasiNilai(value: unknown): NilaiSel {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "string" || typeof value === "boolean") return value;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString();
  if (Buffer.isBuffer(value)) return null;
  return JSON.stringify(value);
}

// ---------------- Penjelajah database (untuk pembuat dataset tanpa SQL) ----------------

export type Dialek = "mysql" | "postgres" | "mssql" | "oracle";
export type TipeKolom = "angka" | "teks" | "tanggal" | "lainnya";

export interface TabelInfo {
  nama: string;
  jenis: "tabel" | "view";
  /** Perkiraan jumlah baris dari statistik database (bisa null/kurang tepat). */
  perkiraanBaris: number | null;
}

export interface KolomInfo {
  nama: string;
  tipe: TipeKolom;
  tipeAsli: string;
  kunciUtama: boolean;
}

/** Kolom `kolom` di tabel ini merujuk `tabel.kolomTujuan` (foreign key). */
export interface RelasiInfo {
  kolom: string;
  tabel: string;
  kolomTujuan: string;
}

export interface Jelajah {
  dialek: Dialek;
  daftarTabel(config: KonfigurasiKoneksi): Promise<TabelInfo[]>;
  kolomTabel(config: KonfigurasiKoneksi, tabel: string): Promise<KolomInfo[]>;
  relasiTabel(config: KonfigurasiKoneksi, tabel: string): Promise<RelasiInfo[]>;
}

/** Tipe data asli database → kelompok sederhana yang dipahami admin. */
export function tipeKolom(tipeAsli: string): TipeKolom {
  const tipe = tipeAsli.toLowerCase();
  if (/date|time|year/.test(tipe)) return "tanggal";
  if (/^(bit|bool)/.test(tipe)) return "lainnya";
  if (/int|dec|num|float|double|real|money|serial/.test(tipe)) return "angka";
  if (/char|text|clob|string|enum|set|uuid|name/.test(tipe)) return "teks";
  return "lainnya";
}
