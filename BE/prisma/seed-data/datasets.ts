import type { DatasetColumn, DatasetRowData } from "../../src/lib/charts/types";
import { DOSEN_DATASET_KEY, DOSEN_KOLOM } from "../../src/lib/dosen";
import { dosenList } from "./dosen-awal";
import * as legacy from "./legacy-content";

// Dataset & grafik bawaan. Angkanya diambil dari halaman dashboard lama agar tampilan awal sama.

const dim = (key: string, label: string): DatasetColumn => ({ key, label, tipe: "dimensi" });
const ukur = (key: string, label: string): DatasetColumn => ({ key, label, tipe: "ukuran" });

export interface SeedDataset {
  key: string;
  nama: string;
  deskripsi: string;
  kolom: DatasetColumn[];
  rows: DatasetRowData[];
}

const TAHUN_PROPOSAL = ["2021", "2022", "2023", "2024", "2025", "2026"];

export const DATASETS: SeedDataset[] = [
  {
    key: "pendaftaran-tahun",
    nama: "Pertumbuhan Pendaftaran per Tahun",
    deskripsi: "Jumlah mahasiswa baru yang mendaftar per tahun (Beranda).",
    kolom: [dim("tahun", "Tahun"), ukur("mahasiswa_baru", "Mahasiswa Baru")],
    rows: [
      { tahun: "2022", mahasiswa_baru: 5200 },
      { tahun: "2023", mahasiswa_baru: 5600 },
      { tahun: "2024", mahasiswa_baru: 6100 },
      { tahun: "2025", mahasiswa_baru: 6600 },
      { tahun: "2026", mahasiswa_baru: 7000 },
    ],
  },
  {
    key: "akreditasi-distribusi",
    nama: "Distribusi Akreditasi Program Studi",
    deskripsi: "Proporsi program studi menurut peringkat akreditasi (persen).",
    kolom: [dim("peringkat", "Peringkat"), ukur("persen", "Persentase")],
    rows: [
      { peringkat: "Akreditasi Unggul", persen: 78 },
      { peringkat: "Akreditasi A", persen: 15 },
      { peringkat: "Lainnya", persen: 7 },
    ],
  },
  {
    key: "mahasiswa-prodi",
    nama: "Mahasiswa per Program Studi",
    deskripsi: "Jumlah mahasiswa aktif, cuti, dan non aktif per program studi.",
    kolom: [dim("prodi", "Program Studi"), dim("fakultas", "Fakultas"), ukur("aktif", "Aktif"), ukur("cuti", "Cuti"), ukur("non_aktif", "Non Aktif"), ukur("total", "Total")],
    rows: legacy.mhsJumlah.prodiRows.map((row) => ({
      prodi: row.jurusan,
      fakultas: row.fakultas,
      aktif: row.aktif,
      cuti: row.cuti,
      non_aktif: row.nonAktif,
      total: row.total,
    })),
  },
  {
    key: "mahasiswa-tren",
    nama: "Tren Status Mahasiswa per Tahun",
    deskripsi: "Perkembangan jumlah mahasiswa aktif, cuti, dan non aktif.",
    kolom: [dim("tahun", "Tahun"), ukur("aktif", "Aktif"), ukur("cuti", "Cuti"), ukur("non_aktif", "Non Aktif")],
    rows: [
      { tahun: "2023", aktif: 1100, cuti: 150, non_aktif: 60 },
      { tahun: "2024", aktif: 1600, cuti: 200, non_aktif: 80 },
      { tahun: "2025", aktif: 3200, cuti: 250, non_aktif: 120 },
      { tahun: "2026", aktif: 3800, cuti: 100, non_aktif: 40 },
    ],
  },
  {
    key: "mahasiswa-baru-tahun",
    nama: "Mahasiswa Baru per Tahun",
    deskripsi: "Tren penerimaan mahasiswa baru.",
    kolom: [dim("tahun", "Tahun"), ukur("mahasiswa_baru", "Mahasiswa Baru")],
    rows: [
      { tahun: "2022", mahasiswa_baru: 3200 },
      { tahun: "2023", mahasiswa_baru: 3500 },
      { tahun: "2024", mahasiswa_baru: 3800 },
      { tahun: "2025", mahasiswa_baru: 4000 },
      { tahun: "2026", mahasiswa_baru: 4150 },
    ],
  },
  {
    key: "lulusan-tren",
    nama: "Tren Kelulusan per Tahun",
    deskripsi: "Jumlah lulusan tepat waktu dan terlambat per tahun.",
    kolom: [dim("tahun", "Tahun"), ukur("tepat_waktu", "Tepat Waktu"), ukur("terlambat", "Terlambat")],
    rows: legacy.mhsLulusan.years.map((tahun, index) => ({
      tahun,
      tepat_waktu: legacy.mhsLulusan.tepatWaktu[index],
      terlambat: legacy.mhsLulusan.terlambat[index],
    })),
  },
  {
    key: "dosen-pendidikan",
    nama: "Dosen per Fakultas & Pendidikan",
    deskripsi: "Jumlah dosen berpendidikan S1, S2, dan S3 di tiap fakultas.",
    kolom: [dim("fakultas", "Fakultas"), ukur("s1", "S1"), ukur("s2", "S2"), ukur("s3", "S3")],
    rows: legacy.dosenStatistik.fakultasData.map(({ fakultas, values }) => ({ fakultas, s1: values[0], s2: values[1], s3: values[2] })),
  },
  {
    key: "dosen-jabatan",
    nama: "Dosen per Jabatan Akademik",
    deskripsi: "Sebaran dosen berdasarkan jabatan fungsional.",
    kolom: [dim("jabatan", "Jabatan"), ukur("jumlah", "Jumlah Dosen")],
    rows: [
      { jabatan: "Guru Besar", jumlah: 142 },
      { jabatan: "Lektor Kepala", jumlah: 386 },
      { jabatan: "Lektor", jumlah: 413 },
      { jabatan: "Asisten Ahli", jumlah: 307 },
    ],
  },
  {
    key: DOSEN_DATASET_KEY,
    nama: "Data Dosen",
    deskripsi: "Profil dosen untuk halaman Profil Dosen dan halaman detail /dosen/profil/{nidn}.",
    kolom: DOSEN_KOLOM,
    rows: dosenList.map((dosen) => ({
      nidn: dosen.nidn,
      nama: dosen.nama,
      fakultas: dosen.fakultas,
      fakultas_lengkap: dosen.fakultasLengkap,
      prodi: dosen.prodi,
      jabatan: dosen.jabatan,
      status: dosen.status,
      foto: dosen.foto ?? "",
      total_publikasi: dosen.totalPublikasi,
      h_index: dosen.hIndex,
      sinta_score: dosen.sintaScore,
      nik: dosen.nik,
      jenis_kelamin: dosen.jenisKelamin,
      ttl: dosen.ttl,
      alamat: dosen.alamat,
      keahlian: dosen.keahlian.join("\n"),
      pendidikan: dosen.pendidikan.map((item) => [item.gelar, item.perguruanTinggi, item.tahunLulus].join(" | ")).join("\n"),
      publikasi: dosen.publikasi.map((item) => [item.tahun, item.judul, item.jurnal].join(" | ")).join("\n"),
    })),
  },
  {
    key: "publikasi-tahun",
    nama: "Publikasi per Tahun",
    deskripsi: "Jumlah publikasi internasional, nasional, dan prosiding per tahun.",
    kolom: [dim("tahun", "Tahun"), ukur("internasional", "Internasional"), ukur("nasional", "Nasional"), ukur("prosiding", "Prosiding")],
    rows: legacy.publikasi.trendData.map(({ tahun, values }) => ({ tahun, internasional: values[0], nasional: values[1], prosiding: values[2] })),
  },
  {
    key: "penelitian-tren",
    nama: "Tren Penelitian & Pengabdian",
    deskripsi: "Jumlah kegiatan penelitian dan pengabdian per tahun.",
    kolom: [dim("tahun", "Tahun"), ukur("penelitian", "Penelitian"), ukur("pengabdian", "Pengabdian")],
    rows: legacy.penelitian.trenKegiatan.map((item) => ({ ...item })),
  },
  {
    key: "proposal-masuk",
    nama: "Proposal Penelitian Masuk per Fakultas",
    deskripsi: "Jumlah proposal masuk per fakultas per tahun (2021–2026).",
    kolom: [dim("fakultas", "Fakultas"), dim("tahun", "Tahun"), ukur("jumlah", "Jumlah Proposal")],
    rows: legacy.proposalMasuk.tableRows.flatMap(({ fakultas, values }) =>
      values.map((jumlah: number, index: number) => ({ fakultas, tahun: TAHUN_PROPOSAL[index], jumlah })),
    ),
  },
  {
    key: "proposal-masuk-tren",
    nama: "Tren Proposal Masuk",
    deskripsi: "Akumulasi proposal masuk per unit per tahun.",
    kolom: [dim("tahun", "Tahun"), ukur("pertanian", "Pertanian"), ukur("peternakan", "Peternakan"), ukur("lppm", "LPPM"), ukur("hukum", "Hukum")],
    rows: legacy.proposalMasuk.chartData.map(({ tahun, values }) => ({ tahun, pertanian: values[0], peternakan: values[1], lppm: values[2], hukum: values[3] })),
  },
  {
    key: "proposal-didanai-tren",
    nama: "Tren Proposal Didanai",
    deskripsi: "Akumulasi proposal didanai per unit per tahun.",
    kolom: [dim("tahun", "Tahun"), ukur("pertanian", "Pertanian"), ukur("peternakan", "Peternakan"), ukur("unja", "UNJA"), ukur("hukum", "Hukum")],
    rows: legacy.proposalDidanai.chartData.map(({ tahun, values }) => ({ tahun, pertanian: values[0], peternakan: values[1], unja: values[2], hukum: values[3] })),
  },
  {
    key: "proposal-rincian",
    nama: "Rincian Proposal: Masuk, Kuota, Didanai",
    deskripsi: "Perbandingan proposal masuk, kuota proposal, dan proposal didanai per tahun.",
    kolom: [dim("tahun", "Tahun"), ukur("masuk", "Proposal Masuk"), ukur("kuota", "Kuota Proposal"), ukur("didanai", "Proposal Didanai")],
    rows: legacy.proposalDidanai.rincian.map((item) => ({ ...item })),
  },
  {
    key: "kerjasama-tren",
    nama: "Tren Kerjasama",
    deskripsi: "Jumlah kerjasama nasional dan internasional per tahun.",
    kolom: [dim("tahun", "Tahun"), ukur("nasional", "Nasional"), ukur("internasional", "Internasional")],
    rows: legacy.mitra.trenKerjasama.map(({ label, values }) => ({ tahun: label, nasional: values[0], internasional: values[1] })),
  },
  {
    key: "dokumen-status",
    nama: "Status Dokumen Kerjasama",
    deskripsi: "Jumlah dokumen MoU, MoA, dan IA menurut status.",
    kolom: [dim("jenis", "Jenis Dokumen"), ukur("aktif", "Aktif"), ukur("kadaluarsa", "Kadaluarsa"), ukur("perpanjangan", "Perpanjangan"), ukur("tidak_aktif", "Tidak Aktif")],
    rows: [
      { jenis: "MOU", aktif: 234, kadaluarsa: 142, perpanjangan: 0, tidak_aktif: 0 },
      { jenis: "MOA", aktif: 466, kadaluarsa: 118, perpanjangan: 1, tidak_aktif: 0 },
      { jenis: "IA", aktif: 235, kadaluarsa: 625, perpanjangan: 20, tidak_aktif: 1 },
    ],
  },
  {
    key: "kerjasama-fakultas",
    nama: "Dokumen Kerjasama per Fakultas",
    deskripsi: "Jumlah MoU aktif, MoU kadaluarsa, dan MoA aktif per fakultas.",
    kolom: [dim("fakultas", "Fakultas"), ukur("mou_aktif", "MoU Aktif"), ukur("mou_kadaluarsa", "MoU Kadaluarsa"), ukur("moa_aktif", "MoA Aktif")],
    rows: legacy.mitraDokumen.fakultasData.map(({ fakultas, values }) => ({
      fakultas: fakultas.replace(/^Fakultas /, ""),
      mou_aktif: values[0],
      mou_kadaluarsa: values[1],
      moa_aktif: values[2],
    })),
  },
  {
    key: "sebaran-pendapatan",
    nama: "Sebaran Sumber Pendapatan",
    deskripsi: "Komposisi sumber pendapatan institusi (persen).",
    kolom: [dim("sumber", "Sumber"), ukur("persen", "Persentase")],
    rows: legacy.keuangan.sebaranPendapatan.map((item) => ({ sumber: item.label, persen: item.percent })),
  },
  {
    key: "anjani-bulanan",
    nama: "Laporan Sistem Anjani per Bulan",
    deskripsi: "Laporan pelanggaran integritas akademik per bulan.",
    kolom: [dim("bulan", "Bulan"), ukur("plagiarisme", "Plagiarisme"), ukur("fabrikasi", "Fabrikasi"), ukur("falsifikasi", "Falsifikasi")],
    rows: legacy.akuntabilitas.anjaniData.map(({ bulan, values }) => ({ bulan, plagiarisme: values[0], fabrikasi: values[1], falsifikasi: values[2] })),
  },
];

export interface SeedChart {
  kunci: string;
  judul: string;
  deskripsi: string;
  template: "BAR" | "LINE" | "DONUT" | "KPI" | "TABLE";
  dataset: string;
  dimensi: string | null;
  ukuran: string[];
  urutan?: "NONE" | "ASC" | "DESC";
  filterKolom?: string;
  filterNilai?: string;
}

export const CHARTS: SeedChart[] = [
  { kunci: "beranda-pendaftaran", judul: "Pertumbuhan Pendaftaran", deskripsi: "Tren pendaftaran mahasiswa baru tahunan (2022 - 2026)", template: "LINE", dataset: "pendaftaran-tahun", dimensi: "tahun", ukuran: ["mahasiswa_baru"] },
  { kunci: "beranda-akreditasi", judul: "Distribusi Unggul", deskripsi: "Proporsi prodi terakreditasi unggul", template: "DONUT", dataset: "akreditasi-distribusi", dimensi: "peringkat", ukuran: ["persen"] },
  { kunci: "mhs-tren-status", judul: "Tren Status Mahasiswa", deskripsi: "Perbandingan mahasiswa aktif, cuti, dan non aktif per tahun", template: "BAR", dataset: "mahasiswa-tren", dimensi: "tahun", ukuran: ["aktif", "cuti", "non_aktif"] },
  { kunci: "mhs-baru-tren", judul: "Tren Mahasiswa Baru", deskripsi: "Jumlah mahasiswa baru 5 tahun terakhir", template: "BAR", dataset: "mahasiswa-baru-tahun", dimensi: "tahun", ukuran: ["mahasiswa_baru"] },
  { kunci: "lulusan-tren", judul: "Tren Kelulusan 5 Tahun Terakhir", deskripsi: "Lulusan tepat waktu dan terlambat", template: "BAR", dataset: "lulusan-tren", dimensi: "tahun", ukuran: ["tepat_waktu", "terlambat"] },
  { kunci: "dosen-fakultas", judul: "Distribusi Dosen Per Fakultas", deskripsi: "Jumlah dosen menurut pendidikan terakhir di tiap fakultas", template: "BAR", dataset: "dosen-pendidikan", dimensi: "fakultas", ukuran: ["s1", "s2", "s3"] },
  { kunci: "publikasi-tren", judul: "Distribusi Jenis Publikasi (5 Tahun Terakhir)", deskripsi: "Publikasi internasional, nasional, dan prosiding per tahun", template: "BAR", dataset: "publikasi-tahun", dimensi: "tahun", ukuran: ["internasional", "nasional", "prosiding"] },
  { kunci: "penelitian-tren", judul: "Tren Kegiatan (5 Tahun Terakhir)", deskripsi: "Jumlah penelitian dan pengabdian per tahun", template: "BAR", dataset: "penelitian-tren", dimensi: "tahun", ukuran: ["penelitian", "pengabdian"] },
  { kunci: "proposal-masuk-tren", judul: "Jumlah Proposal Masuk", deskripsi: "Akumulasi data dari 5 tahun terakhir (2021-2026)", template: "BAR", dataset: "proposal-masuk-tren", dimensi: "tahun", ukuran: ["pertanian", "peternakan", "lppm", "hukum"] },
  { kunci: "proposal-didanai-tren", judul: "Jumlah Proposal Didanai", deskripsi: "Akumulasi data dari 5 tahun terakhir (2022-2026)", template: "BAR", dataset: "proposal-didanai-tren", dimensi: "tahun", ukuran: ["pertanian", "peternakan", "unja", "hukum"] },
  { kunci: "proposal-rincian-tren", judul: "Tren Jumlah Proposal (2021-2026)", deskripsi: "Visualisasi perbandingan proposal masuk, kuota, dan proposal diterima.", template: "LINE", dataset: "proposal-rincian", dimensi: "tahun", ukuran: ["masuk", "kuota", "didanai"] },
  { kunci: "kerjasama-tren", judul: "Tren Kerjasama (5 Tahun Terakhir)", deskripsi: "Kerjasama nasional dan internasional per tahun", template: "BAR", dataset: "kerjasama-tren", dimensi: "tahun", ukuran: ["nasional", "internasional"] },
  { kunci: "dokumen-status", judul: "Status Dokumen Kerjasama", deskripsi: "Jumlah MoU, MoA, dan IA menurut status", template: "BAR", dataset: "dokumen-status", dimensi: "jenis", ukuran: ["aktif", "kadaluarsa", "perpanjangan", "tidak_aktif"] },
  { kunci: "kerjasama-fakultas", judul: "Statistik Kerjasama Per Fakultas", deskripsi: "MoU aktif, MoU kadaluarsa, dan MoA aktif per fakultas", template: "BAR", dataset: "kerjasama-fakultas", dimensi: "fakultas", ukuran: ["mou_aktif", "mou_kadaluarsa", "moa_aktif"] },
  { kunci: "sebaran-pendapatan", judul: "Sebaran Pendapatan", deskripsi: "Komposisi sumber pendapatan institusi", template: "DONUT", dataset: "sebaran-pendapatan", dimensi: "sumber", ukuran: ["persen"] },
  { kunci: "anjani-tren", judul: "Laporan Sistem Anjani", deskripsi: "Monitoring Integritas Akademik (Tren 6 Bulan Terakhir)", template: "BAR", dataset: "anjani-bulanan", dimensi: "bulan", ukuran: ["plagiarisme", "fabrikasi", "falsifikasi"] },
];
