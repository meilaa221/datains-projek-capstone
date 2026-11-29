// Penjelasan fitur menu Pengguna, Pengaturan, dan Log Aktivitas.

import { FITUR_PAGINASI, type KelompokFitur } from "./fitur-tipe";

export const FITUR_SISTEM: Record<string, KelompokFitur[]> = {
  "/superadmin/pengguna": [
    {
      bagian: "Kartu ringkasan",
      daftar: [
        { nama: "Total Pengguna", teks: "Jumlah semua akun di daftar." },
        { nama: "Akun Aktif", teks: "Akun yang boleh login." },
        { nama: "Belum Pernah Login", teks: "Akun yang dibuat tetapi belum pernah dipakai; mungkin pemiliknya belum menerima email & kata sandinya." },
      ],
    },
    {
      bagian: "Daftar Pengguna",
      daftar: [
        { nama: "Kolom daftar", teks: "Nama & Email, Peran, Unit Kerja, Status (Aktif/Nonaktif), dan Login Terakhir." },
        { nama: "Edit (ikon pensil)", teks: "Mengubah data, peran, status, atau kata sandi akun." },
        {
          nama: "Hapus (ikon tempat sampah)",
          teks: "Menghapus akun; akun itu tidak bisa masuk lagi. Riwayatnya di Log Aktivitas tetap tersimpan.",
          awas: "Akun sendiri tidak bisa dihapus. Bila hanya ingin mencabut akses sementara, nonaktifkan saja.",
        },
        {
          nama: "Akun superadmin cadangan",
          teks: "Akun dari file .env server tidak tampil di daftar dan selalu bisa login, untuk berjaga-jaga bila semua akun lain terkunci.",
        },
        FITUR_PAGINASI,
      ],
    },
    {
      bagian: "Formulir Tambah / Edit Pengguna",
      daftar: [
        { nama: "Nama Lengkap", teks: "Nama pemilik akun, mis. Dr. Siti Aminah, M.Si." },
        { nama: "Email (dipakai untuk login)", teks: "Alamat email sebagai nama login." },
        {
          nama: "Kata sandi",
          teks: "Minimal 8 karakter untuk akun baru. Saat Edit, kosongkan bila tidak diganti. Klik ikon mata untuk melihat isian.",
          awas: "Sampaikan email dan kata sandi awal kepada pemilik akun secara langsung.",
        },
        { nama: "Telepon & Unit Kerja", teks: "Data pelengkap (opsional) agar mudah menghubungi pemilik akun." },
        { nama: "Peran: Superadmin", teks: "Semua akses, termasuk sumber data, pengguna, pengaturan, dan log." },
        { nama: "Peran: Editor", teks: "Menyusun halaman dashboard, grafik, data, dan menu." },
        { nama: "Peran: Pimpinan", teks: "Hanya melihat panel (mis. Rektor/Wakil Rektor); tidak bisa mengubah apa pun." },
        { nama: "Akun aktif", teks: "Matikan untuk mencabut akses. Akun nonaktif tidak bisa login dan sesinya langsung berakhir." },
        { nama: "Tambah Pengguna / Simpan Perubahan", teks: "Menyimpan akun." },
      ],
    },
  ],
  "/superadmin/pengaturan": [
    {
      bagian: "Identitas Institusi",
      daftar: [
        { nama: "Nama Universitas", teks: "Nama lengkap institusi yang tampil di situs publik dan panel admin." },
        { nama: "Nama Singkat", teks: "Nama pendek yang tampil di sidebar, mis. UNISA Datalab." },
        { nama: "Tahun Akademik", teks: "Tahun akademik berjalan, mis. 2025/2026; tampil di judul beberapa halaman. Perbarui setiap pergantian tahun." },
        { nama: "Slogan Institusi", teks: "Kalimat singkat identitas kampus, disimpan bersama identitas institusi." },
        { nama: "Email Kontak Utama", teks: "Email yang ditawarkan kepada pengguna yang butuh bantuan (tombol Kirim email di panel Bantuan)." },
        {
          nama: "Logo Institusi",
          teks: "Klik untuk unggah atau ganti logo: SVG, PNG, atau JPG, maksimal 1 MB. Pakai logo bawaan Datains untuk kembali ke logo awal.",
        },
        { nama: "Alamat Kantor Pusat", teks: "Alamat kampus, disimpan bersama identitas institusi." },
      ],
    },
    {
      bagian: "Konfigurasi Tampilan",
      daftar: [
        { nama: "Warna Tema Utama", teks: "Warna utama portal; Institutional Green adalah warna bawaan." },
        { nama: "Radius Sudut (Roundness)", teks: "Tingkat kelengkungan sudut kotak: 4px, 8px, atau 12px." },
        {
          nama: "Mode Gelap",
          teks: "Aktifkan dark mode untuk tampilan berlatar gelap.",
          awas: "Ketiga pilihan tampilan ini sudah bisa disimpan, tetapi belum diterapkan ke tema dashboard; penerapannya menyusul di versi berikutnya.",
        },
      ],
    },
    {
      bagian: "Keamanan & Akses",
      daftar: [
        {
          nama: "Durasi Sesi Login (Menit)",
          teks: "Lama pengguna tetap login tanpa aktivitas, antara 5 sampai 720 menit. Setelah lewat, pengguna harus login ulang. Berlaku untuk login berikutnya.",
        },
      ],
    },
    {
      bagian: "Menyimpan",
      daftar: [
        { nama: "Simpan Perubahan", teks: "Menyimpan pengaturan; identitas langsung tampil di seluruh dashboard." },
        { nama: "Batalkan Perubahan", teks: "Mengembalikan isian ke kondisi tersimpan terakhir." },
      ],
    },
  ],
  "/superadmin/log-aktifitas": [
    {
      bagian: "Kartu ringkasan",
      daftar: [
        { nama: "Total Aktivitas", teks: "Jumlah aktivitas tercatat pada periode terpilih." },
        { nama: "Aktivitas Gagal", teks: "Aktivitas yang gagal, mis. salah kata sandi. Badge Perlu Cek bila ada." },
        { nama: "Perubahan Konfigurasi", teks: "Perubahan data, halaman, menu, pengguna, dan pengaturan." },
        { nama: "Pengguna Login", teks: "Jumlah akun berbeda yang login." },
      ],
    },
    {
      bagian: "Filter",
      daftar: [
        { nama: "Periode", teks: "Hari Ini, 7 Hari Terakhir, 30 Hari Terakhir, atau Semua." },
        { nama: "Semua Peran", teks: "Menyaring aktivitas menurut peran pelaku: Superadmin, Editor, atau Pimpinan." },
        { nama: "Semua Status", teks: "Menyaring Berhasil atau Gagal." },
      ],
    },
    {
      bagian: "Tabel aktivitas",
      daftar: [
        { nama: "Kolom tabel", teks: "Waktu, Pengguna (nama & peran), Aktivitas (jenis dan objek yang diubah), Alamat IP, dan Status." },
        { nama: "Alamat IP", teks: "Alamat jaringan asal aktivitas; berguna untuk melacak login dari tempat yang tidak dikenal." },
        { nama: "Gagal", teks: "Tanda merah untuk aktivitas yang gagal. Banyak login gagal berturut-turut bisa berarti percobaan pembobolan akun." },
        FITUR_PAGINASI,
      ],
    },
    {
      bagian: "Ekspor",
      daftar: [
        {
          nama: "Ekspor Log (CSV)",
          teks: "Mengunduh log sesuai filter yang sedang dipakai, untuk laporan atau arsip audit.",
          awas: "Log tidak bisa diubah atau dihapus dari panel admin.",
        },
      ],
    },
  ],
};
