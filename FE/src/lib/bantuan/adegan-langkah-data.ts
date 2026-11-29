// Adegan bab "Cara memakai" untuk menu Beranda, Sumber Data, dan Dataset (adegan ke-n = langkah ke-n di panduan.ts).

import { judul, daftarSumber, daftarDataset, isiDataset } from "./adegan-contoh";
import type { Adegan } from "./adegan-tipe";

export const LANGKAH_DATA: Record<string, Adegan[]> = {
  "/superadmin/beranda": [
    {
      menu: "Beranda",
      isi: [
        judul("Selamat datang, Admin", "Tahun Akademik 2025/2026"),
        { jenis: "kartu", id: "kartu", isi: ["Sumber Data Aktif", "Grafik Tersimpan", "Pengguna Aktif", "Menu Dashboard"] },
        daftarSumber,
      ],
      sorot: "kartu.1",
    },
    {
      menu: "Beranda",
      isi: [
        judul("Panduan Memulai", "Selesaikan langkah berikut agar dashboard siap dipakai pimpinan"),
        {
          jenis: "pilihan",
          id: "mulai",
          opsi: ["✓ Hubungkan sumber data", "✓ Buat dataset", "○ Buat grafik", "○ Susun halaman", "○ Pasang di menu"],
          pilih: 0,
        },
        { jenis: "kartu", isi: ["Sumber Data Aktif", "Grafik Tersimpan", "Pengguna Aktif", "Menu Dashboard"] },
      ],
      sorot: "mulai.2",
    },
    {
      menu: "Beranda",
      isi: [
        judul("Status Koneksi Sumber Data"),
        daftarSumber,
        { jenis: "peringatan", id: "gagal", teks: "SIMPEG gagal tersambung sejak kemarin.", tombol: "Cek ulang" },
      ],
      sorot: "sumber.2.aksi",
    },
  ],
  "/superadmin/sumber-data": [
    {
      menu: "Sumber Data",
      isi: [judul("Manajemen Sumber Data"), { jenis: "tombol", kanan: true, tombol: [{ teks: "+ Tambah Sumber Data Baru", id: "tambah" }] }, daftarSumber],
      sorot: "tambah",
    },
    {
      menu: "Sumber Data",
      isi: [judul("Manajemen Sumber Data"), daftarSumber],
      modal: {
        judul: "Tambah Sumber Data",
        isi: [
          { jenis: "pilihan", id: "tipe", label: "Tipe Database", opsi: ["PostgreSQL", "MySQL", "Neo Feeder", "REST API"], pilih: 0 },
          { jenis: "isian", label: "Host/Endpoint", id: "host", contoh: "10.0.0.5" },
          { jenis: "isian", label: "Username (hanya-baca)", nilai: "datains_baca" },
        ],
      },
      sorot: "host",
      ketik: "siakad.kampus.ac.id",
    },
    {
      menu: "Sumber Data",
      isi: [judul("Manajemen Sumber Data"), daftarSumber],
      modal: {
        judul: "Tambah Sumber Data",
        isi: [
          { jenis: "isian", label: "Host/Endpoint", nilai: "siakad.kampus.ac.id" },
          { jenis: "peringatan", teks: "✓ Koneksi berhasil (32 ms)" },
          {
            jenis: "tombol",
            kanan: true,
            tombol: [
              { teks: "Uji Koneksi", gaya: "garis" },
              { teks: "Simpan Koneksi", id: "simpan" },
            ],
          },
        ],
      },
      sorot: "simpan",
    },
    {
      menu: "Sumber Data",
      isi: [judul("Manajemen Sumber Data"), daftarSumber],
      modal: {
        judul: "Tambah Dataset dari Query",
        isi: [
          { jenis: "isian", label: "Tabel", nilai: "mahasiswa", pilihan: true },
          { jenis: "isian", label: "Kelompokkan per", nilai: "prodi", pilihan: true },
          { jenis: "isian", label: "Hitung", nilai: "Jumlah baris", pilihan: true },
          {
            jenis: "tombol",
            kanan: true,
            tombol: [
              { teks: "Pratinjau", gaya: "garis" },
              { teks: "Simpan & Sinkronkan", id: "sinkron" },
            ],
          },
        ],
      },
      sorot: "sinkron",
    },
    { menu: "Dataset", isi: [judul("Dataset", "Dataset hasil sinkron otomatis muncul di sini"), daftarDataset], sorot: "dataset.0" },
  ],
  "/superadmin/data": [
    {
      menu: "Dataset",
      isi: [
        judul("Dataset"),
        { jenis: "tombol", kanan: true, tombol: [{ teks: "Unggah CSV / Excel", id: "unggah", gaya: "garis" }, { teks: "+ Buat Dataset Baru" }] },
        daftarDataset,
      ],
      sorot: "unggah",
    },
    {
      menu: "Dataset",
      isi: [
        judul("Mahasiswa per Prodi"),
        {
          jenis: "tombol",
          tombol: [
            { teks: "Tambah baris", gaya: "garis" },
            { teks: "Tambah kolom", gaya: "garis" },
            { teks: "Simpan", id: "simpan" },
          ],
        },
        isiDataset,
      ],
      sorot: "baris.1",
    },
    {
      menu: "Dataset",
      isi: [judul("Mahasiswa per Prodi"), isiDataset],
      modal: {
        judul: "Kolom: Mahasiswa Aktif",
        isi: [
          { jenis: "isian", label: "Nama kolom", nilai: "Mahasiswa Aktif" },
          { jenis: "pilihan", id: "tipe", label: "Tipe kolom", opsi: ["Teks / Kategori", "Angka"] },
        ],
      },
      sorot: "tipe.1",
    },
    {
      menu: "Dataset",
      isi: [
        judul("Mahasiswa per Prodi"),
        {
          jenis: "tombol",
          tombol: [
            { teks: "Unduh CSV", gaya: "garis" },
            { teks: "Buat Grafik dari Dataset Ini", id: "grafik" },
          ],
        },
        isiDataset,
      ],
      sorot: "grafik",
    },
  ],
  "/superadmin/data/*": [
    { menu: "Dataset", isi: [judul("Mahasiswa per Prodi"), isiDataset], sorot: "baris.2" },
    {
      menu: "Dataset",
      isi: [
        judul("Mahasiswa per Prodi"),
        {
          jenis: "tombol",
          tombol: [
            { teks: "Tempel dari Excel", id: "tempel", gaya: "garis" },
            { teks: "Salin ke Excel", gaya: "garis" },
          ],
        },
        isiDataset,
      ],
      modal: {
        judul: "Tempel dari Excel / Google Sheets",
        isi: [{ jenis: "pilihan", opsi: ["Ganti semua baris", "Tambahkan ke baris yang ada"], pilih: 1 }],
        setelahKlik: true,
      },
      sorot: "tempel",
    },
    {
      menu: "Dataset",
      isi: [
        judul("Mahasiswa per Prodi"),
        {
          jenis: "tombol",
          kanan: true,
          tombol: [
            { teks: "Batal", gaya: "garis" },
            { teks: "Simpan", id: "simpan" },
          ],
        },
        isiDataset,
      ],
      sorot: "simpan",
    },
    {
      menu: "Dataset",
      isi: [judul("Mahasiswa per Prodi"), { jenis: "tombol", tombol: [{ teks: "Buat Grafik dari Dataset Ini", id: "grafik" }] }, isiDataset],
      sorot: "grafik",
    },
  ],
};
