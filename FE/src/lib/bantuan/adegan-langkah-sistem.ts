// Adegan bab "Cara memakai" untuk menu Pengguna, Pengaturan, dan Log Aktivitas (adegan ke-n = langkah ke-n di panduan.ts).

import { judul, daftarPengguna, daftarLog } from "./adegan-contoh";
import type { Adegan } from "./adegan-tipe";

export const LANGKAH_SISTEM: Record<string, Adegan[]> = {
  "/superadmin/pengguna": [
    {
      menu: "Pengguna",
      isi: [judul("Manajemen Pengguna"), { jenis: "tombol", kanan: true, tombol: [{ teks: "+ Tambah Pengguna Baru", id: "tambah" }] }, daftarPengguna],
      modal: {
        judul: "Tambah Pengguna Baru",
        isi: [
          { jenis: "isian", label: "Nama Lengkap", nilai: "Dr. Siti Aminah, M.Si" },
          { jenis: "isian", label: "Email (dipakai untuk login)", nilai: "siti@kampus.ac.id" },
          { jenis: "pilihan", label: "Peran", opsi: ["Superadmin", "Editor", "Pimpinan"], pilih: 1 },
        ],
        setelahKlik: true,
      },
      sorot: "tambah",
    },
    {
      menu: "Pengguna",
      isi: [judul("Manajemen Pengguna"), { jenis: "kartu", isi: ["Total Pengguna", "Akun Aktif", "Belum Pernah Login"] }, daftarPengguna],
      sorot: "pengguna.0",
    },
    {
      menu: "Pengguna",
      isi: [judul("Manajemen Pengguna"), daftarPengguna],
      modal: {
        judul: "Edit Pengguna",
        isi: [
          { jenis: "pilihan", id: "aktif", label: "Akun Aktif", opsi: ["Aktif", "Nonaktif"], pilih: 0 },
          { jenis: "peringatan", teks: "Akun nonaktif tidak bisa login dan sesinya langsung berakhir." },
        ],
      },
      sorot: "aktif.1",
    },
  ],
  "/superadmin/pengaturan": [
    {
      menu: "Pengaturan",
      isi: [
        judul("Pengaturan", "Identitas Institusi"),
        {
          jenis: "kolom",
          kiri: [
            { jenis: "isian", label: "Nama Universitas", nilai: "Universitas Contoh" },
            { jenis: "isian", label: "Tahun Akademik", id: "tahun", contoh: "2025/2026" },
          ],
          kanan: [
            { jenis: "isian", label: "Nama Singkat", nilai: "UC Datalab" },
            { jenis: "isian", label: "Email Kontak Utama", nilai: "datalab@kampus.ac.id" },
          ],
        },
      ],
      sorot: "tahun",
      ketik: "2026/2027",
    },
    {
      menu: "Pengaturan",
      isi: [
        judul("Pengaturan"),
        { jenis: "pilihan", label: "Warna Tema Utama", opsi: ["Hijau", "Biru", "Merah"], pilih: 0 },
        {
          jenis: "tombol",
          kanan: true,
          tombol: [
            { teks: "Batalkan Perubahan", gaya: "garis" },
            { teks: "Simpan", id: "simpan" },
          ],
        },
      ],
      sorot: "simpan",
    },
    {
      menu: "Pengaturan",
      isi: [
        judul("Pengaturan"),
        { jenis: "isian", label: "Logo Institusi", nilai: "logo-kampus.png" },
        { jenis: "tombol", tombol: [{ teks: "Lihat Situs Publik ↗", gaya: "garis", id: "situs" }] },
      ],
      sorot: "situs",
    },
  ],
  "/superadmin/log-aktifitas": [
    {
      menu: "Log Aktivitas",
      isi: [judul("Log Aktivitas"), { jenis: "pilihan", id: "periode", label: "Periode", opsi: ["Hari ini", "7 hari", "30 hari"], pilih: 0 }, daftarLog],
      sorot: "periode.1",
    },
    {
      menu: "Log Aktivitas",
      isi: [judul("Log Aktivitas"), { jenis: "kartu", isi: ["Total Aktivitas", "Pengguna Login", "Perubahan Konfigurasi", "Aktivitas Gagal"] }, daftarLog],
      sorot: "log.2",
    },
    {
      menu: "Log Aktivitas",
      isi: [judul("Log Aktivitas"), { jenis: "tombol", kanan: true, tombol: [{ teks: "Ekspor Log (CSV)", id: "ekspor", gaya: "garis" }] }, daftarLog],
      sorot: "ekspor",
    },
  ],
};
