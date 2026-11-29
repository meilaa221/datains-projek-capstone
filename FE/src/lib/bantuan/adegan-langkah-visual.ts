// Adegan bab "Cara memakai" untuk menu Pembuat Grafik dan Asisten Datains (adegan ke-n = langkah ke-n di panduan.ts).

import { judul, daftarGrafik, pilihTemplate, galeri } from "./adegan-contoh";
import type { Adegan } from "./adegan-tipe";

export const LANGKAH_VISUAL: Record<string, Adegan[]> = {
  "/superadmin/grafik": [
    {
      menu: "Pembuat Grafik",
      isi: [
        judul("Pembuat Grafik"),
        {
          jenis: "tombol",
          kanan: true,
          tombol: [
            { teks: "Folder", gaya: "garis" },
            { teks: "+ Buat Grafik Baru", id: "baru" },
          ],
        },
        daftarGrafik,
      ],
      sorot: "baru",
    },
    {
      menu: "Pembuat Grafik",
      isi: [judul("Buat Grafik Baru"), pilihTemplate(), { jenis: "grafik", bentuk: "batang", judul: "Pratinjau" }],
      sorot: "template.1",
    },
    {
      menu: "Pembuat Grafik",
      isi: [
        judul("Buat Grafik Baru"),
        {
          jenis: "kolom",
          kiri: [
            { jenis: "isian", label: "Dataset", nilai: "Mahasiswa per Prodi", pilihan: true },
            { jenis: "isian", label: "Kelompokkan per", nilai: "Prodi", pilihan: true, id: "kategori" },
            { jenis: "isian", label: "Cara menghitung", nilai: "Jumlah Mahasiswa Aktif", pilihan: true },
          ],
          kanan: [{ jenis: "grafik", bentuk: "batang", judul: "Pratinjau" }],
        },
      ],
      sorot: "kategori",
    },
    {
      menu: "Pembuat Grafik",
      isi: [
        judul("Buat Grafik Baru"),
        {
          jenis: "kolom",
          kiri: [
            { jenis: "isian", label: "Judul grafik", id: "judul", contoh: "Judul…" },
            { jenis: "pilihan", label: "Warna utama", opsi: ["Hijau", "Biru", "Oranye"], pilih: 0 },
          ],
          kanan: [{ jenis: "grafik", bentuk: "batang", judul: "Mahasiswa Aktif per Prodi" }],
        },
      ],
      sorot: "judul",
      ketik: "Mahasiswa Aktif per Prodi",
    },
    {
      menu: "Pembuat Grafik",
      isi: [
        judul("Buat Grafik Baru"),
        {
          jenis: "kolom",
          kiri: [{ jenis: "isian", label: "Judul grafik", nilai: "Mahasiswa Aktif per Prodi" }],
          kanan: [{ jenis: "grafik", bentuk: "batang", judul: "Mahasiswa Aktif per Prodi" }],
        },
        { jenis: "tombol", kanan: true, tombol: [{ teks: "Simpan Grafik", id: "simpan" }] },
      ],
      sorot: "simpan",
    },
  ],
  "/superadmin/grafik/*": [
    {
      menu: "Pembuat Grafik",
      isi: [judul("Edit Grafik"), pilihTemplate(1), { jenis: "isian", label: "Dataset", nilai: "Mahasiswa per Prodi", pilihan: true, id: "dataset" }],
      sorot: "template.3",
    },
    {
      menu: "Pembuat Grafik",
      isi: [
        judul("Edit Grafik"),
        {
          jenis: "kolom",
          kiri: [
            { jenis: "isian", label: "Kelompokkan per", nilai: "Status", pilihan: true },
            { jenis: "isian", label: "Rumus", id: "rumus", contoh: "COUNT()" },
          ],
          kanan: [{ jenis: "grafik", bentuk: "angka", judul: "Persentase Mahasiswa Aktif" }],
        },
      ],
      sorot: "rumus",
      ketik: 'COUNT(status = "Aktif") / COUNT() * 100',
    },
    {
      menu: "Pembuat Grafik",
      isi: [
        judul("Edit Grafik"),
        {
          jenis: "kolom",
          kiri: [
            { jenis: "pilihan", id: "desain", label: "Desain kartu", opsi: ["Standar", "Gelap", "Berwarna"], pilih: 0 },
            { jenis: "isian", label: "Ikon (Bootstrap Icons)", nilai: "people-fill" },
          ],
          kanan: [{ jenis: "grafik", bentuk: "donut", judul: "Pratinjau" }],
        },
      ],
      sorot: "desain.2",
    },
    {
      menu: "Pembuat Grafik",
      isi: [
        judul("Edit Grafik"),
        { jenis: "grafik", bentuk: "donut", judul: "Pratinjau" },
        { jenis: "tombol", kanan: true, tombol: [{ teks: "Simpan Grafik", id: "simpan" }] },
      ],
      sorot: "simpan",
    },
  ],
  "/superadmin/asisten": [
    {
      menu: "Asisten Datains",
      isi: [
        judul("Asisten Datains", "Mau buat grafik apa?"),
        { jenis: "isian", label: "Pertanyaan untuk asisten", id: "tanya", contoh: "Tulis kebutuhan Anda…" },
        { jenis: "pilihan", label: "Coba juga:", opsi: ["Jumlah dosen per jabatan", "Cek kualitas data mahasiswa"] },
      ],
      sorot: "tanya",
      ketik: "jumlah mahasiswa aktif per prodi, bentuk batang",
    },
    {
      menu: "Asisten Datains",
      isi: [
        judul("Asisten Datains"),
        {
          jenis: "chat",
          tanya: "jumlah mahasiswa aktif per prodi, bentuk batang",
          jawab: "Saya pakai dataset Mahasiswa per Prodi, dikelompokkan per Prodi, dijumlahkan.",
          idKirim: "kirim",
        },
        { jenis: "tombol", kanan: true, tombol: [{ teks: "Kirim", id: "kirim" }] },
      ],
      sorot: "kirim",
    },
    {
      menu: "Asisten Datains",
      isi: [
        judul("Asisten Datains"),
        { jenis: "chat", tanya: "jumlah mahasiswa aktif per prodi, bentuk batang", jawab: "Draf grafik siap. Periksa angkanya sebelum disimpan." },
        {
          jenis: "tombol",
          tombol: [
            { teks: "Simpan grafik", id: "simpan" },
            { teks: "Buka di Pembuat Grafik", gaya: "garis" },
          ],
        },
      ],
      sorot: "simpan",
    },
    {
      menu: "Halaman & Menu",
      isi: [
        judul("Akademik", "/akademik"),
        { jenis: "editor-halaman", galeri, kanvas: ["Judul Halaman", "Kartu Angka"], tambahSetelahKlik: "Grafik: Mahasiswa Aktif per Prodi" },
      ],
      sorot: "galeri.2",
    },
  ],
};
