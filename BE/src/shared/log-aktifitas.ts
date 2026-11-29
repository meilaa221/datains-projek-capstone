// Filter & tipe log aktivitas; aman dipakai di browser.
export const PERAN_LOG = ["Superadmin", "Editor", "Pimpinan"] as const;
export const STATUS_LOG = ["Berhasil", "Gagal"] as const;
export const PERIODE_LOG = ["Hari Ini", "7 Hari Terakhir", "30 Hari Terakhir", "Semua"] as const;
export const LOG_PAGE_SIZE = 20;

export type PeranLog = (typeof PERAN_LOG)[number];
export type StatusLog = (typeof STATUS_LOG)[number];
export type PeriodeLog = (typeof PERIODE_LOG)[number];
export type JenisObjek = "sistem" | "data" | "halaman" | "menu" | "pengguna";

export interface FilterLog {
  periode: PeriodeLog;
  peran: PeranLog | "";
  status: StatusLog | "";
  page: number;
}

export interface LogAktivitas {
  id: string;
  /** ISO; diformat di browser sesuai zona waktu pengguna. */
  waktu: string;
  nama: string;
  email: string;
  peran: string;
  aktivitas: string;
  objek: string;
  jenisObjek: JenisObjek;
  berhasil: boolean;
  alamatIp: string;
}

export interface StatistikLog {
  total: number;
  gagal: number;
  perubahan: number;
  penggunaLogin: number;
}

export function parseFilterLog(params: Record<string, string | string[] | undefined>): FilterLog {
  const ambil = (key: string) => (Array.isArray(params[key]) ? params[key][0] : params[key]) ?? "";
  const periode = ambil("periode");
  const peran = ambil("peran");
  const status = ambil("status");
  const page = Number.parseInt(ambil("page"), 10);
  return {
    periode: (PERIODE_LOG as readonly string[]).includes(periode) ? (periode as PeriodeLog) : "7 Hari Terakhir",
    peran: (PERAN_LOG as readonly string[]).includes(peran) ? (peran as PeranLog) : "",
    status: (STATUS_LOG as readonly string[]).includes(status) ? (status as StatusLog) : "",
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}
