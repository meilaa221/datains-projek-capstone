import type { Rancangan } from "./rancangan-shared";

// Nilai kunci sama dengan enum Prisma (TipeSumber, StatusSumber, IntervalSinkron); file ini aman dipakai di browser.
export const TIPE_DATABASE = ["FEEDER", "MYSQL", "POSTGRESQL", "SQLSERVER", "ORACLE", "REST_API"] as const;
export const STATUS_KONEKSI = ["TERHUBUNG", "SINKRONISASI", "NONAKTIF", "GANGGUAN"] as const;
export const INTERVAL_SINKRON = ["MENIT_5", "JAM_1", "HARIAN", "MINGGUAN"] as const;

export type TipeDatabase = (typeof TIPE_DATABASE)[number];
export type StatusKoneksi = (typeof STATUS_KONEKSI)[number];
export type IntervalSinkron = (typeof INTERVAL_SINKRON)[number];

/** Tipe yang konektornya sudah tersedia; tipe lain tetap bisa dicatat tapi belum bisa disinkronkan. */
export const TIPE_DIDUKUNG: readonly TipeDatabase[] = ["POSTGRESQL", "MYSQL", "FEEDER", "SQLSERVER", "ORACLE", "REST_API"];

export const tipeLabel: Record<TipeDatabase, string> = {
  FEEDER: "Neo Feeder PDDikti",
  POSTGRESQL: "PostgreSQL",
  MYSQL: "MySQL / MariaDB",
  SQLSERVER: "SQL Server",
  ORACLE: "Oracle",
  REST_API: "REST API",
};

export const statusLabel: Record<StatusKoneksi, string> = {
  TERHUBUNG: "Terhubung",
  SINKRONISASI: "Sinkronisasi",
  NONAKTIF: "Nonaktif",
  GANGGUAN: "Gangguan",
};

export const intervalLabel: Record<IntervalSinkron, string> = {
  MENIT_5: "5 Menit",
  JAM_1: "1 Jam",
  HARIAN: "Harian",
  MINGGUAN: "Mingguan",
};

export const DEFAULT_PORT: Record<TipeDatabase, string> = {
  FEEDER: "3003",
  POSTGRESQL: "5432",
  MYSQL: "3306",
  REST_API: "443",
  SQLSERVER: "1433",
  ORACLE: "1521",
};

export interface LabelField {
  host: string;
  hostPlaceholder: string;
  /** null = field disembunyikan untuk tipe ini. */
  port: string | null;
  database: string | null;
  databasePlaceholder: string;
  skema: string | null;
  skemaPlaceholder: string;
  username: string;
  usernamePlaceholder: string;
  password: string;
}

/** Label & petunjuk isian form koneksi, menyesuaikan tipe sumber. */
export function labelField(tipe: TipeDatabase): LabelField {
  const dasar: LabelField = {
    host: "Host",
    hostPlaceholder: "10.0.0.12 atau db.kampus.ac.id",
    port: "Port",
    database: "Nama Database",
    databasePlaceholder: "siakad_production",
    skema: null,
    skemaPlaceholder: "",
    username: "Username",
    usernamePlaceholder: "datains_readonly",
    password: "Password",
  };
  switch (tipe) {
    case "FEEDER":
      return { ...dasar, hostPlaceholder: "IP/host server Neo Feeder", database: "Path Web Service", databasePlaceholder: FEEDER_PATH_BAWAAN, username: "Username Feeder", usernamePlaceholder: "Username login Neo Feeder" };
    case "POSTGRESQL":
      return { ...dasar, skema: "Skema (opsional)", skemaPlaceholder: "public" };
    case "ORACLE":
      return { ...dasar, database: "Service Name", databasePlaceholder: "ORCLPDB1", skema: "Skema (opsional)", skemaPlaceholder: "SIAKAD" };
    case "REST_API":
      return {
        ...dasar,
        host: "URL Dasar API",
        hostPlaceholder: "https://api.kampus.ac.id/v1",
        port: null,
        database: null,
        skema: "Nama Header API Key (opsional)",
        skemaPlaceholder: "X-API-Key",
        username: "Username (Basic Auth, opsional)",
        usernamePlaceholder: "Kosongkan bila memakai token",
        password: "Token / API Key",
      };
    default:
      return dasar;
  }
}

/** Path web service Neo Feeder bawaan (disimpan di kolom "database" untuk tipe FEEDER). */
export const FEEDER_PATH_BAWAAN = "/ws/live2.php";

/**
 * Jenis data Feeder yang umum dipakai dashboard. Nama `act` mengikuti dokumentasi web service
 * Neo Feeder; admin tetap bisa mengetik nama act lain bila versi Feeder kampus berbeda.
 */
export const FEEDER_DATA: { act: string; label: string; kelompok: string[] }[] = [
  { act: "GetListMahasiswa", label: "Mahasiswa", kelompok: ["nama_program_studi", "nama_status_mahasiswa"] },
  { act: "GetListDosen", label: "Dosen", kelompok: ["nama_status_aktif"] },
  { act: "GetProdi", label: "Program Studi", kelompok: [] },
  { act: "GetListMahasiswaLulusDO", label: "Mahasiswa Lulus / Keluar", kelompok: ["nama_program_studi", "nama_jenis_keluar"] },
  { act: "GetAktivitasKuliahMahasiswa", label: "Aktivitas Kuliah Mahasiswa (AKM)", kelompok: ["nama_program_studi", "id_semester"] },
  { act: "GetListPenugasanDosen", label: "Penugasan Dosen", kelompok: ["nama_program_studi"] },
  { act: "GetProfilPT", label: "Profil Perguruan Tinggi", kelompok: [] },
];

/** Alamat halaman yang dibuat template "Statistik PDDikti". */
export const TEMPLATE_PATH = "/statistik-pddikti";

export interface DatasetSinkron {
  id: string;
  /** Diisi bila dataset dibuat lewat pembuat dataset tanpa SQL. */
  rancangan: Rancangan | null;
  datasetId: string;
  datasetNama: string;
  query: string;
  jumlahBaris: number | null;
  pesanError: string;
  terakhirSinkron: string | null;
}

/** Sumber data seperti yang dikirim ke browser. Password tidak pernah ikut, hanya penandanya. */
export interface Koneksi {
  id: string;
  nama: string;
  tipe: TipeDatabase;
  host: string;
  port: string;
  database: string;
  skema: string;
  deskripsi: string;
  username: string;
  adaPassword: boolean;
  ssl: boolean;
  aktif: boolean;
  status: StatusKoneksi;
  pesanStatus: string;
  latensiMs: number | null;
  terakhirSinkron: string | null;
  interval: IntervalSinkron;
  sinkronOtomatis: boolean;
  notifikasiGangguan: boolean;
  datasets: DatasetSinkron[];
}

export interface KoneksiInput {
  nama: string;
  tipe: TipeDatabase;
  host: string;
  port: string;
  database: string;
  skema: string;
  deskripsi: string;
  username: string;
  /** Kosong saat edit berarti password lama dipakai. */
  password: string;
  ssl: boolean;
  aktif: boolean;
  interval: IntervalSinkron;
  sinkronOtomatis: boolean;
  notifikasiGangguan: boolean;
}

export const tipeStyle: Record<TipeDatabase, string> = {
  FEEDER: "bg-[#dcfce7] text-[#166534]",
  POSTGRESQL: "bg-[#dbeafe] text-[#2563eb]",
  MYSQL: "bg-[#ffedd5] text-[#ea580c]",
  REST_API: "bg-[#f3e8ff] text-[#9333ea]",
  SQLSERVER: "bg-[#fee2e2] text-[#dc2626]",
  ORACLE: "bg-[#fee2e2] text-[#dc2626]",
};

export const statusStyle: Record<StatusKoneksi, { pill: string; dot: string }> = {
  TERHUBUNG: { pill: "border-[#bbf7d0] bg-[#dcfce7] text-[#166534]", dot: "bg-[#22c55e]" },
  SINKRONISASI: { pill: "border-[#cfe7dc] bg-[#e8f3ee] text-[#0b3a2a]", dot: "bg-[#3b82f6]" },
  NONAKTIF: { pill: "border-[#e5e7eb] bg-[#f3f4f6] text-[#4b5563]", dot: "bg-[#9ca3af]" },
  GANGGUAN: { pill: "border-[#fecaca] bg-[#fee2e2] text-[#b91c1c]", dot: "bg-[#ef4444]" },
};

export function waktuRelatif(iso: string | null, sekarang = Date.now()) {
  if (!iso) return "Belum pernah";
  const detik = Math.max(0, Math.round((sekarang - new Date(iso).getTime()) / 1000));
  if (detik < 60) return "Baru saja";
  const menit = Math.round(detik / 60);
  if (menit < 60) return `${menit} menit yang lalu`;
  const jam = Math.round(menit / 60);
  if (jam < 24) return `${jam} jam yang lalu`;
  const hari = Math.round(jam / 24);
  if (hari < 30) return `${hari} hari yang lalu`;
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}
