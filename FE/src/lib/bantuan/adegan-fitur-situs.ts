// Adegan video untuk kelompok fitur menu Halaman & Menu (urutan sama dengan fitur-situs.ts).

import { bab, ikon, t, type BabFitur } from "./adegan-alat";
import { galeri, judul } from "./adegan-contoh";

export const BAB_SITUS: Record<string, BabFitur[]> = {
  "/superadmin/halaman": [
    bab(
      "Halaman & Menu",
      [
        judul("Halaman & Menu"),
        { jenis: "tombol", tombol: [t("+ Buat Halaman", "buat"), t("+ Tambah Grup", "grup", "garis"), t("Lihat situs ↗", "situs", "garis")] },
        {
          jenis: "menu",
          item: [
            { teks: "Beranda", halaman: "/ · Edit isi" },
            { teks: "Mahasiswa", halaman: "Grup", sub: ["Jumlah Mahasiswa", "Lulusan"] },
            { teks: "Tata Kelola", halaman: "Grup", sub: ["Keuangan", "Publikasi"] },
          ],
        },
      ],
      ["buat", "grup", "situs"],
    ),
    bab(
      "Halaman & Menu",
      [
        judul("Menu utama"),
        {
          jenis: "tombol",
          tombol: [
            ikon("▣▾", "ikon"),
            t("Mahasiswa", "nama", "garis"),
            t("Grup", "jenis", "garis"),
            t("Pindah ke: menu utama ▾", "pindah", "garis"),
            ikon("↑", "urut"),
            ikon("🗑", "hapus"),
          ],
        },
        { jenis: "teks", teks: "↳ Jumlah Mahasiswa · ↳ Lulusan" },
        { jenis: "tombol", tombol: [t("+ Buat halaman baru di “Mahasiswa”", "baru", "garis")] },
      ],
      ["ikon", "nama", "jenis", "pindah", "urut", "hapus", "baru"],
    ),
    bab(
      "Halaman & Menu",
      [
        judul("Halaman di dalam grup"),
        {
          jenis: "tombol",
          tombol: [t("↳ Lulusan", "nama", "garis"), t("Edit isi", "edit", "garis"), t("Pindah ke ▾", "pindah", "garis"), ikon("↑", "urut"), ikon("✕", "lepas"), ikon("⋯", "lain")],
        },
        { jenis: "peringatan", id: "hilang", teks: "Halaman /mahasiswa/arsip sudah tidak ada" },
      ],
      ["nama", "edit", "pindah", "urut", "lepas", "lain", "hilang"],
    ),
    bab(
      "Halaman & Menu",
      [
        judul("Belum ada di sidebar"),
        { jenis: "tombol", kanan: true, tombol: [t("Pasang 2 halaman sesuai saran", "semua")] },
        {
          jenis: "tabel",
          id: "b",
          kolom: ["Halaman", "Letak", ""],
          isi: [
            ["Beasiswa", "Di dalam “Mahasiswa” · Saran", "Pasang"],
            ["▸ 11 halaman detail (IKU 1, IKU 2, …)", "dibuka dari tombol Detail", ""],
          ],
          baris: 2,
          aksi: true,
        },
      ],
      ["b.kepala", "b.0", "b.0.aksi", "semua", "b.1"],
    ),
    bab(
      "Halaman & Menu",
      [
        judul("Halaman & Menu"),
        {
          jenis: "menu",
          item: [
            { teks: "Beranda", halaman: "/ · Edit isi" },
            { teks: "Mahasiswa", halaman: "Grup", sub: ["Jumlah Mahasiswa", "Lulusan"] },
            { teks: "Tata Kelola", halaman: "Grup", sub: ["Keuangan", "Publikasi"] },
          ],
        },
      ],
      ["judul", "letak", "ikon", "alamat", "buat"],
      {
        judul: "Buat Halaman Baru",
        isi: [
          { jenis: "isian", id: "judul", label: "Judul halaman", nilai: "Beasiswa" },
          { jenis: "isian", id: "letak", label: "Letak di sidebar", nilai: "Menu utama", pilihan: true },
          { jenis: "isian", id: "ikon", label: "Ikon", nilai: "▣ Mahasiswa", pilihan: true },
          { jenis: "isian", id: "alamat", label: "Alamat halaman", nilai: "/beasiswa" },
          { jenis: "tombol", kanan: true, tombol: [t("Buat & Isi Halaman", "buat")] },
        ],
      },
    ),
  ],
  "/superadmin/halaman/*": [
    bab(
      "Halaman & Menu",
      [
        { jenis: "tombol", tombol: [t("← Semua halaman", "semua", "garis"), t("Buka halaman ↗", "buka", "garis"), t("Hapus halaman", "hapus", "bahaya")] },
        {
          jenis: "kolom",
          kiri: [{ jenis: "isian", id: "info", label: "Judul & alamat", nilai: "Akademik · /akademik" }],
          kanan: [{ jenis: "pilihan", id: "tab", label: "Tampilan editor", opsi: ["Susun Halaman (3 blok)", "Pratinjau"], pilih: 0 }],
        },
        { jenis: "teks", id: "oto", teks: "✓ Semua perubahan tersimpan otomatis" },
        { jenis: "editor-halaman", galeri, kanvas: ["Judul Halaman", "Kartu Angka", "Grafik: Lulusan"] },
      ],
      ["semua", "info", "buka", "hapus", "tab.1", "oto"],
    ),
    bab(
      "Halaman & Menu",
      [
        { jenis: "pilihan", id: "tab", opsi: ["Blok", "Dari Folder", "Tampilan"], pilih: 0 },
        { jenis: "editor-halaman", galeri, kanvas: ["Judul Halaman", "Kartu Angka"] },
      ],
      ["tab.0", "tab.1", "tab.2"],
    ),
    bab(
      "Halaman & Menu",
      [
        judul("Galeri blok"),
        {
          jenis: "pilihan",
          id: "b",
          opsi: [
            "Judul Halaman",
            "Grafik / Kartu Angka",
            "Tabel",
            "Kartu Teks",
            "Catatan",
            "Daftar Status",
            "Judul Bagian",
            "Sorotan",
            "Predikat",
            "Gambar",
            "Navigasi",
            "Daftar Progres (lama)",
          ],
        },
        { jenis: "editor-halaman", galeri, kanvas: ["Judul Halaman", "Grafik: Lulusan"] },
      ],
      ["b.0", "b.1", "b.2", "b.3", "b.4", "b.5", "b.6", "b.7", "b.8", "b.9", "b.10", "b.11"],
    ),
    bab(
      "Halaman & Menu",
      [
        { jenis: "tombol", kanan: true, tombol: [ikon("↑", "naik"), ikon("↓"), ikon("✎", "edit"), t("Duplikat", "dup", "garis"), ikon("🗑", "hapus")] },
        { jenis: "editor-halaman", galeri, kanvas: ["Judul Halaman", "Kartu Angka", "Grafik: Lulusan"] },
      ],
      ["kanvas.2", "naik", "edit", "dup", "hapus"],
    ),
    bab(
      "Halaman & Menu",
      [
        judul("Tab Tampilan"),
        { jenis: "pilihan", id: "lebar", label: "Lebar blok", opsi: ["Penuh", "3/4", "2/3", "1/2", "1/3", "1/4"], pilih: 3 },
        { jenis: "pilihan", id: "ukuran", label: "Ukuran", opsi: ["Kecil", "Sedang", "Besar", "Sangat besar"], pilih: 1 },
        {
          jenis: "pilihan",
          id: "gaya",
          label: "Gaya kotak",
          opsi: ["Standar", "Garis berwarna", "Aksen atas", "Latar lembut", "Bayangan", "Tanpa kotak"],
          pilih: 0,
        },
        { jenis: "pilihan", id: "warna", label: "Warna kotak", opsi: ["Hijau", "Biru", "Oranye"] },
      ],
      ["lebar.3", "ukuran.2", "gaya.2", "warna.1"],
    ),
    bab(
      "Halaman & Menu",
      [judul("Edit Blok › Tabel"), { jenis: "editor-halaman", galeri, kanvas: ["Judul Halaman", "Tabel IKU"] }],
      ["sumber.1", "format", "pola", "total", "nomor", "desain.1", "ket", "excel", "tambah"],
      {
        judul: "Edit Blok: Tabel",
        isi: [
          { jenis: "pilihan", id: "sumber", label: "Sumber data", opsi: ["Isi manual", "Dari dataset"], pilih: 0 },
          {
            jenis: "kolom",
            kiri: [
              { jenis: "isian", id: "format", label: "Format kolom", nilai: "Bar progres (%) · Rata kanan", pilihan: true },
              { jenis: "isian", id: "pola", label: "Teks + isi kolom", nilai: "Realisasi = {aee_realisasi}%" },
              { jenis: "isian", id: "total", label: "Baris total", nilai: "Otomatis", pilihan: true },
            ],
            kanan: [
              { jenis: "isian", id: "nomor", label: "Nomor otomatis · Pencarian", nilai: "☑ · ☑" },
              { jenis: "pilihan", id: "desain", label: "Desain tabel", opsi: ["Standar", "Garis hijau"] },
              { jenis: "isian", id: "ket", label: "Judul, keterangan, tombol", nilai: "Capaian IKU 2025" },
            ],
          },
          {
            jenis: "tombol",
            tombol: [t("Unduh ke Excel / Isi dari Excel", "excel", "garis"), t("+ Tambah Kolom / Baris", "tambah", "garis"), t("Simpan Blok")],
          },
        ],
      },
    ),
  ],
};
