// Adegan video untuk kelompok fitur menu Pengguna, Pengaturan, dan Log Aktivitas (urutan sama dengan fitur-sistem.ts).

import { bab, ikon, t, type BabFitur } from "./adegan-alat";
import { daftarLog, daftarPengguna, judul } from "./adegan-contoh";

export const BAB_SISTEM: Record<string, BabFitur[]> = {
  "/superadmin/pengguna": [
    bab(
      "Pengguna",
      [judul("Manajemen Pengguna"), { jenis: "kartu", id: "k", isi: ["Total Pengguna", "Akun Aktif", "Belum Pernah Login"] }, daftarPengguna],
      ["k.0", "k.1", "k.2"],
    ),
    bab(
      "Pengguna",
      [
        judul("Daftar Pengguna"),
        daftarPengguna,
        { jenis: "tombol", kanan: true, tombol: [ikon("✎", "edit"), ikon("🗑", "hapus"), t("Sebelumnya", "prev", "garis")] },
        { jenis: "teks", id: "env", teks: "Akun superadmin cadangan dari file .env tidak tampil di sini dan selalu bisa login." },
      ],
      ["pengguna.kepala", "edit", "hapus", "env", "prev"],
    ),
    bab("Pengguna", [judul("Manajemen Pengguna"), daftarPengguna], ["nama", "email", "sandi", "telp", "peran.0", "peran.1", "peran.2", "aktif.0", "simpan"], {
      judul: "Tambah Pengguna Baru",
      isi: [
        {
          jenis: "kolom",
          kiri: [
            { jenis: "isian", id: "nama", label: "Nama Lengkap", nilai: "Dr. Siti Aminah, M.Si" },
            { jenis: "isian", id: "sandi", label: "Kata sandi (min. 8 karakter)", nilai: "••••••••" },
          ],
          kanan: [
            { jenis: "isian", id: "email", label: "Email (dipakai untuk login)", nilai: "siti@kampus.ac.id" },
            { jenis: "isian", id: "telp", label: "Telepon & Unit Kerja", nilai: "08… · Fakultas Teknik" },
          ],
        },
        { jenis: "pilihan", id: "peran", label: "Peran", opsi: ["Superadmin", "Editor", "Pimpinan"], pilih: 1 },
        { jenis: "pilihan", id: "aktif", label: "Akun aktif", opsi: ["Ya"], pilih: 0 },
        { jenis: "tombol", kanan: true, tombol: [t("Batal", undefined, "garis"), t("Tambah Pengguna", "simpan")] },
      ],
    }),
  ],
  "/superadmin/pengaturan": [
    bab(
      "Pengaturan",
      [
        judul("Identitas Institusi"),
        {
          jenis: "kolom",
          kiri: [
            { jenis: "isian", id: "univ", label: "Nama Universitas", nilai: "Universitas Contoh" },
            { jenis: "isian", id: "tahun", label: "Tahun Akademik", nilai: "2025/2026" },
            { jenis: "isian", id: "email", label: "Email Kontak Utama", nilai: "datalab@kampus.ac.id" },
            { jenis: "isian", id: "alamat", label: "Alamat Kantor Pusat", nilai: "Jl. Kampus No. 1" },
          ],
          kanan: [
            { jenis: "isian", id: "singkat", label: "Nama Singkat", nilai: "UC Datalab" },
            { jenis: "isian", id: "slogan", label: "Slogan Institusi", nilai: "Unggul dan Berdaya Saing" },
            { jenis: "isian", id: "logo", label: "Logo Institusi (SVG/PNG/JPG, maks. 1MB)", nilai: "Klik untuk ganti logo" },
          ],
        },
      ],
      ["univ", "singkat", "tahun", "slogan", "email", "logo", "alamat"],
    ),
    bab(
      "Pengaturan",
      [
        judul("Konfigurasi Tampilan"),
        { jenis: "pilihan", id: "warna", label: "Warna Tema Utama", opsi: ["Institutional Green", "Warna Kustom"], pilih: 0 },
        { jenis: "pilihan", id: "radius", label: "Radius Sudut", opsi: ["4px", "8px", "12px"], pilih: 1 },
        { jenis: "pilihan", id: "gelap", label: "Mode Gelap", opsi: ["Mati", "Aktifkan dark mode"], pilih: 0 },
      ],
      ["warna.0", "radius.2", "gelap.1"],
    ),
    bab(
      "Pengaturan",
      [
        judul("Keamanan & Akses"),
        { jenis: "isian", id: "sesi", label: "Durasi Sesi Login (Menit)", nilai: "120" },
        { jenis: "teks", teks: "Setelah lewat, pengguna harus login ulang. Berlaku untuk login berikutnya." },
      ],
      ["sesi"],
    ),
    bab(
      "Pengaturan",
      [judul("Pengaturan"), { jenis: "tombol", kanan: true, tombol: [t("Batalkan Perubahan", "batal", "garis"), t("Simpan Perubahan", "simpan")] }],
      ["simpan", "batal"],
    ),
  ],
  "/superadmin/log-aktifitas": [
    bab(
      "Log Aktivitas",
      [judul("Log Aktivitas"), { jenis: "kartu", id: "k", isi: ["Total Aktivitas", "Aktivitas Gagal", "Perubahan Konfigurasi", "Pengguna Login"] }, daftarLog],
      ["k.0", "k.1", "k.2", "k.3"],
    ),
    bab(
      "Log Aktivitas",
      [
        judul("Log Aktivitas"),
        { jenis: "pilihan", id: "periode", label: "Periode", opsi: ["Hari Ini", "7 Hari Terakhir", "30 Hari Terakhir", "Semua"], pilih: 0 },
        { jenis: "tombol", tombol: [t("Semua Peran ▾", "peran", "garis"), t("Semua Status ▾", "status", "garis")] },
        daftarLog,
      ],
      ["periode.1", "peran", "status"],
    ),
    bab(
      "Log Aktivitas",
      [
        judul("Log Aktivitas"),
        {
          jenis: "tabel",
          id: "log",
          kolom: ["Waktu", "Pengguna", "Aktivitas", "Alamat IP", "Status"],
          isi: [
            ["10:42", "Siti Aminah", "Mengubah grafik", "10.1.2.33", "Berhasil"],
            ["09:58", "tidak dikenal", "Login", "182.4.9.10", "Gagal"],
          ],
          baris: 2,
        },
        { jenis: "tombol", kanan: true, tombol: [t("Sebelumnya", "prev", "garis")] },
      ],
      ["log.kepala", "log.0", "log.1", "prev"],
    ),
    bab("Log Aktivitas", [judul("Log Aktivitas"), { jenis: "tombol", kanan: true, tombol: [t("Ekspor Log (CSV)", "ekspor", "garis")] }, daftarLog], ["ekspor"]),
  ],
};
