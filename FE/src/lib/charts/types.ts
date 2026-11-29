import { cekRumus } from "./rumus";
import { butuhKategori, type TampilanGrafik } from "./tampilan";

export const CHART_TEMPLATES = ["KPI", "BAR", "LINE", "DONUT", "PROGRES", "TABLE", "RINCIAN", "PETA"] as const;
export const AGREGASI = ["COUNT", "UNIK", "SUM", "AVG", "MIN", "MAX", "RUMUS"] as const;
export const URUTAN = ["NONE", "ASC", "DESC"] as const;

export type ChartTemplate = (typeof CHART_TEMPLATES)[number];
export type Agregasi = (typeof AGREGASI)[number];
export type Urutan = (typeof URUTAN)[number];

export interface DatasetColumn {
  key: string;
  label: string;
  tipe: "dimensi" | "ukuran";
}

export type DatasetRowData = Record<string, string | number>;

export interface ChartConfig {
  judul: string;
  deskripsi: string;
  template: ChartTemplate;
  dimensi: string | null;
  ukuran: string[];
  agregasi: Agregasi;
  urutan: Urutan;
  batas: number | null;
  filterKolom: string | null;
  filterNilai: string | null;
  /** Dipakai bila agregasi = RUMUS. */
  rumus: string;
  tampilan: TampilanGrafik;
}

export interface ChartSeries {
  key: string;
  label: string;
  values: number[];
}

export interface ChartResult {
  categories: string[];
  series: ChartSeries[];
}

interface TemplateRule {
  label: string;
  deskripsi: string;
  butuhDimensi: boolean;
  minUkuran: number;
  maxUkuran: number;
}

// Aturan tiap template; dipakai validasi di builder dan di server action.
export const TEMPLATE_RULES: Record<ChartTemplate, TemplateRule> = {
  BAR: { label: "Batang", deskripsi: "Bandingkan nilai antar kategori.", butuhDimensi: true, minUkuran: 1, maxUkuran: 4 },
  LINE: { label: "Garis", deskripsi: "Tren dari waktu ke waktu.", butuhDimensi: true, minUkuran: 1, maxUkuran: 4 },
  DONUT: { label: "Donut", deskripsi: "Komposisi bagian dari total.", butuhDimensi: true, minUkuran: 1, maxUkuran: 1 },
  KPI: { label: "Kartu Angka", deskripsi: "Satu angka utama dengan ikon, warna, dan keterangan.", butuhDimensi: false, minUkuran: 1, maxUkuran: 1 },
  TABLE: { label: "Tabel", deskripsi: "Rincian nilai per kategori.", butuhDimensi: true, minUkuran: 1, maxUkuran: 6 },
  PROGRES: { label: "Daftar Progres", deskripsi: "Bar persentase per kategori.", butuhDimensi: true, minUkuran: 1, maxUkuran: 1 },
  PETA: { label: "Peta Sebaran", deskripsi: "Peta Indonesia; kategori harus berisi nama provinsi.", butuhDimensi: true, minUkuran: 1, maxUkuran: 1 },
  RINCIAN: {
    label: "Tabel Rincian",
    deskripsi: "1 baris data = 1 baris tabel; kolom berisi kolom dataset atau teks + isi kolom.",
    butuhDimensi: false,
    minUkuran: 0,
    maxUkuran: 0,
  },
};

/** Template yang sudah berupa kotak utuh, jadi tidak dibungkus kartu berjudul (Kartu Angka & Peta). */
export const templateBerkotak = (template: ChartTemplate) => template === "KPI" || template === "PETA" || template === "RINCIAN";

export const AGREGASI_LABEL: Record<Agregasi, string> = {
  COUNT: "Banyak baris (hitung data)",
  UNIK: "Banyak nilai berbeda (unik)",
  SUM: "Jumlah total (SUM)",
  AVG: "Rata-rata (AVG)",
  MIN: "Terkecil (MIN)",
  MAX: "Terbesar (MAX)",
  RUMUS: "Rumus sendiri (tulis rumus)",
};

/**
 * Kolom nilai yang bisa dipilih: semua kolom dataset. Untuk SUM/AVG/MIN/MAX, isi yang bukan angka
 * dilewati; RUMUS tidak memakai pilihan kolom.
 */
export function kolomNilaiUntuk(columns: DatasetColumn[], agregasi: Agregasi) {
  return agregasi === "RUMUS" ? [] : columns;
}

/** Kunci seri hasil rumus. */
export const SERI_RUMUS = "__rumus";

/** Bagian konfigurasi grafik yang merujuk kolom dataset. */
export type RujukanKolom = Pick<ChartConfig, "dimensi" | "ukuran" | "filterKolom" | "agregasi" | "rumus">;

/**
 * Masalah grafik terhadap daftar kolom dataset (kolom hilang atau rumus tidak lagi cocok), atau null bila aman.
 * Tipe kolom tidak diperiksa: semua kolom boleh dipakai sebagai kategori, nilai, maupun filter.
 */
export function masalahKolom(chart: RujukanKolom, columns: DatasetColumn[]): string | null {
  const ada = new Set(columns.map((column) => column.key));
  const hilang = [chart.dimensi, ...(chart.agregasi === "RUMUS" ? [] : chart.ukuran), chart.filterKolom].filter(
    (key): key is string => Boolean(key) && !ada.has(key!),
  );
  if (hilang.length) return `kolom ${[...new Set(hilang)].map((key) => `"${key}"`).join(", ")} tidak ada lagi di dataset`;
  if (chart.agregasi === "RUMUS") {
    const salah = cekRumus(chart.rumus, columns);
    if (salah) return `rumus tidak cocok lagi (${salah.replace(/\.$/, "")})`;
  }
  return null;
}

/** Kunci seri pengganti saat COUNT dipakai tanpa memilih kolom: menghitung semua baris. */
export const SERI_BARIS = "__baris";

export const URUTAN_LABEL: Record<Urutan, string> = {
  NONE: "Sesuai data",
  ASC: "Kecil ke besar",
  DESC: "Besar ke kecil",
};

/** Mengembalikan pesan kesalahan bila konfigurasi tidak sesuai template, atau null bila valid. */
export function validateChartConfig(config: ChartConfig, columns: DatasetColumn[]): string | null {
  const rule = TEMPLATE_RULES[config.template];
  if (!config.judul.trim()) return "Judul grafik wajib diisi.";
  const semuaKeys = new Set(columns.map((c) => c.key));
  if (rule.butuhDimensi && (!config.dimensi || !semuaKeys.has(config.dimensi))) {
    return `Template ${rule.label} membutuhkan kolom kategori (dimensi).`;
  }
  if (config.template === "RINCIAN") {
    const kolomTabel = config.tampilan.tabel.kolom;
    if (!kolomTabel.length) return "Tambahkan minimal satu kolom tabel di bagian Atur Tampilan.";
    const salah = kolomTabel.find((kolom) => kolom.key !== "__pola" && !semuaKeys.has(kolom.key));
    if (salah) return `Kolom tabel "${salah.label}" belum dipilih isinya atau kolomnya tidak ada di dataset.`;
    if (config.filterKolom && !semuaKeys.has(config.filterKolom)) return "Kolom filter tidak dikenal pada dataset ini.";
  }
  if (config.template === "RINCIAN" || config.template === "KPI") {
    const { datasetId, kunci, kunciGabung } = config.tampilan.gabung;
    if (datasetId && (!kunci || !kunciGabung)) return "Pilih kolom pencocok untuk menggabungkan dataset (mis. jenjang ↔ jenjang).";
  }
  if (config.template === "RINCIAN") {
    const pakaiHitung = [...config.tampilan.tabel.kolom.map((kolom) => kolom.pola ?? ""), ...config.tampilan.tabel.barisTotal].some((pola) => pola.includes("{#"));
    if (pakaiHitung && !config.tampilan.hitung.datasetId) return "Rumus {# …} butuh dataset hitungan. Pilih di langkah 2 (Dataset untuk rumus {# …}).";
    return null;
  }
  if (config.template === "KPI" && butuhKategori(config.tampilan.format) && (!config.dimensi || !semuaKeys.has(config.dimensi))) {
    return "Pilih kolom kategori yang dibandingkan (mis. jenjang) di bagian Atur Tampilan.";
  }
  if (config.agregasi === "RUMUS") {
    const salah = cekRumus(config.rumus, columns);
    if (salah) return `Rumus: ${salah}`;
  } else if (config.agregasi !== "COUNT" && config.ukuran.length < rule.minUkuran) {
    // COUNT tanpa kolom = hitung semua baris, jadi kolom nilai boleh kosong.
    return config.agregasi === "UNIK" ? "Pilih kolom yang nilai berbedanya dihitung." : `Pilih minimal ${rule.minUkuran} kolom nilai.`;
  }
  if (config.ukuran.length > rule.maxUkuran) return `Template ${rule.label} maksimal ${rule.maxUkuran} kolom nilai.`;
  if (config.agregasi !== "RUMUS" && config.ukuran.some((key) => !semuaKeys.has(key))) return "Kolom nilai tidak dikenal pada dataset ini.";
  if (config.filterKolom && !semuaKeys.has(config.filterKolom)) return "Kolom filter tidak dikenal pada dataset ini.";
  if (config.batas !== null && (!Number.isInteger(config.batas) || config.batas < 1)) return "Batas jumlah kategori harus angka positif.";
  return null;
}
