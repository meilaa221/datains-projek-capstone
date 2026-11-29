import type { Penjelasan } from "@/lib/charts/penjelasan";
import type { TampilanGrafik } from "@/lib/charts/tampilan";
import type { ChartConfig, ChartResult, ChartTemplate, DatasetColumn } from "@/lib/charts/types";

// Salinan BE src/shared/asisten.ts: bentuk data Asisten Datains yang dikirim backend. Ubah keduanya bersamaan.

export const MAKS_PERTANYAAN = 500;

/** Dataset yang dibuat asisten saat grafik memakai data campuran beberapa dataset. */
export interface DatasetBaruDraf {
  nama: string;
  deskripsi: string;
  kolom: DatasetColumn[];
  rows: Record<string, string>[];
}

export interface DrafGrafik {
  config: ChartConfig;
  /** Dataset yang sudah ada; null bila memakai datasetBaru. */
  datasetId: string | null;
  datasetBaru: DatasetBaruDraf | null;
  datasetNama: string;
}

/** Bentuk sama dengan grafik yang dirender di dashboard, untuk ditampilkan dengan ChartView. */
export interface PratinjauGrafik {
  judul: string;
  deskripsi: string;
  template: ChartTemplate;
  dimensiLabel: string;
  result: ChartResult;
  tampilan: TampilanGrafik;
  pembanding: null;
  penjelasan: Penjelasan;
  tabel: null;
}

export interface SaranSql {
  /** Sumber data tempat query dijalankan; null untuk query ke database Datains sendiri. */
  sumberId: string | null;
  sumberNama: string;
  dialek: string;
  sql: string;
  catatan: string;
}

export type TingkatTemuan = "ok" | "info" | "peringatan" | "masalah";

export interface TemuanScreening {
  tingkat: TingkatTemuan;
  teks: string;
  contoh: string[];
}

export interface HasilScreening {
  datasetId: string;
  datasetNama: string;
  jumlahBaris: number;
  jumlahKolom: number;
  temuan: TemuanScreening[];
}

export interface JawabanAsisten {
  /** Mesin yang memahami pertanyaan: aturan bawaan atau model AI dari AI_URL. */
  mesin: "aturan" | "ai";
  /** Mis. "AI tidak bisa dihubungi, memakai aturan bawaan." */
  catatanMesin: string;
  pesan: string;
  langkah: string[];
  draf: DrafGrafik | null;
  pratinjau: PratinjauGrafik | null;
  sql: SaranSql[];
  screening: HasilScreening[];
  /** Contoh pertanyaan lanjutan. */
  saran: string[];
}

export interface InfoAsisten {
  mesin: "aturan" | "ai";
  model: string;
  /** Hanya Superadmin yang boleh menjalankan uji SQL di sistem sumber. */
  bisaUjiSql: boolean;
  contoh: string[];
}

export type HasilTerapkan = { error: string } | { chartId: string; datasetId: string; datasetBaru: boolean };

export type HasilUjiSql = { error: string } | { kolom: string[]; rows: Record<string, string | number | boolean | null>[]; jumlah: number };
