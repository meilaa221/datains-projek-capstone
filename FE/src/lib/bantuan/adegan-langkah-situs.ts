// Adegan bab "Cara memakai" untuk menu Halaman & Menu (adegan ke-n = langkah ke-n di panduan.ts).

import { judul, galeri } from "./adegan-contoh";
import type { Adegan } from "./adegan-tipe";

export const LANGKAH_SITUS: Record<string, Adegan[]> = {
  "/superadmin/halaman": [
    {
      menu: "Halaman & Menu",
      isi: [
        judul("Halaman & Menu"),
        {
          jenis: "tombol",
          tombol: [
            { teks: "+ Buat Halaman", id: "buat" },
            { teks: "+ Tambah Grup", gaya: "garis" },
          ],
        },
        {
          jenis: "menu",
          item: [
            { teks: "Beranda", halaman: "/ · Edit isi" },
            { teks: "Mahasiswa", halaman: "Grup", sub: ["Jumlah Mahasiswa", "Lulusan"] },
            { teks: "Tata Kelola", halaman: "Grup", sub: ["Keuangan", "Publikasi"] },
          ],
        },
      ],
      modal: {
        judul: "Buat Halaman Baru",
        isi: [
          { jenis: "isian", label: "Judul halaman", nilai: "Beasiswa" },
          { jenis: "isian", label: "Letak di sidebar", nilai: "Di dalam “Mahasiswa”", pilihan: true },
          { jenis: "isian", label: "Alamat halaman", nilai: "/mahasiswa/beasiswa" },
          { jenis: "tombol", kanan: true, tombol: [{ teks: "Buat & Isi Halaman" }] },
        ],
        setelahKlik: true,
      },
      sorot: "buat",
    },
    {
      menu: "Halaman & Menu",
      isi: [
        judul("Beasiswa", "/mahasiswa/beasiswa"),
        { jenis: "editor-halaman", galeri, kanvas: ["Judul Halaman"], tambahSetelahKlik: "Grafik: Penerima Beasiswa" },
      ],
      sorot: "galeri.2",
    },
    {
      menu: "Halaman & Menu",
      isi: [
        judul("Halaman & Menu"),
        {
          jenis: "menu",
          item: [
            { teks: "Beranda", halaman: "/ · Edit isi" },
            { teks: "Mahasiswa", halaman: "Grup", sub: ["Jumlah Mahasiswa", "Lulusan"] },
            { teks: "Tata Kelola", halaman: "Grup", sub: ["Keuangan", "Publikasi"] },
          ],
        },
        { jenis: "isian", id: "pindah", label: "Publikasi", nilai: "Pindah ke: dalam “Tata Kelola”", pilihan: true },
      ],
      sorot: "pindah",
    },
    {
      menu: "Halaman & Menu",
      isi: [
        judul("Halaman & Menu"),
        {
          jenis: "kolom",
          kiri: [{ jenis: "isian", id: "nama", label: "Nama di sidebar", nilai: "Data Mahasiswa" }],
          kanan: [{ jenis: "isian", label: "Ikon", nilai: "▣ Mahasiswa", pilihan: true }],
        },
        {
          jenis: "menu",
          item: [
            { teks: "Beranda", halaman: "/ · Edit isi" },
            { teks: "Mahasiswa", halaman: "Grup", sub: ["Jumlah Mahasiswa", "Lulusan"] },
            { teks: "Tata Kelola", halaman: "Grup", sub: ["Keuangan", "Publikasi"] },
          ],
        },
      ],
      sorot: "nama",
      ketik: "Data Mahasiswa",
    },
  ],
  "/superadmin/halaman/*": [
    {
      menu: "Halaman & Menu",
      isi: [
        judul("Akademik", "/akademik"),
        { jenis: "editor-halaman", galeri, kanvas: ["Judul Halaman", "Kartu Angka"], tambahSetelahKlik: "Grafik: Lulusan per Tahun" },
      ],
      sorot: "galeri.2",
    },
    {
      menu: "Halaman & Menu",
      isi: [judul("Akademik", "/akademik"), { jenis: "editor-halaman", galeri, kanvas: ["Judul Halaman", "Kartu Angka", "Grafik: Lulusan per Tahun"] }],
      modal: { judul: "Edit Blok", isi: [{ jenis: "isian", label: "Pilih grafik", nilai: "Lulusan per Tahun", pilihan: true }], setelahKlik: true },
      sorot: "kanvas.2",
    },
    {
      menu: "Halaman & Menu",
      isi: [judul("Akademik", "/akademik"), { jenis: "editor-halaman", galeri, kanvas: ["Judul Halaman", "Kartu Angka", "Grafik: Lulusan per Tahun"] }],
      modal: {
        judul: "Edit Blok › Tampilan",
        isi: [{ jenis: "pilihan", id: "lebar", label: "Lebar blok di layar lebar", opsi: ["1/3", "1/2", "Penuh"], pilih: 2 }],
      },
      sorot: "lebar.1",
    },
    {
      menu: "Halaman & Menu",
      isi: [
        judul("Akademik", "/akademik"),
        { jenis: "pilihan", id: "tab", opsi: ["Susun Halaman (3 blok)", "Pratinjau"], pilih: 0 },
        { jenis: "editor-halaman", galeri, kanvas: ["Judul Halaman", "Kartu Angka", "Grafik: Lulusan per Tahun"] },
      ],
      sorot: "tab.1",
    },
  ],
};
