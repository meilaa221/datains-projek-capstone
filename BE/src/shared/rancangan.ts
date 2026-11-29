// Rancangan dataset tanpa SQL: dipakai form di browser dan pembangkit SQL di server.

export const FUNGSI_HITUNG = ["JUMLAH_BARIS", "SUM", "AVG", "MAX", "MIN", "COUNT_DISTINCT"] as const;
export type FungsiHitung = (typeof FUNGSI_HITUNG)[number];

export const OPERATOR_SARING = ["=", "!=", ">", ">=", "<", "<=", "berisi", "kosong", "tidak_kosong"] as const;
export type OperatorSaring = (typeof OPERATOR_SARING)[number];

export type TipeKolomSederhana = "angka" | "teks" | "tanggal" | "lainnya";

export interface LabelRelasi {
  /** Tabel rujukan, mis. "prodi". */
  tabel: string;
  /** Kolom di tabel rujukan yang dicocokkan, mis. "kode". */
  kolomKunci: string;
  /** Kolom yang ditampilkan sebagai pengganti kode, mis. "nama". */
  kolomNama: string;
}

export interface Rancangan {
  tabel: string;
  /** ringkas = dikelompokkan & dihitung (untuk grafik); rinci = disalin per baris (untuk tabel rincian). */
  mode: "ringkas" | "rinci";
  /** ringkas: kolom pengelompokan; rinci: kolom yang ditampilkan. */
  kolom: { kolom: string; label?: LabelRelasi }[];
  /** Hanya mode ringkas. */
  hitung: { fungsi: FungsiHitung; kolom?: string }[];
  saring: { kolom: string; operator: OperatorSaring; nilai: string }[];
}

export interface KolomJelajah {
  nama: string;
  tipe: TipeKolomSederhana;
  tipeAsli: string;
  kunciUtama: boolean;
}

/** Kolom berisi kode yang bisa diganti nama dari tabel lain (mis. prodi_kode → prodi.nama). */
export interface RelasiJelajah {
  kolom: string;
  tabel: string;
  kolomKunci: string;
  kolomNama: string;
}

export const fungsiLabel: Record<FungsiHitung, string> = {
  JUMLAH_BARIS: "Banyaknya data (hitung baris)",
  SUM: "Total (jumlahkan) kolom",
  AVG: "Rata-rata kolom",
  MAX: "Nilai terbesar kolom",
  MIN: "Nilai terkecil kolom",
  COUNT_DISTINCT: "Banyaknya nilai berbeda di kolom",
};

/** Tipe kolom yang boleh dipakai tiap fungsi hitung. */
export const fungsiTipe: Record<FungsiHitung, TipeKolomSederhana[] | null> = {
  JUMLAH_BARIS: null,
  SUM: ["angka"],
  AVG: ["angka"],
  MAX: ["angka", "tanggal"],
  MIN: ["angka", "tanggal"],
  COUNT_DISTINCT: ["angka", "teks", "tanggal", "lainnya"],
};

export const operatorLabel: Record<OperatorSaring, string> = {
  "=": "sama dengan",
  "!=": "tidak sama dengan",
  ">": "lebih dari",
  ">=": "minimal",
  "<": "kurang dari",
  "<=": "maksimal",
  berisi: "mengandung kata",
  kosong: "kosong",
  tidak_kosong: "tidak kosong",
};

/** Nama kolom → nama yang enak dibaca: "prodi_kode" → "Prodi", "jumlah_mahasiswa" → "Jumlah Mahasiswa". */
export function namaRapi(nama: string) {
  const dasar = nama.replace(/^(kode|id|kd)_|_(kode|id|kd)$/i, "") || nama;
  return dasar
    .toLowerCase()
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((kata) => kata.charAt(0).toUpperCase() + kata.slice(1))
    .join(" ");
}

/** Usulan nama dataset dari rancangan, mis. "Mahasiswa per Prodi & Angkatan (AKTIF)". */
export function usulNamaDataset(rancangan: Rancangan) {
  if (!rancangan.tabel) return "";
  const tabel = namaRapi(rancangan.tabel.split(".").pop() ?? rancangan.tabel);
  const kelompok = rancangan.kolom.map((item) => namaRapi(item.label ? item.label.tabel : item.kolom));
  const saring = rancangan.saring.filter((item) => item.operator === "=" && item.nilai).map((item) => item.nilai);
  const inti = rancangan.mode === "rinci" || kelompok.length === 0 ? (rancangan.mode === "rinci" ? `Daftar ${tabel}` : `Total ${tabel}`) : `${tabel} per ${kelompok.join(" & ")}`;
  return (saring.length ? `${inti} (${saring.join(", ")})` : inti).slice(0, 120);
}

export function rancanganKosong(): Rancangan {
  return { tabel: "", mode: "ringkas", kolom: [], hitung: [{ fungsi: "JUMLAH_BARIS" }], saring: [] };
}
