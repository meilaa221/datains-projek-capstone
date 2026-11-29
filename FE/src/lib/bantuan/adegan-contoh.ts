// Potongan layar tiruan yang dipakai berulang di banyak adegan.

import type { ElemenAdegan } from "./adegan-tipe";

export const judul = (teks: string, sub?: string): ElemenAdegan => ({ jenis: "judul", teks, sub });

export const daftarSumber: ElemenAdegan = {
  jenis: "tabel",
  id: "sumber",
  kolom: ["Nama Sistem", "Tipe", "Status", "Terakhir Sinkron"],
  isi: [
    ["SIAKAD", "PostgreSQL", "● Aktif", "5 menit lalu"],
    ["Neo Feeder", "Feeder", "● Aktif", "1 jam lalu"],
    ["SIMPEG", "MySQL", "● Gagal", "kemarin"],
  ],
  baris: 3,
  aksi: true,
};

export const daftarDataset: ElemenAdegan = {
  jenis: "tabel",
  id: "dataset",
  kolom: ["Nama dataset", "Asal data", "Baris"],
  isi: [
    ["Mahasiswa per Prodi", "SIAKAD", "24"],
    ["Data Dosen", "Diisi manual", "312"],
    ["Beasiswa per Fakultas", "Excel", "9"],
  ],
  baris: 3,
};

export const isiDataset: ElemenAdegan = {
  jenis: "tabel",
  id: "baris",
  kolom: ["Prodi", "Fakultas", "Mahasiswa Aktif"],
  isi: [
    ["Informatika", "Teknik", "1.204"],
    ["Akuntansi", "Ekonomi", "986"],
    ["Keperawatan", "Kesehatan", "1.430"],
    ["Hukum", "Hukum", "640"],
  ],
  baris: 4,
};

export const daftarGrafik: ElemenAdegan = {
  jenis: "tabel",
  id: "grafik",
  kolom: ["Judul grafik", "Template", "Dipakai di"],
  isi: [
    ["Mahasiswa Aktif per Prodi", "Batang", "/akademik"],
    ["Total Mahasiswa", "Kartu Angka", "/ , /akademik"],
    ["Sebaran Jabatan Dosen", "Donut", "Belum dipakai"],
  ],
  baris: 3,
  aksi: true,
};

export const pilihTemplate = (pilih?: number): ElemenAdegan => ({
  jenis: "pilihan",
  id: "template",
  label: "Template",
  opsi: ["Kartu Angka", "Batang", "Garis", "Donut", "Tabel", "Peta Sebaran"],
  pilih,
});

export const daftarHalaman: ElemenAdegan = {
  jenis: "tabel",
  id: "halaman",
  kolom: ["Judul halaman", "Alamat", "Blok"],
  isi: [
    ["Beranda", "/", "8"],
    ["Akademik", "/akademik", "6"],
    ["Kepegawaian", "/kepegawaian", "5"],
  ],
  baris: 3,
  aksi: true,
};

export const galeri = ["Judul Halaman", "Kartu Angka", "Grafik", "Tabel", "Catatan"];

export const daftarMenu: ElemenAdegan = {
  jenis: "menu",
  item: [
    { teks: "Beranda", halaman: "Beranda — /" },
    { teks: "Akademik", halaman: "Akademik — /akademik", sub: ["Mahasiswa", "Lulusan"] },
    { teks: "SDM", halaman: "Tanpa halaman", sub: ["Kepegawaian"] },
  ],
};

export const daftarPengguna: ElemenAdegan = {
  jenis: "tabel",
  id: "pengguna",
  kolom: ["Nama & Email", "Peran", "Status", "Login Terakhir"],
  isi: [
    ["Siti Aminah", "Editor", "Aktif", "hari ini"],
    ["Budi Santoso", "Pimpinan", "Aktif", "kemarin"],
    ["Rina Wati", "Editor", "Nonaktif", "2 bulan lalu"],
  ],
  baris: 3,
  aksi: true,
};

export const daftarLog: ElemenAdegan = {
  jenis: "tabel",
  id: "log",
  kolom: ["Waktu", "Pengguna", "Aktivitas", "Status"],
  isi: [
    ["10:42", "Siti Aminah", "Mengubah grafik", "Berhasil"],
    ["10:15", "admin", "Login", "Berhasil"],
    ["09:58", "tidak dikenal", "Login", "Gagal"],
    ["09:30", "Budi Santoso", "Mengunduh data", "Berhasil"],
  ],
  baris: 4,
};
