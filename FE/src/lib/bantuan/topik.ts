// Topik tanya-jawab Bantuan panel admin (tampil di panel Bantuan pada bilah atas). Panduan per menu ada di panduan.ts.

export const KATEGORI_BANTUAN = ["Memulai", "Sumber Data", "Data & Grafik", "Halaman & Menu", "Pengguna & Keamanan", "Pemecahan Masalah"] as const;
export type KategoriBantuan = (typeof KATEGORI_BANTUAN)[number];

export type Peran = "SUPERADMIN" | "EDITOR" | "PIMPINAN";

export interface TopikBantuan {
  id: string;
  kategori: KategoriBantuan;
  judul: string;
  /** Satu kalimat jawaban singkat, tampil sebelum topik dibuka. */
  ringkas: string;
  /** Paragraf penjelasan. */
  isi?: string[];
  /** Langkah bernomor. */
  langkah?: string[];
  tips?: string;
  tautan?: { label: string; href: string };
  /** Peran yang bisa melakukan hal ini; kosong = semua peran. */
  peran?: Peran[];
}

const SUPERADMIN: Peran[] = ["SUPERADMIN"];
const PENGELOLA: Peran[] = ["SUPERADMIN", "EDITOR"];

export const TOPIK_BANTUAN: TopikBantuan[] = [
  // ---------------- Memulai ----------------
  {
    id: "alur-datains",
    kategori: "Memulai",
    judul: "Bagaimana alur kerja Datains?",
    ringkas: "Sumber data → dataset → grafik → halaman dashboard → menu.",
    langkah: [
      "Sumber Data: hubungkan Neo Feeder, database SIAKAD/SIMPEG, REST API, atau unggah file Excel.",
      "Dataset: hasilnya tersimpan sebagai dataset (tabel berisi kolom kategori dan kolom angka).",
      "Pembuat Grafik: ubah dataset menjadi grafik batang, garis, donut, angka KPI, atau tabel.",
      "Halaman & Menu: susun grafik, tabel, dan kartu angka menjadi halaman.",
      "Halaman & Menu: tampilkan halaman tersebut di menu sidebar dashboard pimpinan.",
    ],
    isi: ["Data dari sistem kampus disalin berkala ke Datains, jadi dashboard tetap cepat dan tetap tampil walau sistem sumber sedang tidak bisa diakses."],
  },
  {
    id: "tutorial-halaman-pertama",
    kategori: "Memulai",
    judul: "Tutorial: dari koneksi database sampai tampil di dashboard",
    ringkas: "Empat tahap berurutan sesuai menu di sidebar: Sumber Data → Dataset → Pembuat Grafik → Halaman & Menu.",
    langkah: [
      "Sumber Data (Superadmin): klik Tambah Sumber Data Baru, isi host, port, database, dan akun hanya-baca, lalu Uji Koneksi dan Simpan Koneksi.",
      "Masih di Sumber Data: klik ikon database (Atur dataset) → Tambah Dataset dari Query → pilih tabel, centang pengelompokan & saringan (tanpa SQL) → Pratinjau → Simpan & Sinkronkan. Data tanpa database bisa diunggah dari menu Dataset → Unggah CSV / Excel.",
      "Dataset: periksa dataset baru, rapikan nama kolom bila perlu, lalu klik Buat Grafik dari Dataset Ini.",
      'Pembuat Grafik: pilih template (Kartu Angka, Batang, Garis, Donut, Daftar Progres, Tabel, Peta Sebaran), kolom kategori dan cara menghitung (atau tulis Rumus sendiri, mis. COUNT(status = "Aktif") / COUNT() * 100), beri judul, atur tampilan (ikon Bootstrap, warna, badge, keterangan), lalu Simpan Grafik.',
      "Halaman & Menu: klik Buat Halaman, isi judul, pilih letaknya di sidebar (menu utama atau di dalam grup), lalu Buat & Isi Halaman. Tempel blok Grafik / Kartu Angka (pilih grafik tadi), tambahkan teks seperti Judul Halaman atau Catatan, lalu atur lebar dan warna kotak di tab Tampilan. Klik Lihat Situs Publik di bawah sidebar untuk melihat hasilnya.",
    ],
    tips: "Data dari sumber diperbarui otomatis sesuai interval. Untuk memperbarui saat itu juga, klik ikon panah melingkar (Sinkronkan sekarang) di menu Sumber Data.",
    tautan: { label: "Mulai dari Sumber Data", href: "/superadmin/sumber-data" },
    peran: PENGELOLA,
  },
  {
    id: "langkah-awal",
    kategori: "Memulai",
    judul: "Langkah awal setelah Datains dipasang",
    ringkas: "Ikuti kartu Panduan Memulai di Beranda sampai kelima langkahnya selesai.",
    langkah: [
      "Pengaturan: isi nama universitas, nama singkat, logo, dan tahun akademik.",
      "Sumber Data: hubungkan Neo Feeder PDDikti kampus.",
      "Pada sumber Feeder, klik ikon Atur Dataset lalu Pasang Template untuk membuat halaman Statistik PDDikti.",
      "Lengkapi data lain dari database kampus atau unggahan Excel, lalu susun grafik & halaman.",
      "Pengguna: buat akun Editor untuk staf dan akun Pimpinan untuk Rektor/Wakil Rektor.",
    ],
    tautan: { label: "Buka Beranda", href: "/superadmin/beranda" },
    peran: SUPERADMIN,
  },
  {
    id: "peran",
    kategori: "Memulai",
    judul: "Apa beda peran Superadmin, Editor, dan Pimpinan?",
    ringkas: "Superadmin mengatur sistem, Editor menyusun dashboard, Pimpinan hanya melihat.",
    isi: [
      "Superadmin: semua menu, termasuk Sumber Data (kredensial database), Pengguna, Pengaturan, dan Log Aktivitas.",
      "Editor: memakai Dataset (termasuk unggah Excel), Pembuat Grafik, Asisten Datains, dan Halaman & Menu.",
      "Pimpinan: melihat isi panel dan mengunduh data, tanpa bisa mengubah apa pun.",
    ],
  },

  // ---------------- Sumber Data ----------------
  {
    id: "hubungkan-feeder",
    kategori: "Sumber Data",
    judul: "Menghubungkan Neo Feeder PDDikti",
    ringkas: "Pilih tipe Neo Feeder PDDikti, isi alamat server Feeder, port 3003, dan akun login Feeder.",
    langkah: [
      "Buka Sumber Data, klik Tambah Sumber Data Baru.",
      "Tipe Database: Neo Feeder PDDikti.",
      "Host: alamat IP/host server Neo Feeder kampus. Port: 3003 (bawaan).",
      "Path Web Service: biarkan kosong (otomatis /ws/live2.php) kecuali Feeder kampus memakai alamat lain.",
      "Isi username dan password login Neo Feeder, klik Uji Koneksi, lalu Simpan Koneksi.",
    ],
    tips: "Datains hanya memakai operasi baca (Get...) dan tidak pernah mengirim data ke PDDikti.",
    tautan: { label: "Buka Sumber Data", href: "/superadmin/sumber-data" },
    peran: SUPERADMIN,
  },
  {
    id: "template-pddikti",
    kategori: "Sumber Data",
    judul: "Membuat dashboard Statistik PDDikti dengan sekali klik",
    ringkas: "Pada sumber Neo Feeder, klik Atur Dataset → Pasang Template.",
    isi: [
      "Template membuat dataset mahasiswa, lulusan, dan dosen dari Feeder, beserta 7 grafik dan halaman /statistik-pddikti yang langsung terisi.",
      "Bagian yang datanya tidak tersedia di Feeder kampus akan dilewati dan dilaporkan, tanpa menggagalkan bagian lain.",
      "Setelah terpasang, tambahkan halaman tersebut ke sidebar lewat Halaman & Menu.",
    ],
    peran: SUPERADMIN,
  },
  {
    id: "hubungkan-database",
    kategori: "Sumber Data",
    judul: "Menghubungkan database SIAKAD/SIMPEG (MySQL, PostgreSQL, SQL Server, Oracle)",
    ringkas: "Minta tim TI membuat akun database khusus yang hanya bisa membaca, lalu daftarkan di Sumber Data.",
    langkah: [
      "Minta tim TI kampus membuat akun database hanya-baca (mis. GRANT SELECT) dan membuka firewall untuk server Datains.",
      "Di Sumber Data, klik Tambah Sumber Data Baru dan pilih tipe databasenya.",
      "Isi host, port, nama database (untuk Oracle: Service Name), username, dan password.",
      "Klik Uji Koneksi. Bila berhasil, Simpan Koneksi.",
    ],
    tips: "Password disimpan terenkripsi dan tidak pernah ditampilkan kembali.",
    peran: SUPERADMIN,
  },
  {
    id: "dataset-query",
    kategori: "Sumber Data",
    judul: "Mengambil data dari database tanpa menulis SQL",
    ringkas: "Atur Dataset → Tambah Dataset dari Query → pilih tabel, centang pengelompokan, pilih yang dihitung & saringan, lalu Simpan & Sinkronkan.",
    langkah: [
      "Pada baris sumber data, klik ikon database (Atur dataset), lalu Tambah Dataset dari Query. Tab Pilih dari tabel (tanpa SQL) aktif secara bawaan.",
      "Pilih tabel. Contoh isinya (10 baris pertama) langsung tampil, jadi Anda bisa melihat isi database sebelum memilih.",
      "Pilih bentuk data: Ringkasan (untuk grafik) atau Daftar per baris (untuk tabel rincian).",
      "Centang kolom pengelompokan, mis. Prodi dan Angkatan. Kolom berisi kode otomatis ditampilkan sebagai nama dari tabel rujukannya.",
      "Pilih yang dihitung (bawaan: banyaknya data) dan tambahkan saringan bila perlu, mis. Status sama dengan AKTIF — nilainya bisa dipilih dari daftar.",
      "Nama dataset terisi otomatis. Klik Pratinjau, lalu Simpan & Sinkronkan.",
    ],
    isi: [
      "Kolom angka menjadi nilai (dijumlah di grafik); teks, tahun, angkatan, dan kode menjadi kategori. Maksimal 5.000 baris per dataset.",
      "Tim IT tetap bisa memakai tab Tulis SQL untuk query yang lebih rumit. Setelah Pratinjau, klik Lihat SQL yang dibuat otomatis untuk melihat query-nya.",
    ],
    peran: SUPERADMIN,
  },
  {
    id: "hubungkan-api",
    kategori: "Sumber Data",
    judul: "Mengambil data dari REST API",
    ringkas: "Isi URL dasar API dan token, lalu tiap dataset menentukan path endpoint dan lokasi data di JSON.",
    langkah: [
      "Tambah sumber dengan tipe REST API. Isi URL Dasar API, mis. https://api.kampus.ac.id/v1.",
      "Isi Token/API Key. Bila API memakai header khusus (mis. X-API-Key), tulis nama headernya.",
      "Di Atur Dataset, isi Path Endpoint (mis. /mahasiswa) dan Lokasi Data (mis. data.items) bila daftar data tidak berada di akar JSON.",
      "Bila API memakai halaman (page=1,2,...), isi Parameter Halaman agar semua halaman diambil.",
      "Klik Lihat Kolom, centang kolom yang ingin dihitung jumlahnya, lalu Simpan & Sinkronkan.",
    ],
    peran: SUPERADMIN,
  },
  {
    id: "jadwal-sinkron",
    kategori: "Sumber Data",
    judul: "Mengatur jadwal pembaruan data",
    ringkas: "Pilih interval 5 menit, 1 jam, harian, atau mingguan; data juga bisa diperbarui kapan saja dengan tombol Sinkronkan Sekarang.",
    isi: [
      "Interval diatur saat menambah sumber atau lewat tombol Edit pada sumber data.",
      "Tombol panah melingkar di baris sumber menjalankan sinkronisasi saat itu juga.",
      "Bila sumber sedang tidak bisa diakses, dataset tetap memakai data terakhir yang berhasil diambil.",
    ],
    peran: SUPERADMIN,
  },
  {
    id: "aman-read-only",
    kategori: "Sumber Data",
    judul: "Apakah Datains bisa mengubah data di sistem kampus?",
    ringkas: "Tidak. Datains hanya membaca data.",
    isi: [
      "Query dibatasi SELECT dan dijalankan dalam transaksi hanya-baca (untuk SQL Server: transaksi yang selalu dibatalkan). Web service hanya dipanggil dengan operasi baca.",
      "Tetap gunakan akun database yang hanya punya hak baca sebagai pengaman tambahan.",
    ],
  },

  // ---------------- Data & Grafik ----------------
  {
    id: "unggah-excel",
    kategori: "Data & Grafik",
    judul: "Mengunggah data dari Excel atau CSV",
    ringkas: "Menu Data → Unggah CSV / Excel, pilih file, periksa pratinjau, lalu simpan sebagai dataset baru atau ganti dataset yang ada.",
    langkah: [
      "Pastikan baris pertama file berisi judul kolom, dan data sudah diringkas (maksimal 5.000 baris).",
      "Buka Data, klik Unggah CSV / Excel, lalu pilih file .xlsx atau .csv.",
      "Bila file punya beberapa sheet, pilih sheet yang benar.",
      "Pilih Dataset baru (beri nama), Tambah data ke dataset yang ada untuk menambah data periode baru tanpa menghapus yang lama, atau Ganti isi dataset yang ada, lalu Simpan Dataset.",
    ],
    tips: "Data tahunan (mis. tracer study) sebaiknya diunggah dengan Tambah data ke dataset yang ada dan Kolom periode diisi (mis. tahun): data lama tetap tersimpan dan unggahan ulang tidak dobel. Judul kolom file harus sama dengan dataset.",
    tautan: { label: "Buka Data", href: "/superadmin/data" },
    peran: PENGELOLA,
  },
  {
    id: "edit-dataset",
    kategori: "Data & Grafik",
    judul: "Mengedit isi dataset manual",
    ringkas: "Buka Data → Edit Data, ubah sel langsung atau Tempel dari Excel, lalu klik Simpan.",
    isi: [
      "Kolom Teks/Kategori dipakai sebagai label (tahun, prodi, fakultas). Kolom Angka dipakai sebagai nilai di grafik.",
      "Tempel dari Excel: blok tabel di Excel termasuk judul kolom, salin, lalu tempel di jendela yang muncul.",
      "Kolom yang masih dipakai grafik tidak bisa dihapus atau diganti tipenya.",
    ],
    peran: PENGELOLA,
  },
  {
    id: "dataset-terkunci",
    kategori: "Data & Grafik",
    judul: "Mengapa sebagian dataset tidak bisa diedit?",
    ringkas: "Dataset berlabel Sinkron otomatis isinya selalu mengikuti sistem sumber, jadi diubah lewat query di Sumber Data.",
    isi: [
      "Bila diedit langsung, perubahan akan tertimpa pada sinkronisasi berikutnya. Karena itu barisnya dikunci.",
      "Nama dataset serta nama & tipe kolomnya tetap bisa diubah, dan perubahan itu dipertahankan saat sinkron.",
    ],
  },
  {
    id: "buat-grafik",
    kategori: "Data & Grafik",
    judul: "Membuat grafik",
    ringkas: "Pembuat Grafik → pilih dataset, jenis grafik, kolom kategori, dan kolom nilai.",
    langkah: [
      "Pilih dataset sumber grafik.",
      "Pilih jenis: Batang (bandingkan kategori), Garis (tren waktu), Donut (komposisi), Angka KPI (satu angka utama), atau Tabel.",
      "Pilih kolom kategori (sumbu) dan kolom nilai, lalu cara penghitungan: jumlah, rata-rata, banyak baris, terkecil, atau terbesar.",
      "Opsional: urutkan, batasi jumlah kategori, atau saring nilai tertentu (mis. hanya status Aktif).",
      "Simpan, lalu pasang grafik di halaman lewat blok Grafik.",
    ],
    tautan: { label: "Buka Pembuat Grafik", href: "/superadmin/grafik" },
    peran: PENGELOLA,
  },
  {
    id: "unduh-laporan",
    kategori: "Data & Grafik",
    judul: "Mengunduh data untuk laporan atau akreditasi",
    ringkas: "Gunakan tombol Unduh di menu Dataset atau di setiap tabel dashboard; file langsung terbuka rapi di Excel.",
    isi: ["Semua peran, termasuk Pimpinan, bisa mengunduh dataset. Pengunjung dashboard juga bisa mengunduh tabel yang tampil di halaman."],
  },

  // ---------------- Halaman & Menu ----------------
  {
    id: "susun-halaman",
    kategori: "Halaman & Menu",
    judul: "Menyusun halaman dashboard",
    ringkas: "Halaman & Menu → pilih halaman → tambah blok dari galeri, atur isi dan lebarnya.",
    isi: [
      "Semua angka berasal dari Pembuat Grafik: tempel dengan blok Grafik / Kartu Angka. Blok lain (judul halaman, catatan, kartu teks, gambar, dll.) berisi teks yang diketik.",
      "Lebar blok (penuh, 3/4, 2/3, 1/2, 1/3, 1/4) menentukan berapa blok yang tampil sejajar; empat Kartu Angka berlebar 1/4 akan berjajar satu baris.",
    ],
    tautan: { label: "Buka Halaman & Menu", href: "/superadmin/halaman" },
    peran: PENGELOLA,
  },
  {
    id: "tabel-iku-excel",
    kategori: "Halaman & Menu",
    judul: "Memperbarui tabel IKU lewat Excel",
    ringkas: "Di editor blok Tabel: Unduh ke Excel → perbarui angkanya → Isi dari Excel/CSV → Simpan Blok.",
    langkah: [
      "Buka halaman IKU di Halaman & Menu, lalu edit blok tabelnya.",
      "Klik Unduh ke Excel untuk mendapatkan template berisi isi tabel saat ini.",
      "Perbarui angka di Excel tanpa mengubah judul kolom, lalu simpan file.",
      "Klik Isi dari Excel/CSV, pilih file tadi, periksa hasilnya, lalu klik Simpan Blok.",
    ],
    tips: "Baris terakhir yang diawali kata Total otomatis menjadi baris total bila tabel memakai total manual.",
    peran: PENGELOLA,
  },
  {
    id: "halaman-detail",
    kategori: "Halaman & Menu",
    judul: "Membuat halaman detail yang dibuka dari tombol Detail (tanpa masuk sidebar)",
    ringkas: "Buat halamannya tanpa dipasang di sidebar, lalu isi Alamat tombol per baris di blok Tabel halaman induknya, mis. /indikator-kinerja-utama/iku-{0}.",
    langkah: [
      "Halaman & Menu → Buat Halaman. Beri alamat di bawah halaman induknya, mis. /indikator-kinerja-utama/iku-12, dan pilih Letak: Jangan pasang di sidebar dulu.",
      "Susun isi halaman detail itu seperti biasa.",
      "Buka halaman induknya (mis. Indikator Kinerja Utama) → klik Edit isi pada blok Tabel.",
      "Isi Label tombol per baris, mis. Detail, dan Alamat tombol per baris, mis. /indikator-kinerja-utama/iku-{0}.",
      "{0} diganti isi kolom pertama tiap baris, {1} kolom kedua, dst. Baris dengan No. 12 otomatis mengarah ke /indikator-kinerja-utama/iku-12.",
      "Untuk tabel dari dataset, pakai nama kolomnya, mis. /dosen/profil/{nidn}.",
    ],
    isi: ["Halaman detail tidak perlu dipasang di sidebar; bila semua dipasang, sidebar menjadi sangat panjang dan menu lain tertutup."],
    tips: "Untuk tombol Kembali / Berikutnya antar-halaman detail (mis. IKU 1 → IKU 2), tambahkan blok Navigasi di halaman detail.",
    tautan: { label: "Buka Halaman & Menu", href: "/superadmin/halaman" },
    peran: PENGELOLA,
  },
  {
    id: "menu-sidebar",
    kategori: "Halaman & Menu",
    judul: "Menampilkan halaman di menu sidebar",
    ringkas: "Halaman & Menu → pilih letak saat membuat halaman, atau klik Pasang di daftar Belum ada di sidebar.",
    langkah: [
      "Buka Halaman & Menu.",
      "Halaman baru: klik Buat Halaman lalu pilih Letak di sidebar.",
      "Halaman lama: cari di daftar Belum ada di sidebar, pilih letaknya, lalu klik Pasang.",
      "Untuk memindah ke grup lain, pakai kotak Pindah ke pada barisnya.",
    ],
    isi: ["Halaman yang tidak dipasang di sidebar tetap bisa dibuka lewat alamatnya, tetapi tidak terlihat di sidebar."],
    tautan: { label: "Buka Halaman & Menu", href: "/superadmin/halaman" },
    peran: PENGELOLA,
  },

  // ---------------- Pengguna & Keamanan ----------------
  {
    id: "tambah-pengguna",
    kategori: "Pengguna & Keamanan",
    judul: "Menambah akun dan mengatur peran",
    ringkas: "Pengguna → Tambah Pengguna Baru, isi email, peran, dan kata sandi awal.",
    isi: [
      "Email dipakai sebagai username saat login. Sampaikan kata sandi awal langsung kepada pemilik akun.",
      "Untuk memblokir sementara, nonaktifkan akun; sesi yang sedang berjalan langsung berakhir.",
    ],
    tautan: { label: "Buka Pengguna", href: "/superadmin/pengguna" },
    peran: SUPERADMIN,
  },
  {
    id: "lupa-sandi",
    kategori: "Pengguna & Keamanan",
    judul: "Lupa kata sandi",
    ringkas: "Minta Superadmin menyetel ulang kata sandi Anda di menu Pengguna.",
    isi: [
      "Superadmin: buka Pengguna, edit akun, isi Setel Ulang Kata Sandi, lalu simpan.",
      "Bila semua Superadmin lupa kata sandi, gunakan akun superadmin cadangan dari file konfigurasi server (.env); hubungi tim TI yang memasang Datains.",
    ],
  },
  {
    id: "log-aktivitas",
    kategori: "Pengguna & Keamanan",
    judul: "Melihat siapa mengubah apa",
    ringkas: "Log Aktivitas mencatat login dan setiap perubahan data, grafik, halaman, menu, pengguna, dan pengaturan.",
    isi: ["Saring berdasarkan periode, peran, atau status, lalu Ekspor Log (CSV) untuk keperluan audit."],
    tautan: { label: "Buka Log Aktivitas", href: "/superadmin/log-aktifitas" },
    peran: SUPERADMIN,
  },
  {
    id: "identitas",
    kategori: "Pengguna & Keamanan",
    judul: "Mengganti nama kampus, logo, dan tahun akademik",
    ringkas: "Pengaturan → Identitas Institusi, lalu Simpan Perubahan.",
    isi: ["Logo dan nama singkat langsung tampil di sidebar dashboard dan panel admin. Durasi sesi login juga diatur di sini."],
    tautan: { label: "Buka Pengaturan", href: "/superadmin/pengaturan" },
    peran: SUPERADMIN,
  },

  // ---------------- Pemecahan Masalah ----------------
  {
    id: "koneksi-ditolak",
    kategori: "Pemecahan Masalah",
    judul: 'Uji koneksi gagal: "Koneksi ditolak" atau "timeout"',
    ringkas: "Server Datains belum bisa menjangkau server sumber; biasanya karena firewall, host, atau port.",
    langkah: [
      "Periksa ejaan host dan nomor port.",
      "Minta tim TI mengizinkan alamat IP server Datains di firewall server sumber.",
      "Pastikan database menerima koneksi dari luar (bukan hanya dari localhost).",
      "Untuk Neo Feeder, pastikan layanan Feeder menyala dan port 3003 terbuka.",
    ],
  },
  {
    id: "login-salah",
    kategori: "Pemecahan Masalah",
    judul: 'Uji koneksi gagal: "Username atau password salah"',
    ringkas: "Periksa kembali akun database/Feeder, atau minta tim TI memastikan akun tersebut punya hak akses.",
  },
  {
    id: "sinkron-kolom-hilang",
    kategori: "Pemecahan Masalah",
    judul: "Sinkron gagal karena kolom yang dipakai grafik hilang",
    ringkas: "Query atau struktur sumber berubah sehingga kolom yang dipakai grafik tidak ada lagi; data lama tetap dipertahankan.",
    isi: ["Sesuaikan query agar kolom tersebut kembali ada, atau ubah dulu grafik yang memakainya di Pembuat Grafik."],
  },
  {
    id: "lebih-5000",
    kategori: "Pemecahan Masalah",
    judul: "Hasil lebih dari 5.000 baris",
    ringkas: "Ringkas data di query (GROUP BY) atau di Excel (PivotTable) agar dashboard tetap ringan.",
    isi: ["Dashboard menampilkan rekap, bukan data per mahasiswa. Contoh: hitung jumlah mahasiswa per prodi dan angkatan, bukan daftar seluruh mahasiswa."],
  },
  {
    id: "sandi-tersimpan",
    kategori: "Pemecahan Masalah",
    judul: '"Password tersimpan tidak bisa dibuka"',
    ringkas: "Kunci enkripsi server berubah; masukkan ulang password sumber data lewat tombol Edit.",
    peran: SUPERADMIN,
  },
  {
    id: "perubahan-tidak-tampil",
    kategori: "Pemecahan Masalah",
    judul: "Perubahan tidak muncul di dashboard",
    ringkas: "Pastikan sudah menekan Simpan (atau Simpan Blok), lalu muat ulang halaman dashboard.",
    isi: [
      "Bila halaman tidak terlihat di sidebar, tambahkan lewat Halaman & Menu.",
      "Untuk dataset sinkron, data baru muncul setelah sinkronisasi berikutnya atau setelah klik Sinkronkan Sekarang.",
    ],
  },
];
