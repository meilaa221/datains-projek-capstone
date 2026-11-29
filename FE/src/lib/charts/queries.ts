import type { ResolvedTable } from "@/lib/blocks/table";
import type { Penjelasan } from "./penjelasan";
import type { TampilanGrafik } from "./tampilan";
import type { ChartResult, ChartTemplate, DatasetColumn, DatasetRowData } from "./types";

// Bentuk data grafik yang dikirim backend (GET /admin/grafik, /publik/halaman, dll.).
// Perhitungannya dilakukan di backend; pratinjau Pembuat Grafik memakai modul yang sama di browser.

export interface DatasetWithRows {
  id: string;
  key: string;
  nama: string;
  deskripsi: string;
  kolom: DatasetColumn[];
  rows: DatasetRowData[];
}

export interface RenderedChart {
  id: string;
  judul: string;
  deskripsi: string;
  template: ChartTemplate;
  dimensiLabel: string;
  result: ChartResult;
  tampilan: TampilanGrafik;
  /** Angka grafik pembanding (Kartu Angka format persen/rasio); null bila tidak ada. */
  pembanding: number | null;
  /** Cara angka dihitung, untuk ikon ⓘ. */
  penjelasan: Penjelasan;
  /** Isi Tabel Rincian (template RINCIAN); null untuk template lain. */
  tabel: ResolvedTable | null;
}
