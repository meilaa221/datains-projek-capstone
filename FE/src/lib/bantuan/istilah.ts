// Kamus istilah per menu (bagian "Istilah penting" di tab Ringkasan).

import type { Istilah } from "./rincian-tipe";

export const ISTILAH_MENU: Record<string, Istilah[]> = {
  "/superadmin/grafik/*": [
    { kata: "Dataset", arti: "Tabel data (baris × kolom) yang menjadi bahan grafik." },
    { kata: "Baris", arti: "Satu catatan data, mis. satu mahasiswa atau satu prodi." },
    { kata: "Kolom", arti: "Satu jenis isi, mis. prodi, status, ipk." },
    { kata: "Kategori", arti: "Kolom pengelompok: grafik dibuat per isi kolom ini (per prodi, per tahun)." },
    { kata: "Nilai / seri", arti: "Angka hasil hitungan per kategori; satu nilai = satu warna di grafik." },
    { kata: "Agregasi", arti: "Cara banyak baris diringkas jadi satu angka: COUNT, UNIK, SUM, AVG, MIN, MAX." },
    { kata: "Tumpuk", arti: "Menambah BARIS dari dataset lain di bawah dataset utama." },
    { kata: "Gabungkan", arti: "Menambah KOLOM dari dataset lain dengan mencocokkan kolom yang sama (seperti VLOOKUP)." },
  ],
  "/superadmin/grafik": [
    { kata: "Grafik", arti: "Hasil olahan dataset (batang, garis, donut, Kartu Angka, tabel) yang disimpan dan bisa dipasang di banyak halaman." },
    { kata: "Folder", arti: "Map untuk merapikan daftar grafik; tidak mengubah tampilan grafik." },
  ],
  "/superadmin/data": [
    { kata: "Dataset", arti: "Tabel data yang disimpan Datains; bahan semua grafik." },
    { kata: "Sinkron", arti: "Dataset yang isinya disalin otomatis dari Sumber Data; terkunci dari pengeditan baris." },
    { kata: "Unggahan / Manual", arti: "Dataset dari file Excel/CSV atau diisi langsung; bisa diedit." },
  ],
  "/superadmin/data/*": [
    { kata: "Teks / Kategori", arti: "Kolom label/pengelompok (prodi, tahun, NIM)." },
    { kata: "Angka", arti: "Kolom nilai yang dijumlah atau dirata-rata (IPK, SKS, jumlah)." },
    { kata: "Kode kolom", arti: "Nama tetap kolom yang dipakai grafik dan rumus." },
  ],
  "/superadmin/sumber-data": [
    { kata: "Sumber data", arti: "Sistem kampus asal data: database SIAKAD/SIMPEG, Neo Feeder, REST API." },
    { kata: "Sinkronisasi", arti: "Penyalinan data terbaru dari sumber ke dataset Datains, otomatis sesuai interval." },
    { kata: "Akun hanya-baca", arti: "Akun database yang hanya boleh membaca, sehingga Datains tidak mungkin mengubah data asli." },
    { kata: "Query", arti: "Perintah pengambilan data dari database; di Datains bisa dibuat tanpa SQL lewat pilihan tabel." },
    { kata: "Latency", arti: "Waktu yang dibutuhkan sumber untuk menjawab, dalam milidetik." },
  ],
  "/superadmin/halaman/*": [
    { kata: "Blok", arti: "Satu bagian halaman: grafik, tabel, judul, catatan, dll." },
    { kata: "Kanvas", arti: "Area tempat blok disusun." },
    { kata: "Lebar blok", arti: "Porsi lebar halaman yang dipakai blok di layar lebar (penuh, 1/2, 1/3, …)." },
  ],
  "/superadmin/halaman": [
    { kata: "Sidebar", arti: "Menu di sisi kiri situs publik tempat pengunjung memilih halaman." },
    { kata: "Menu utama", arti: "Baris teratas di sidebar, berikon, mis. Beranda atau Mahasiswa." },
    { kata: "Grup", arti: "Menu utama tanpa halaman sendiri yang berisi beberapa halaman." },
    { kata: "Halaman", arti: "Satu laman dashboard berisi blok grafik, tabel, dan teks, dengan alamatnya sendiri (mis. /mahasiswa/jumlah)." },
  ],
  "/superadmin/pengguna": [
    { kata: "Peran", arti: "Tingkat akses akun: Superadmin, Editor, atau Pimpinan." },
    { kata: "Akun nonaktif", arti: "Akun yang dicabut aksesnya tanpa dihapus; riwayatnya tetap ada." },
  ],
};
