// Penjelasan fitur menu Halaman & Menu.

import type { KelompokFitur } from "./fitur-tipe";

export const FITUR_SITUS: Record<string, KelompokFitur[]> = {
  "/superadmin/halaman": [
    {
      bagian: "Tombol atas",
      daftar: [
        { nama: "Buat Halaman", teks: "Membuka jendela untuk membuat halaman baru sekaligus memilih letaknya di sidebar." },
        {
          nama: "Tambah Grup",
          teks: "Ketik nama grup (mis. Kemahasiswaan) lalu klik + Tambah Grup. Grup adalah menu utama untuk mengelompokkan beberapa halaman.",
        },
        { nama: "Lihat situs ↗", teks: "Membuka situs publik di tab baru untuk melihat hasil sidebar yang sebenarnya." },
      ],
    },
    {
      bagian: "Menu utama",
      daftar: [
        { nama: "Ikon", teks: "Klik kotak hijau untuk memilih gambar ikon yang tampil di sidebar. Hanya menu utama yang berikon." },
        { nama: "Nama di sidebar", teks: "Klik namanya lalu ketik nama baru; tersimpan saat menekan Enter atau klik di luar kotak." },
        {
          nama: "Edit isi / Grup",
          teks: "Edit isi membuka halaman untuk disusun bloknya. Bila tertulis Grup, menu ini tidak punya halaman sendiri dan membuka halaman pertama di dalamnya.",
        },
        { nama: "Pindah ke (menu utama)", teks: "Memasukkan menu utama ke dalam grup lain. Hanya bisa bila menu itu tidak berisi halaman lain." },
        { nama: "↑ ↓ (menu utama)", teks: "Mengubah urutan menu utama di sidebar." },
        {
          nama: "✕ Lepas dari sidebar",
          teks: "Melepas menu ini (beserta isinya) dari sidebar setelah konfirmasi.",
          awas: "Halamannya tidak ikut terhapus; semuanya pindah ke daftar Belum ada di sidebar.",
        },
        { nama: "Buat halaman baru di grup", teks: "Tombol di bawah setiap menu utama untuk langsung membuat halaman baru di dalamnya." },
      ],
    },
    {
      bagian: "Halaman di dalam grup",
      daftar: [
        { nama: "Nama", teks: "Nama yang tampil di sidebar; klik untuk menggantinya." },
        { nama: "Edit isi & Lihat", teks: "Edit isi membuka penyusun blok halaman; Lihat ↗ membuka halaman di situs publik." },
        { nama: "Pindah ke", teks: "Memindah halaman ke grup lain, atau menjadikannya menu utama. Halaman ditaruh di urutan terakhir tempat barunya." },
        { nama: "↑ ↓", teks: "Mengubah urutan halaman di dalam grup." },
        { nama: "✕ Lepas", teks: "Melepas halaman dari sidebar; halamannya tetap ada dan pindah ke daftar Belum ada di sidebar." },
        {
          nama: "⋯ Ubah judul & alamat / Hapus halaman",
          teks: "Tombol ⋯ di setiap halaman. Ubah judul & alamat untuk membetulkan alamat yang salah ketik, mis. /iku-12 menjadi /indikator-kinerja-utama/iku-12; menu sidebar ikut pindah ke alamat baru. Hapus halaman menghapus halaman beserta isinya secara permanen.",
          awas: "Hapus halaman tidak bisa dibatalkan. Bila hanya ingin halaman tidak tampil di sidebar, pakai ✕ Lepas.",
        },
        {
          nama: "Halaman sudah tidak ada",
          teks: "Tanda merah bila menu menunjuk alamat halaman yang sudah dihapus. Lepas menu itu, atau buat lagi halamannya.",
        },
      ],
    },
    {
      bagian: "Belum ada di sidebar",
      daftar: [
        { nama: "Daftar halaman", teks: "Halaman yang sudah dibuat tetapi belum bisa dibuka dari sidebar, diurutkan sesuai alamatnya." },
        {
          nama: "Saran letak",
          teks: "Letak disarankan otomatis dari alamat halaman, mis. /indikator-kinerja-utama/iku-1 → di dalam Indikator Kinerja Utama. Bisa diubah.",
        },
        { nama: "Pasang", teks: "Memasang satu halaman di letak yang dipilih." },
        { nama: "Pasang semua sesuai saran", teks: "Memasang semua halaman sekaligus sesuai saran, berurutan." },
        {
          nama: "Halaman detail",
          teks: "Halaman yang alamatnya berada di bawah halaman lain, mis. /indikator-kinerja-utama/iku-1 di bawah /indikator-kinerja-utama. Halaman ini dibuka dari tombol Detail di halaman induknya, jadi dikumpulkan terpisah (terlipat) dan tidak ikut Pasang semua.",
          awas: "Jangan memasang semua halaman detail ke sidebar: sidebar akan sangat panjang dan menu lain tertutup.",
        },
      ],
    },
    {
      bagian: "Jendela Buat Halaman",
      daftar: [
        { nama: "Judul halaman", teks: "Judul halaman sekaligus namanya di sidebar." },
        { nama: "Letak di sidebar", teks: "Menu utama, di dalam salah satu grup, atau jangan dipasang dulu." },
        { nama: "Ikon (menu utama)", teks: "Muncul bila letaknya menu utama; pilih gambar ikonnya." },
        { nama: "Alamat halaman", teks: "Dibuat otomatis dari judul dan grupnya, mis. /mahasiswa/beasiswa. Bisa diubah sebelum dibuat." },
        { nama: "Buat & Isi Halaman", teks: "Membuat halaman, memasangnya di sidebar, lalu langsung membuka penyusun bloknya." },
      ],
    },
  ],
  "/superadmin/halaman/*": [
    {
      bagian: "Bagian atas",
      daftar: [
        { nama: "Semua halaman", teks: "Kembali ke daftar halaman." },
        { nama: "Judul & alamat halaman", teks: "Ubah lalu klik Simpan di sebelahnya untuk menyimpan info halaman." },
        { nama: "Buka halaman ↗", teks: "Membuka halaman di situs publik." },
        {
          nama: "Hapus halaman",
          teks: "Menghapus halaman beserta semua bloknya.",
          awas: "Menu yang mengarah ke alamat ini akan menampilkan halaman tidak ditemukan.",
        },
        { nama: "Susun Halaman / Pratinjau", teks: "Tab Susun Halaman untuk menata blok; tab Pratinjau menampilkan halaman persis seperti di situs." },
        {
          nama: "Semua perubahan tersimpan otomatis",
          teks: "Tidak ada tombol simpan untuk susunan halaman: setiap perubahan langsung tersimpan dan tampil di situs.",
        },
      ],
    },
    {
      bagian: "Panel kiri",
      daftar: [
        { nama: "Tab Blok", teks: "Galeri jenis blok. Seret ke kanvas, atau klik untuk menambahkannya di akhir halaman." },
        { nama: "Tab Dari Folder", teks: "Grafik tersimpan per folder Pembuat Grafik, lengkap dengan pencarian. Seret ke kanvas atau klik untuk menambahkan." },
        { nama: "Tab Tampilan", teks: "Mengatur tampilan blok terpilih: Lebar blok, Ukuran, Gaya kotak, Warna kotak, dan desain khusus blok." },
      ],
    },
    {
      bagian: "Jenis blok",
      daftar: [
        { nama: "Judul Halaman", teks: "Kotak judul besar di atas halaman: teks kecil di atas judul, judul, dan deskripsi." },
        {
          nama: "Grafik / Kartu Angka",
          teks: "Menempelkan grafik atau kartu angka dari Pembuat Grafik. Judul dan deskripsi boleh dikosongkan agar memakai milik grafik.",
        },
        { nama: "Tabel", teks: "Tabel isi manual atau dari dataset, dengan format kolom, baris total, dan impor Excel (lihat bagian Blok Tabel)." },
        {
          nama: "Kartu Teks",
          teks: "Kartu berisi teks tetap, mis. status akreditasi: label, teks utama, ikon, badge, keterangan, dan ikon tren. Gaya Putih, Hijau gelap, atau Biru muda; 2–4 kartu per baris.",
        },
        { nama: "Catatan", teks: "Kotak informasi berjenis Informasi, Sukses, atau Peringatan." },
        { nama: "Daftar Status", teks: "Daftar poin dengan status Baik, Peringatan, atau Bahaya." },
        { nama: "Judul Bagian", teks: "Pemisah antar bagian halaman, gaya Pita hijau atau Teks besar." },
        { nama: "Sorotan", teks: "Kartu gambar/teks yang menonjol." },
        { nama: "Predikat", teks: "Cincin predikat, mis. nilai SAKIP." },
        { nama: "Gambar", teks: "Gambar dengan judul." },
        { nama: "Navigasi", teks: "Tombol Kembali / Berikutnya ke halaman lain." },
        {
          nama: "Daftar Progres (lama) & Peta Sebaran (lama)",
          teks: "Blok versi lama yang angkanya diisi manual. Untuk yang baru, buat Daftar Progres atau Peta Sebaran di Pembuat Grafik lalu pasang lewat blok Grafik.",
        },
      ],
    },
    {
      bagian: "Kanvas & tombol blok",
      daftar: [
        { nama: "Seret & lepas", teks: "Seret blok untuk mengubah urutan; lepas di area kosong paling bawah untuk menaruh di akhir." },
        { nama: "Naikkan / Turunkan", teks: "Memindah blok satu posisi ke atas atau ke bawah." },
        { nama: "Edit isi", teks: "Membuka jendela Edit Blok untuk mengisi konten blok." },
        { nama: "Duplikat", teks: "Membuat salinan blok tepat di bawahnya." },
        { nama: "Hapus blok", teks: "Menghapus blok.", awas: "Isi blok hilang dan tidak bisa dibatalkan." },
      ],
    },
    {
      bagian: "Tampilan blok",
      daftar: [
        { nama: "Lebar blok", teks: "Penuh, 3/4, 2/3, 1/2, 1/3, atau 1/4. Blok yang tidak penuh berjajar ke samping di layar lebar (di HP tetap bertumpuk)." },
        { nama: "Ukuran", teks: "Kecil, Sedang, Besar, Sangat besar: tinggi grafik, besar donut, atau besar angka & ikon Kartu Angka." },
        { nama: "Gaya kotak", teks: "Standar, Garis berwarna, Aksen atas, Latar lembut, Bayangan, atau Tanpa kotak." },
        { nama: "Warna kotak", teks: "Warna untuk gaya Garis, Aksen, atau Latar lembut." },
      ],
    },
    {
      bagian: "Blok Tabel",
      daftar: [
        { nama: "Sumber data", teks: "Isi manual (ketik sendiri) atau Dari dataset (baris mengikuti dataset dan ikut diperbarui)." },
        { nama: "Format kolom", teks: "Teks, Teks tebal, Angka, Badge berwarna, Bar progres (%), atau Kode/monospace; perataan Rata kiri/tengah/kanan." },
        {
          nama: "Teks + isi kolom (tulis sendiri)",
          teks: "Gabungkan teks dengan isi kolom, mis. AEE Realisasi = {aee_realisasi}%. Klik nama kolom untuk menyisipkannya; boleh rumus {# …}.",
        },
        { nama: "Baris total", teks: "Tidak ada, Otomatis (jumlahkan kolom angka), atau Isi manual / tulis sendiri per kolom." },
        { nama: "Kolom nomor otomatis & Kotak pencarian", teks: "Menambah nomor urut di kiri dan kotak cari di atas tabel." },
        { nama: "Desain tabel", teks: "Standar atau Garis hijau (gaya IKU)." },
        {
          nama: "Judul, keterangan, dan tombol per baris",
          teks: "Judul tabel, keterangan di bawah tabel, serta tombol di tiap baris (label dan alamatnya) bila perlu.",
        },
        {
          nama: "Unduh ke Excel & Isi dari Excel/CSV",
          teks: "Unduh tabel sebagai template, perbarui angkanya di Excel, lalu unggah kembali, kemudian klik Simpan Blok.",
          awas: "Seluruh isi baris diganti dengan isi file; judul kolom harus tetap sama.",
        },
        { nama: "Tambah Kolom / Tambah Baris", teks: "Menambah kolom atau baris pada tabel isi manual." },
      ],
    },
  ],
};
