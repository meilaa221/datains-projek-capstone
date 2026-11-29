// Penjelasan fitur menu Beranda, Sumber Data, dan Dataset.

import { FITUR_PAGINASI, type KelompokFitur } from "./fitur-tipe";

export const FITUR_DATA: Record<string, KelompokFitur[]> = {
  "/superadmin/beranda": [
    {
      bagian: "Kartu ringkasan",
      daftar: [
        { nama: "Sumber Data Aktif", teks: "Jumlah sistem kampus yang tersambung dan sedang aktif disinkronkan." },
        { nama: "Grafik Tersimpan", teks: "Jumlah grafik dan kartu angka yang sudah dibuat di Pembuat Grafik." },
        {
          nama: "Menu Dashboard",
          teks: "Jumlah menu di sidebar situs publik (diatur di Halaman & Menu). Angka 0 berarti pengunjung belum bisa membuka halaman apa pun dari sidebar.",
        },
        {
          nama: "Pengguna Aktif / Dataset",
          teks: "Superadmin melihat jumlah akun yang boleh login (status Aktif) beserta rinciannya per peran. Editor melihat jumlah dataset yang siap dipakai di Pembuat Grafik.",
        },
      ],
    },
    {
      bagian: "Panduan Memulai",
      daftar: [
        {
          nama: "Daftar langkah awal",
          teks: "Lima langkah agar dashboard siap dipakai: Isi identitas kampus → Hubungkan sumber data → Tarik data pertama → Susun grafik & halaman → Buat akun pengguna. Langkah tercentang otomatis begitu selesai.",
        },
        { nama: "Klik sebuah langkah", teks: "Membuka menu tempat langkah itu dikerjakan, mis. langkah Isi identitas kampus membuka Pengaturan." },
        { nama: "Panduan lengkap", teks: "Membuka panel Bantuan pada topik langkah awal." },
        { nama: "Kotak hilang sendiri", teks: "Setelah semua langkah selesai, kotak Panduan Memulai tidak ditampilkan lagi." },
      ],
    },
    {
      bagian: "Status Koneksi Sumber Data",
      daftar: [
        {
          nama: "Live Status",
          teks: "Tabel kondisi terkini setiap sumber data: Identitas Sumber Data (nama & tipe), Latency (waktu respons), Status, dan jumlah Dataset. Kolom Alamat IP / Endpoint hanya tampil untuk Superadmin.",
        },
        { nama: "Latency", teks: "Lama sumber data menjawab, dalam milidetik. Makin kecil makin baik; di atas 200 ms tergolong lambat." },
        { nama: "Status", teks: "Terhubung = normal; Sinkronisasi = sedang menarik data; Gangguan = gagal tersambung; Nonaktif = sengaja dimatikan." },
        { nama: "Cek ulang", teks: "Menguji koneksi sumber itu saat itu juga dan memperbarui statusnya, tanpa menunggu jadwal sinkron." },
        { nama: "Kelola Sumber Data", teks: "Pintasan ke menu Sumber Data untuk memperbaiki koneksi yang bermasalah (khusus Superadmin)." },
      ],
    },
    {
      bagian: "Pintasan Cepat",
      daftar: [
        {
          nama: "Buat grafik baru",
          teks: "Langsung membuka editor grafik baru. Keterangannya menyebut berapa dataset yang bisa dipakai. Muncul untuk Superadmin dan Editor.",
        },
        { nama: "Tanya Asisten Datains", teks: "Membuka Asisten Datains untuk meminta grafik dengan bahasa sehari-hari." },
        { nama: "Susun halaman dashboard", teks: "Membuka Halaman & Menu; keterangannya menyebut jumlah halaman yang sudah ada." },
        {
          nama: "Lihat situs publik",
          teks: "Membuka dashboard pimpinan di tab baru untuk memeriksa hasil akhir. (Akun Pimpinan punya Beranda tersendiri berisi ringkasan angka dan daftar halaman dashboard.)",
        },
      ],
    },
    {
      bagian: "Aktivitas Terbaru",
      daftar: [
        {
          nama: "Daftar aktivitas",
          teks: "Enam aktivitas terakhir di panel admin: siapa, melakukan apa, pada objek apa, dan kapan. Titik hijau = berhasil, merah = gagal (mis. salah kata sandi). Khusus Superadmin.",
        },
        { nama: "Semua log", teks: "Membuka Log Aktivitas untuk melihat seluruh riwayat dengan filter dan ekspor CSV." },
      ],
    },
  ],
  "/superadmin/sumber-data": [
    {
      bagian: "Kartu ringkasan",
      daftar: [
        { nama: "Total Koneksi", teks: "Banyaknya sumber data yang terdaftar, aktif maupun nonaktif." },
        { nama: "Koneksi Aktif", teks: "Sumber data aktif yang tidak sedang gangguan." },
        { nama: "Koneksi Sehat", teks: "Persentase sumber aktif yang tersambung normal. Badge Sehat bila 100%, Perlu Cek bila ada yang gangguan." },
        { nama: "Rata-rata Latensi", teks: "Rata-rata waktu respons semua sumber aktif. Badge Optimal bila ≤ 200 ms, Lambat bila lebih." },
      ],
    },
    {
      bagian: "Tombol utama",
      daftar: [
        {
          nama: "Tambah Sumber Data Baru",
          teks: "Membuka formulir untuk menyambungkan sistem baru: Neo Feeder PDDikti, PostgreSQL, MySQL / MariaDB, SQL Server, Oracle, atau REST API.",
        },
        {
          nama: "Unggah CSV / Excel",
          teks: "Membuat atau memperbarui dataset dari file, untuk data yang tidak punya database/API (mis. rekap Excel prodi). Maksimal 10 MB dan 5.000 baris; baris pertama dipakai sebagai judul kolom.",
        },
      ],
    },
    {
      bagian: "Filter daftar",
      daftar: [
        { nama: "Semua Tipe DB", teks: "Menampilkan hanya sumber dengan tipe tertentu, mis. hanya MySQL." },
        { nama: "Semua Status", teks: "Menampilkan hanya sumber dengan status tertentu, mis. hanya yang Gangguan." },
        { nama: "Reset filter", teks: "Mengembalikan daftar ke semua sumber data." },
      ],
    },
    {
      bagian: "Daftar Koneksi Database",
      daftar: [
        {
          nama: "Kolom daftar",
          teks: "Nama Sistem, Tipe Database, Host/Endpoint, Status, dan Terakhir Sinkron. Di bawah nama tertulis jumlah dataset dan jadwal sinkron (mis. Harian atau Manual).",
        },
        { nama: "Status Gangguan", teks: "Arahkan kursor ke status untuk melihat pesan kesalahannya, mis. password salah atau server tidak bisa dihubungi." },
        {
          nama: "Sinkronkan sekarang (ikon panah melingkar)",
          teks: "Menarik data terbaru dari sumber itu saat ini juga ke semua datasetnya. Ikon berputar selama proses berjalan.",
        },
        { nama: "Uji koneksi (ikon petir)", teks: "Mengecek apakah Datains masih bisa tersambung ke sumber, tanpa menarik data." },
        {
          nama: "Atur dataset (ikon database)",
          teks: "Membuka daftar dataset milik sumber itu: tambah dataset dari query, ubah query, hapus atau lepas dataset, dan (untuk Neo Feeder) pasang Template Dashboard Statistik PDDikti.",
        },
        { nama: "Edit (ikon pensil)", teks: "Mengubah identitas, detail koneksi, dan preferensi sinkronisasi sumber." },
        {
          nama: "Hapus (ikon tempat sampah)",
          teks: "Menghapus koneksi dan jadwal sinkronnya.",
          awas: "Dataset yang sudah tersalin tetap ada di menu Dataset, tetapi tidak lagi diperbarui.",
        },
        FITUR_PAGINASI,
      ],
    },
    {
      bagian: "Formulir Tambah / Edit Sumber Data",
      daftar: [
        { nama: "Nama Sistem", teks: "Nama yang mudah dikenali, mis. SIAKAD, SIMPEG, atau e-Library." },
        {
          nama: "Tipe Database",
          teks: "Jenis sistem sumber. Isian di bawahnya menyesuaikan tipe, dan port terisi otomatis (Feeder 3003, PostgreSQL 5432, MySQL 3306, SQL Server 1433, Oracle 1521, REST API 443).",
        },
        { nama: "Host / Port", teks: "Alamat IP atau nama server dan nomor portnya. Untuk Neo Feeder: IP/host server Feeder. Untuk REST API: URL Dasar API." },
        { nama: "Nama Database", teks: "Nama database di server. Neo Feeder memakai Path Web Service (sudah terisi bawaan); Oracle memakai Service Name." },
        {
          nama: "Skema (opsional)",
          teks: "Untuk PostgreSQL/Oracle bila tabel tidak berada di skema bawaan (mis. public). Pada REST API isian ini menjadi Nama Header API Key, mis. X-API-Key.",
        },
        {
          nama: "Username & Password",
          teks: "Akun untuk membaca data. Pakai akun hanya-baca (read-only) agar data asli tidak mungkin berubah. Pada REST API: Username Basic Auth (opsional) dan Token / API Key.",
          awas: "Password disimpan terenkripsi dan tidak ditampilkan lagi; kosongkan saat Edit bila tidak diganti.",
        },
        { nama: "Gunakan SSL", teks: "Mengenkripsi koneksi ke database. Nyalakan bila server mewajibkan SSL atau koneksi lewat internet." },
        {
          nama: "Interval Sinkronisasi",
          teks: "Seberapa sering data ditarik otomatis: 5 Menit, 1 Jam, Harian, atau Mingguan. Harian cukup untuk kebanyakan data akademik.",
        },
        {
          nama: "Uji Koneksi",
          teks: "Mencoba tersambung dengan isian saat ini dan menampilkan hasilnya (berhasil + waktu respons, atau pesan kesalahan) sebelum disimpan.",
        },
        { nama: "Simpan Koneksi", teks: "Menyimpan sumber data. Setelah itu buat dataset lewat ikon Atur dataset." },
        { nama: "Deskripsi (opsional)", teks: "Keterangan singkat sumber data (di formulir Edit)." },
        { nama: "Sumber Aktif", teks: "Matikan untuk menghentikan sinkronisasi sementara. Datanya tetap tersimpan." },
        { nama: "Sinkronisasi Otomatis", teks: "Bila mati, data hanya ditarik saat tombol Sinkronkan sekarang diklik (tertulis Manual di daftar)." },
        { nama: "Notifikasi Gangguan", teks: "Mencatat peringatan di log server bila sinkronisasi gagal." },
        { nama: "Lihat panduan", teks: "Membuka panduan menyambungkan tipe sumber yang dipilih." },
      ],
    },
    {
      bagian: "Atur dataset dari sumber",
      daftar: [
        {
          nama: "Template Dashboard Statistik PDDikti",
          teks: "Khusus Neo Feeder. Pasang Template membuat sekaligus dataset mahasiswa, lulusan, dan dosen, lengkap dengan grafik dan halaman Statistik PDDikti. Proses bisa 1–2 menit.",
        },
        {
          nama: "Tambah Dataset dari Query",
          teks: "Membuat dataset baru dari sumber ini. Setiap dataset berisi hasil satu query dan diperbarui otomatis setiap sinkronisasi.",
        },
        {
          nama: "Pilih dari tabel (tanpa SQL)",
          teks: "Cara mudah membuat dataset dalam 5 langkah: 1) Pilih tabel, 2) Bentuk data, 3) Kelompokkan per / Kolom yang ditampilkan, 4) Yang dihitung, 5) Saring data.",
        },
        {
          nama: "Tulis SQL (untuk tim IT)",
          teks: "Menulis query SELECT sendiri. Hanya SELECT yang diizinkan, maksimal 5.000 baris; agregasikan dengan GROUP BY agar ringan.",
        },
        { nama: "Pilih tabel", teks: "Tabel di database sumber, mis. mahasiswa atau dosen. Klik Lihat isi tabel untuk melihat 10 baris contoh." },
        {
          nama: "Bentuk data",
          teks: "Ringkasan (dihitung per kelompok) untuk grafik & kartu angka, mis. jumlah mahasiswa per prodi. Daftar per baris untuk tabel rincian; data disalin apa adanya, maks. 5.000 baris.",
        },
        { nama: "Kelompokkan per", teks: "Centang kategori pengelompokan, mis. Prodi dan Angkatan. Kosongkan untuk mendapat satu angka total." },
        {
          nama: "Yang dihitung",
          teks: "Bawaannya Banyaknya data (hitung baris). Bisa ditambah: Total (jumlahkan) kolom, Rata-rata kolom, nilai terbesar/terkecil, atau Banyaknya nilai berbeda di kolom. Klik Tambah hitungan untuk lebih dari satu.",
        },
        {
          nama: "Saring data (opsional)",
          teks: "Ambil hanya data tertentu, mis. status sama dengan AKTIF, angkatan minimal 2020, nama mengandung kata tertentu, atau kolom kosong/tidak kosong. Klik Tambah saringan untuk syarat berikutnya.",
        },
        {
          nama: "Lihat SQL yang dibuat otomatis / Ubah sebagai SQL",
          teks: "Melihat query hasil pilihan Anda, atau mengubahnya menjadi SQL untuk disunting tim IT.",
        },
        {
          nama: "Pilihan Neo Feeder (Nama Act)",
          teks: "Pilih jenis data Feeder: Mahasiswa, Dosen, Program Studi, Mahasiswa Lulus / Keluar, Aktivitas Kuliah Mahasiswa (AKM), Penugasan Dosen, Profil Perguruan Tinggi, atau Lainnya (ketik nama act). Filter opsional, mis. id_periode_masuk='20241'.",
        },
        {
          nama: "Hitung jumlah per kolom",
          teks: "Bila dicentang, dataset berisi jumlah data per kombinasi kolom (mis. jumlah mahasiswa per prodi). Tanpa centang, data disalin per baris.",
        },
        { nama: "Pratinjau", teks: "Menjalankan query dan menampilkan maksimal 20 baris pertama hasilnya, sebelum disimpan." },
        { nama: "Simpan & Sinkronkan", teks: "Menyimpan dataset dan langsung menarik datanya. Dataset muncul di menu Dataset." },
        { nama: "Ubah query (ikon pensil di daftar dataset)", teks: "Mengubah cara pengambilan data dataset yang sudah ada." },
        {
          nama: "Hapus dataset & isinya",
          teks: "Menghapus dataset beserta datanya.",
          awas: "Grafik dan tabel halaman yang memakainya perlu diganti datasetnya.",
        },
        {
          nama: "Lepas saja (data tetap di menu Dataset)",
          teks: "Memutus dataset dari sumber: datanya tetap ada dan bisa diedit manual, tetapi tidak diperbarui otomatis lagi.",
        },
      ],
    },
    {
      bagian: "Unggah CSV / Excel",
      daftar: [
        {
          nama: "Pilih file",
          teks: "File .csv, .xlsx, atau .xls, maksimal 10 MB dan 5.000 baris. Baris pertama = judul kolom.",
          awas: "Lebih dari 5.000 baris? Ringkas dulu datanya (mis. dengan PivotTable) sebelum diunggah.",
        },
        { nama: "Lembar Kerja (Sheet)", teks: "Bila file Excel punya beberapa lembar, pilih lembar yang diunggah. Pratinjau isinya tampil di bawah." },
        { nama: "Simpan ke: Dataset baru", teks: "Membuat dataset baru dari file ini; isi Nama dataset." },
        {
          nama: "Simpan ke: Tambah data ke dataset yang ada",
          teks: "Data lama tetap, data file ditambahkan. Pilih Kolom periode (mis. tahun) agar data periode yang sama diganti, bukan dobel.",
          awas: "Tanpa kolom periode, mengunggah file yang sama dua kali membuat datanya dobel. Judul kolom file harus sama dengan dataset tujuan.",
        },
        {
          nama: "Simpan ke: Ganti isi dataset yang ada",
          teks: "Seluruh isi lama dihapus, diganti isi file.",
          awas: "Grafik yang memakai dataset ini ikut berubah, jadi judul kolom di file harus sama dengan sebelumnya.",
        },
        { nama: "Simpan Dataset", teks: "Menyimpan hasil unggahan." },
      ],
    },
  ],
  "/superadmin/data": [
    {
      bagian: "Pencarian & saringan",
      daftar: [
        { nama: "Cari dataset...", teks: "Mencari dataset berdasarkan nama." },
        { nama: "Saringan asal data", teks: "Semua, Sinkron (dari Sumber Data), Unggahan (dari file Excel/CSV), atau Manual (diisi langsung)." },
      ],
    },
    {
      bagian: "Tombol utama",
      daftar: [
        {
          nama: "Unggah CSV / Excel",
          teks: "Membuat dataset dari file, atau menambah/mengganti isi dataset yang ada. Penjelasan lengkapnya sama dengan di menu Sumber Data › Unggah CSV / Excel.",
        },
        {
          nama: "Buat Dataset Baru",
          teks: "Membuat dataset kosong. Isi nama dataset lalu klik Buat & Isi Data; setelah itu atur kolom dan isi barisnya secara manual atau tempel dari Excel.",
        },
      ],
    },
    {
      bagian: "Kartu dataset",
      daftar: [
        { nama: "Asal data", teks: "Tertulis Dari <nama sumber> untuk dataset sinkron, File <nama file> untuk unggahan, atau manual." },
        {
          nama: "Sinkron gagal",
          teks: "Tanda bahwa sinkronisasi terakhir dataset ini gagal; datanya masih versi sebelumnya. Periksa sumbernya di menu Sumber Data.",
        },
        {
          nama: "Edit Data / Lihat Data",
          teks: "Membuka isi dataset. Lihat Data muncul bila dataset terkunci (hasil sinkron) atau Anda masuk sebagai Pimpinan.",
        },
        { nama: "Unduh", teks: "Mengunduh dataset sebagai CSV yang langsung rapi dibuka di Excel." },
      ],
    },
  ],
  "/superadmin/data/*": [
    {
      bagian: "Info dataset",
      daftar: [
        { nama: "Nama dataset & Deskripsi", teks: "Nama yang tampil di Pembuat Grafik dan keterangan singkatnya. Tetap bisa diubah walau dataset terkunci." },
        {
          nama: "Pemberitahuan sinkron otomatis",
          teks: "Dataset dari Sumber Data disinkronkan otomatis, jadi isi barisnya tidak bisa diedit di sini (selalu mengikuti sumber). Ubah datanya di sistem asal.",
        },
        { nama: "Mode Pimpinan", teks: "Akun Pimpinan hanya bisa melihat dan mengunduh dataset." },
      ],
    },
    {
      bagian: "Kolom",
      daftar: [
        { nama: "Teks / Kategori", teks: "Untuk label pengelompokan: tahun, fakultas, prodi, nama." },
        { nama: "Angka", teks: "Untuk nilai yang dijumlah atau dirata-rata di grafik." },
        { nama: "Kode kolom", teks: "Kode di bawah nama kolom dipakai grafik dan tidak bisa diubah, sehingga mengganti nama kolom tidak merusak grafik." },
        { nama: "Geser ke kiri / kanan", teks: "Mengubah urutan kolom." },
        { nama: "Tambah kolom", teks: "Isi Nama kolom baru, pilih tipenya, lalu klik Tambah kolom." },
        { nama: "Hapus kolom", teks: "Menghapus kolom beserta isinya.", awas: "Grafik yang memakai kolom itu akan bermasalah." },
      ],
    },
    {
      bagian: "Baris Data",
      daftar: [
        { nama: "Sel tabel", teks: "Klik sel untuk mengubah isinya langsung seperti di Excel." },
        { nama: "Cari baris...", teks: "Menyaring baris yang mengandung kata tertentu." },
        { nama: "Tambah baris", teks: "Menambah satu baris kosong di bawah." },
        { nama: "Hapus baris", teks: "Ikon hapus di ujung baris." },
      ],
    },
    {
      bagian: "Tempel, salin, unduh",
      daftar: [
        {
          nama: "Tempel dari Excel / Google Sheets",
          teks: "Salin sel di Excel (termasuk baris judul kolom), lalu tempel di kotak. Pilih Tambahkan ke baris yang ada atau Ganti semua baris. Kolom yang namanya tidak dikenal dilewati.",
        },
        { nama: "Salin ke Excel", teks: "Menyalin seluruh isi tabel; tempel (Ctrl+V) di Excel atau Google Sheets." },
        { nama: "Unduh CSV", teks: "Mengunduh isi dataset sebagai file CSV." },
      ],
    },
    {
      bagian: "Simpan & lanjut",
      daftar: [
        { nama: "Simpan", teks: "Menyimpan perubahan. Grafik dan tabel yang memakai dataset ini langsung ikut diperbarui." },
        { nama: "Batal", teks: "Membuang perubahan yang belum disimpan." },
        { nama: "Buat Grafik dari Dataset Ini", teks: "Membuka Pembuat Grafik dengan dataset ini sudah terpilih." },
        { nama: "Hapus dataset", teks: "Menghapus dataset beserta isinya.", awas: "Tidak bisa dibatalkan; grafik yang memakainya ikut kosong." },
      ],
    },
  ],
};
