// Isi tombol Bantuan di bilah atas panel admin: panduan khusus untuk menu yang sedang dibuka.
// Tambah/ubah panduan cukup di file ini; aman dipakai di browser.
// Tutorial bergambar (animasi ala video di modal) untuk tiap langkah ada di adegan-langkah.ts, untuk tiap fitur di adegan-fitur-*.ts.
//
// Video (opsional): isi `video.url` dengan tautan YouTube (youtube.com/watch?v=… atau youtu.be/…)
// atau file video di folder public, mis. "/video/beranda.mp4". Bila kosong, bagian video tidak tampil.

import { AKHIRAN_PIMPINAN, PANDUAN_PIMPINAN } from "./pimpinan";

export interface BagianHalaman {
  nama: string;
  teks: string;
}

export interface PanduanMenu {
  judul: string;
  /** Apa itu menu ini, satu-dua kalimat. */
  pengertian: string;
  /** Untuk apa menu ini dibuat. */
  tujuan: string;
  /** Situasi ketika menu ini dipakai. */
  kapan: string[];
  /** Bagian-bagian yang terlihat di halaman. */
  isi: BagianHalaman[];
  /** Cara memakai, langkah bernomor. */
  langkah: string[];
  tips?: string[];
  video?: { judul: string; url: string };
  /** id topik di topik.ts yang relevan untuk menu ini. */
  topik: string[];
}

/**
 * Kunci = alamat menu di sidebar. Kunci berakhiran "/*" dipakai untuk halaman di dalam menu itu
 * (mis. editor halaman /superadmin/halaman/abc); bila tidak ada, panduan menu induknya yang tampil.
 */
const PANDUAN_DASAR: Record<string, PanduanMenu> = {
  "/superadmin/beranda": {
    judul: "Beranda",
    pengertian: "Beranda adalah halaman pertama setelah login: ringkasan keadaan Datains saat ini dalam satu layar.",
    tujuan:
      "Memberi gambaran cepat apakah semuanya berjalan baik (sumber data tersambung, grafik dan menu sudah ada) dan apa yang perlu dikerjakan berikutnya.",
    kapan: [
      "Setiap kali baru login, untuk memeriksa keadaan sistem.",
      "Saat pertama kali memasang Datains, untuk mengikuti Panduan Memulai langkah demi langkah.",
      "Saat dashboard pimpinan terasa tidak diperbarui, untuk melihat status koneksi sumber data.",
    ],
    isi: [
      { nama: "Kartu ringkasan", teks: "Jumlah sumber data aktif, grafik tersimpan, menu di sidebar situs publik, dan pengguna aktif." },
      { nama: "Panduan Memulai", teks: "Daftar langkah awal yang otomatis tercentang begitu langkahnya selesai dikerjakan." },
      {
        nama: "Status Koneksi Sumber Data",
        teks: "Setiap sistem sumber (SIAKAD, Neo Feeder, dll.) beserta status, waktu respons (latency), dan waktu sinkron terakhir. Tombol cek ulang menguji koneksinya saat itu juga.",
      },
      { nama: "Pintasan Cepat", teks: "Tombol langsung ke pekerjaan yang paling sering: buat grafik, tanya asisten, susun halaman, dan lihat situs publik." },
      { nama: "Aktivitas Terbaru", teks: "Enam aktivitas terakhir di panel (khusus Superadmin), dengan tautan ke Log Aktivitas." },
    ],
    langkah: [
      "Lihat kartu ringkasan di atas. Angka 0 berarti tahap itu belum dikerjakan.",
      "Ikuti Panduan Memulai dari atas ke bawah; klik tiap langkah untuk langsung membuka menu terkait.",
      "Periksa tabel Status Koneksi. Bila ada yang merah/gagal, klik cek ulang atau buka menu Sumber Data untuk memperbaikinya.",
    ],
    tips: ["Beranda hanya menampilkan ringkasan; perubahan dilakukan di menu masing-masing di sidebar."],
    topik: ["alur-datains", "langkah-awal", "peran", "koneksi-ditolak"],
  },

  "/superadmin/sumber-data": {
    judul: "Sumber Data",
    pengertian: "Sumber Data adalah daftar sistem kampus yang tersambung ke Datains: database SIAKAD/SIMPEG, Neo Feeder PDDikti, REST API, atau file Excel.",
    tujuan: "Mengambil data langsung dari sistem asalnya secara berkala, sehingga angka di dashboard selalu terbaru tanpa perlu input ulang manual.",
    kapan: [
      "Saat pertama kali memasang Datains, untuk menyambungkan sistem kampus.",
      "Saat ada sistem baru yang datanya ingin ditampilkan di dashboard.",
      "Saat password/alamat database berubah, atau sinkronisasi gagal.",
      "Saat ingin membuat dataset baru dari tabel di sistem sumber.",
    ],
    isi: [
      { nama: "Daftar Koneksi Database", teks: "Semua sumber data beserta tipe, alamat, status koneksi, dan waktu sinkron terakhir." },
      {
        nama: "Tambah Sumber Data Baru",
        teks: "Formulir untuk menyambungkan sistem baru: identitas sistem, alamat/host, kredensial (akun hanya-baca), dan jadwal sinkronisasi.",
      },
      {
        nama: "Atur dataset (ikon database)",
        teks: "Membuat dataset dari tabel sumber tanpa menulis SQL: pilih tabel, kolom pengelompokan, hitungan, dan saringan, lalu pratinjau.",
      },
      { nama: "Sinkronkan sekarang (ikon panah melingkar)", teks: "Menarik data terbaru saat itu juga, tanpa menunggu jadwal." },
    ],
    langkah: [
      "Klik Tambah Sumber Data Baru, lalu pilih jenisnya (database, Neo Feeder, REST API, atau file).",
      "Isi alamat dan akun. Pakai akun hanya-baca agar data asli tidak bisa berubah.",
      "Klik Uji Koneksi. Bila berhasil, klik Simpan Koneksi.",
      "Klik ikon database di baris sumber tersebut → Tambah Dataset dari Query → pilih tabel dan cara menghitung → Pratinjau → Simpan & Sinkronkan.",
      "Dataset hasilnya muncul di menu Dataset dan siap dibuat grafik.",
    ],
    tips: [
      "Untuk Neo Feeder tersedia Template Dashboard Statistik PDDikti yang langsung membuat dataset siap pakai.",
      "Menu ini khusus Superadmin karena menyimpan kredensial database.",
    ],
    topik: [
      "hubungkan-database",
      "hubungkan-feeder",
      "template-pddikti",
      "dataset-query",
      "hubungkan-api",
      "jadwal-sinkron",
      "aman-read-only",
      "koneksi-ditolak",
      "sinkron-kolom-hilang",
    ],
  },

  "/superadmin/data": {
    judul: "Dataset",
    pengertian:
      'Dataset adalah tabel data yang disimpan di Datains, misalnya "Mahasiswa per Prodi" atau "Data Dosen". Semua grafik dan tabel di dashboard dihitung dari dataset.',
    tujuan:
      "Menjadi tempat menyimpan dan merapikan data sebelum ditampilkan, baik data hasil sinkron dari sistem kampus maupun data yang diunggah/diisi manual.",
    kapan: [
      "Saat punya data dari Excel/CSV yang tidak ada di database kampus.",
      "Saat ingin memeriksa isi data hasil sinkronisasi sebelum dibuat grafik.",
      "Saat perlu membetulkan nama kolom atau isi baris.",
      "Saat ingin mengunduh data untuk laporan.",
    ],
    isi: [
      { nama: "Daftar dataset", teks: "Semua dataset dengan asal datanya (sinkron dari sumber atau diisi manual), jumlah baris, dan kolom pencarian." },
      { nama: "Unggah CSV / Excel", teks: "Membuat dataset dari file. Baris pertama file dipakai sebagai nama kolom." },
      { nama: "Buat Dataset Baru", teks: "Dataset kosong yang diisi manual atau ditempel dari Excel/Google Sheets." },
      { nama: "Unduh", teks: "Mengunduh isi dataset sebagai CSV yang rapi dibuka di Excel." },
    ],
    langkah: [
      "Klik Unggah CSV / Excel dan pilih file, atau Buat Dataset Baru lalu Tempel dari Excel.",
      "Buka dataset untuk melihat isinya: tambah/ubah kolom dan baris, lalu Simpan.",
      "Pastikan setiap kolom punya tipe yang benar: Teks/Kategori untuk nama, Angka untuk nilai yang dihitung.",
      "Klik Buat Grafik dari Dataset Ini untuk lanjut ke Pembuat Grafik.",
    ],
    tips: [
      "Dataset hasil sinkron dari Sumber Data terkunci agar tidak tertimpa saat sinkron berikutnya; ubah datanya di sistem asal.",
      "Pimpinan hanya bisa melihat dan mengunduh dataset.",
    ],
    topik: ["unggah-excel", "edit-dataset", "dataset-terkunci", "unduh-laporan", "lebih-5000"],
  },
  "/superadmin/data/*": {
    judul: "Edit Dataset",
    pengertian: "Halaman ini menampilkan isi satu dataset dalam bentuk tabel yang bisa diubah langsung, mirip lembar Excel.",
    tujuan: "Merapikan data sebelum dipakai grafik: membetulkan nama kolom, tipe kolom, dan isi baris.",
    kapan: [
      "Saat data hasil unggah perlu dibetulkan.",
      "Saat ingin menambah baris baru, mis. data semester terbaru.",
      "Saat ingin menyalin atau mengunduh data.",
    ],
    isi: [
      { nama: "Kolom", teks: "Nama dan tipe kolom (Teks/Kategori atau Angka). Kolom bisa digeser, diganti nama, ditambah, atau dihapus." },
      { nama: "Baris Data", teks: "Isi tabel. Gunakan kotak Cari baris untuk menemukan data tertentu." },
      { nama: "Tempel dari Excel / Google Sheets", teks: "Salin sel di Excel lalu tempel di sini; pilih Ganti semua baris atau Tambahkan ke baris yang ada." },
      { nama: "Salin ke Excel / Unduh CSV", teks: "Mengambil data keluar untuk diolah atau dilaporkan." },
    ],
    langkah: [
      "Ubah isi sel yang perlu dibetulkan, atau klik Tambah baris / Tambah kolom.",
      "Untuk banyak data sekaligus, pakai Tempel dari Excel.",
      "Klik Simpan. Grafik dan tabel yang memakai dataset ini langsung ikut berubah.",
      "Klik Buat Grafik dari Dataset Ini bila datanya sudah siap.",
    ],
    tips: ["Menghapus kolom yang dipakai grafik akan membuat grafik itu kosong; periksa dulu di Pembuat Grafik."],
    topik: ["edit-dataset", "dataset-terkunci", "unduh-laporan"],
  },

  "/superadmin/grafik": {
    judul: "Pembuat Grafik",
    pengertian:
      "Pembuat Grafik adalah tempat mengubah dataset menjadi grafik (batang, garis, donut), kartu angka/KPI, daftar progres, tabel, atau peta sebaran, tanpa menulis kode.",
    tujuan: "Menyiapkan visualisasi yang nantinya dipasang di halaman situs publik. Satu grafik bisa dipakai di banyak halaman.",
    kapan: [
      "Setelah dataset siap dan ingin ditampilkan sebagai grafik atau angka.",
      "Saat tampilan/judul grafik yang sudah ada perlu diubah.",
      "Saat ingin merapikan grafik ke dalam folder.",
    ],
    isi: [
      { nama: "Daftar grafik", teks: "Semua grafik tersimpan beserta keterangan di halaman mana saja grafik itu dipakai." },
      { nama: "Folder", teks: "Mengelompokkan grafik (mis. Akademik, Kepegawaian) agar mudah dicari saat menyusun halaman." },
      { nama: "Buat Grafik Baru", teks: "Membuka editor grafik: pilih template, dataset, cara menghitung, lalu atur tampilan." },
    ],
    langkah: [
      "Klik Buat Grafik Baru.",
      "Pilih template, misalnya Kartu Angka untuk satu angka penting atau Batang untuk perbandingan.",
      "Pilih dataset, kolom kategori (dikelompokkan per apa), dan cara menghitung (jumlah, rata-rata, atau Rumus sendiri).",
      "Beri judul, atur warna/ikon/keterangan, lalu periksa Pratinjau.",
      "Klik Simpan Grafik, lalu pasang di halaman lewat Halaman & Menu → blok Grafik.",
    ],
    tips: ["Tidak yakin harus pilih apa? Coba menu Asisten Datains: tulis grafik yang diinginkan, asisten menyiapkan drafnya."],
    topik: ["buat-grafik", "unduh-laporan", "perubahan-tidak-tampil"],
  },
  "/superadmin/grafik/*": {
    judul: "Editor Grafik",
    pengertian: "Editor ini dipakai untuk membuat atau mengubah satu grafik: datanya, cara menghitungnya, dan tampilannya.",
    tujuan: "Menghasilkan grafik yang benar angkanya dan mudah dibaca pimpinan.",
    kapan: ["Saat membuat grafik baru.", "Saat angka atau tampilan grafik yang ada perlu diubah."],
    isi: [
      { nama: "Template", teks: "Bentuk grafik: Kartu Angka, Batang, Garis, Donut, Daftar Progres, Tabel, atau Peta Sebaran." },
      {
        nama: "Data & perhitungan",
        teks: "Dataset, kolom pengelompokan, cara menghitung atau Rumus, saringan (Hanya baris dengan…), dan gabungan dengan dataset lain bila perlu.",
      },
      { nama: "Tampilan", teks: "Judul, warna utama, ikon (Bootstrap Icons), desain kartu, badge, dan keterangan." },
      { nama: "Pratinjau", teks: "Hasil grafik dihitung langsung dari dataset sehingga angkanya bisa dicek sebelum disimpan." },
    ],
    langkah: [
      "Pilih template dan dataset.",
      'Tentukan kolom kategori dan cara menghitung. Untuk persentase, pakai Rumus, mis. COUNT(status = "Aktif") / COUNT() * 100.',
      "Atur judul dan tampilan sambil melihat Pratinjau.",
      "Klik Simpan Grafik.",
    ],
    tips: ["Perubahan grafik langsung terlihat di semua halaman yang memakainya."],
    topik: ["buat-grafik", "perubahan-tidak-tampil"],
  },

  "/superadmin/asisten": {
    judul: "Asisten Datains",
    pengertian:
      'Asisten Datains adalah kotak percakapan: cukup tulis kebutuhan dengan bahasa sehari-hari, mis. "jumlah mahasiswa aktif per prodi", dan asisten menyiapkan hasilnya.',
    tujuan:
      "Mempercepat pembuatan grafik dan membantu pengguna yang belum hafal pengaturan Pembuat Grafik. Asisten juga bisa menyarankan query SQL dan memeriksa kualitas data.",
    kapan: [
      "Saat ingin membuat grafik dengan cepat tanpa mengatur satu per satu.",
      "Saat tidak tahu dataset mana yang berisi data yang dicari.",
      "Saat ingin mengecek apakah sebuah dataset punya data kosong, ganda, atau janggal.",
      "Saat butuh contoh query SQL untuk sistem sumber.",
    ],
    isi: [
      { nama: "Kotak pertanyaan", teks: "Tulis permintaan lalu tekan Enter (Shift+Enter untuk baris baru). Contoh pertanyaan tersedia di bawahnya." },
      { nama: "Draf grafik", teks: "Pratinjau grafik yang disiapkan asisten, langkah yang ia lakukan, dan dataset yang dipakai." },
      { nama: "Saran SQL & hasil pemeriksaan data", teks: "Query yang bisa diuji (khusus Superadmin) dan daftar temuan kualitas data." },
    ],
    langkah: [
      "Tulis yang diinginkan: apa yang dihitung, dikelompokkan per apa, dan bentuknya (mis. donut).",
      "Periksa pratinjau dan langkah-langkahnya. Bila kurang tepat, perjelas pertanyaannya.",
      "Klik Simpan grafik (atau Simpan dataset & grafik), atau Buka di Pembuat Grafik untuk menyempurnakannya dulu.",
      "Pasang grafik di halaman lewat Halaman & Menu → blok Grafik.",
    ],
    tips: ["Sebut nama dataset atau kolom bila tahu, hasilnya akan lebih tepat.", "Selalu periksa angka di pratinjau sebelum menyimpan."],
    topik: ["buat-grafik", "dataset-query"],
  },

  "/superadmin/halaman": {
    judul: "Halaman & Menu",
    pengertian:
      "Halaman & Menu adalah tempat mengatur situs publik (dashboard yang dilihat pimpinan): halaman apa saja yang ada, di mana letaknya di sidebar, dan apa isinya.",
    tujuan:
      "Mengurus semua halaman dashboard di satu tempat: membuat halaman, memasangnya di sidebar, mengatur urutan & ikonnya, sampai mengisi grafik dan tabelnya.",
    kapan: [
      "Saat ingin membuat halaman dashboard baru.",
      "Saat ingin memindah halaman ke grup lain, mis. Publikasi dimasukkan ke dalam Tata Kelola.",
      "Saat ingin mengganti nama, ikon, atau urutan menu di sidebar.",
      "Saat ada halaman yang belum muncul di sidebar.",
    ],
    isi: [
      { nama: "Susunan sidebar", teks: "Daftar di halaman ini sama persis dengan sidebar situs publik: menu utama (berikon) dan halaman-halaman di dalamnya." },
      { nama: "Grup", teks: "Menu utama tanpa halaman sendiri, mis. Mahasiswa. Saat diklik di situs, grup membuka halaman pertama di dalamnya." },
      { nama: "Belum ada di sidebar", teks: "Halaman yang sudah dibuat tetapi belum dipasang di sidebar, lengkap dengan saran letaknya." },
      { nama: "Buat Halaman & Tambah Grup", teks: "Tombol di bagian atas untuk membuat halaman baru (langsung memilih letaknya) atau grup menu baru." },
    ],
    langkah: [
      "Klik Buat Halaman, isi judulnya, pilih letaknya di sidebar (menu utama atau di dalam grup), lalu klik Buat & Isi Halaman.",
      "Di halaman yang terbuka, seret blok grafik, tabel, atau teks ke kanvas. Semua perubahan tersimpan otomatis.",
      "Untuk memindah halaman ke grup lain, pilih tujuannya di kotak Pindah ke pada baris halaman itu. Pakai ↑ ↓ untuk mengubah urutan.",
      "Klik nama di daftar untuk menggantinya, dan klik kotak ikon hijau untuk mengganti ikon menu utama.",
    ],
    tips: [
      "Menghapus dari sidebar tidak menghapus halamannya; halaman pindah ke daftar Belum ada di sidebar dan bisa dipasang lagi.",
      "Sidebar hanya dua tingkat: menu utama dan halaman di dalamnya.",
    ],
    topik: ["menu-sidebar", "halaman-detail", "susun-halaman", "tabel-iku-excel", "perubahan-tidak-tampil"],
  },
  "/superadmin/halaman/*": {
    judul: "Editor Halaman",
    pengertian: "Editor ini menyusun isi satu halaman situs publik dari blok-blok yang bisa digeser dan diatur.",
    tujuan: "Menata grafik, angka, tabel, dan teks supaya pesan halaman jelas bagi pembaca.",
    kapan: ["Saat mengisi halaman baru.", "Saat menambah, mengubah, atau mengurutkan ulang blok di halaman."],
    isi: [
      { nama: "Galeri blok (kiri)", teks: "Jenis blok yang bisa dipasang, plus folder grafik tersimpan yang bisa langsung diseret." },
      { nama: "Kanvas halaman", teks: "Susunan blok. Seret untuk mengubah urutan; gunakan tombol naik/hapus di tiap blok." },
      { nama: "Edit Blok", teks: "Isi blok (pilih grafik, dataset, teks) dan tab Tampilan untuk lebar, perataan, dan warna." },
      { nama: "Pratinjau langsung", teks: "Gambaran halaman seperti yang akan dilihat pengunjung." },
    ],
    langkah: [
      "Seret blok dari galeri dan lepaskan di kanvas.",
      "Klik blok untuk mengisi isinya, mis. memilih grafik yang sudah dibuat.",
      "Atur lebar blok agar beberapa blok bisa berdampingan di layar lebar.",
      "Tidak perlu menekan simpan: setiap perubahan tersimpan otomatis. Klik Pratinjau atau Buka halaman ↗ untuk melihat hasilnya.",
    ],
    tips: ["Blok Tabel bisa diisi dari dataset atau diisi manual, termasuk impor dari Excel untuk tabel IKU."],
    topik: ["halaman-detail", "susun-halaman", "tabel-iku-excel", "perubahan-tidak-tampil"],
  },

  "/superadmin/pengguna": {
    judul: "Pengguna",
    pengertian: "Menu Pengguna berisi semua akun yang bisa login ke panel admin, beserta peran dan statusnya.",
    tujuan: "Mengatur siapa yang boleh masuk dan apa yang boleh mereka lakukan: Superadmin (semua), Editor (mengelola konten), atau Pimpinan (melihat saja).",
    kapan: ["Saat ada staf baru yang perlu akses.", "Saat seseorang pindah tugas atau keluar, untuk menonaktifkan akunnya.", "Saat pengguna lupa kata sandi."],
    isi: [
      { nama: "Kartu ringkasan", teks: "Total pengguna, akun aktif, dan akun yang belum pernah login." },
      { nama: "Daftar Pengguna", teks: "Nama & email, peran, unit kerja, status, dan waktu login terakhir." },
      { nama: "Tambah Pengguna Baru / Edit", teks: "Formulir nama lengkap, email (dipakai untuk login), peran, unit kerja, telepon, dan status akun aktif." },
    ],
    langkah: [
      "Klik Tambah Pengguna Baru, isi nama, email, kata sandi awal (minimal 8 karakter), dan peran, lalu klik Tambah Pengguna.",
      "Berikan email dan kata sandi awal kepada pengguna tersebut.",
      "Untuk mencabut akses, klik Edit lalu matikan Akun Aktif. Sesinya langsung berakhir.",
    ],
    tips: ["Lebih aman menonaktifkan akun daripada menghapusnya, agar riwayat di Log Aktivitas tetap jelas."],
    topik: ["tambah-pengguna", "peran", "lupa-sandi", "login-salah"],
  },

  "/superadmin/pengaturan": {
    judul: "Pengaturan",
    pengertian: "Pengaturan berisi identitas kampus dan tampilan Datains: nama universitas, logo, tahun akademik, kontak, warna tema, dan keamanan login.",
    tujuan: "Menyesuaikan Datains dengan identitas institusi, sehingga situs publik dan panel admin tampil sesuai kampus.",
    kapan: [
      "Saat pertama kali memasang Datains.",
      "Saat pergantian tahun akademik.",
      "Saat logo, nama, alamat, atau email kontak berubah.",
      "Saat ingin mengubah lama sesi login demi keamanan.",
    ],
    isi: [
      { nama: "Identitas Institusi", teks: "Nama universitas, nama singkat, tahun akademik, slogan, email kontak utama, logo, dan alamat kantor pusat." },
      { nama: "Konfigurasi Tampilan", teks: "Warna tema utama, radius sudut, dan mode gelap (tersimpan, penerapannya ke tema menyusul)." },
      { nama: "Keamanan & Akses", teks: "Durasi sesi login (menit)." },
    ],
    langkah: [
      "Ubah isian yang diperlukan.",
      "Klik Simpan Perubahan. Gunakan Batalkan Perubahan bila ingin kembali ke isian semula.",
      "Buka situs publik untuk memastikan logo dan nama sudah benar.",
    ],
    tips: ["Email kontak utama ditampilkan kepada pengguna yang butuh bantuan."],
    topik: ["identitas"],
  },

  "/superadmin/log-aktifitas": {
    judul: "Log Aktivitas",
    pengertian:
      "Log Aktivitas adalah catatan otomatis semua kegiatan di panel admin: siapa login, dan siapa mengubah data, grafik, halaman, menu, pengguna, atau pengaturan.",
    tujuan: "Menjaga keamanan dan akuntabilitas: mudah menelusuri siapa mengubah apa dan kapan, serta mendeteksi login mencurigakan.",
    kapan: [
      "Saat ada data atau halaman yang berubah tanpa diketahui sebabnya.",
      "Saat memeriksa percobaan login yang gagal.",
      "Saat audit berkala atau butuh laporan aktivitas.",
    ],
    isi: [
      { nama: "Kartu ringkasan", teks: "Total aktivitas, pengguna yang login, perubahan konfigurasi, dan aktivitas gagal yang perlu dicek." },
      { nama: "Filter", teks: "Saring menurut periode, peran, dan status." },
      { nama: "Tabel aktivitas", teks: "Waktu, pengguna, jenis aktivitas, objek yang diubah, alamat IP, dan status." },
      { nama: "Ekspor Log (CSV)", teks: "Mengunduh log sesuai filter untuk laporan atau arsip." },
    ],
    langkah: [
      "Pilih periode dan filter yang diinginkan.",
      "Periksa baris berstatus gagal atau Perlu Cek.",
      "Klik Ekspor Log (CSV) bila perlu menyimpan atau melaporkannya.",
    ],
    tips: ["Log tidak bisa diubah atau dihapus dari panel admin."],
    topik: ["log-aktivitas", "login-salah"],
  },
};

export const PANDUAN_MENU: Record<string, PanduanMenu> = { ...PANDUAN_DASAR, ...PANDUAN_PIMPINAN };

/**
 * Kunci panduan untuk alamat yang sedang dibuka; `menuHref` = alamat menu sidebar yang aktif.
 * Pimpinan mendapat versi "#pimpinan" bila tersedia, karena tampilannya berbeda.
 */
export function kunciPanduan(pathname: string, menuHref: string | null, pimpinan = false): string | null {
  if (!menuHref) return null;
  const dasar = pathname !== menuHref && PANDUAN_DASAR[`${menuHref}/*`] ? `${menuHref}/*` : PANDUAN_DASAR[menuHref] ? menuHref : null;
  if (dasar && pimpinan && PANDUAN_MENU[dasar + AKHIRAN_PIMPINAN]) return dasar + AKHIRAN_PIMPINAN;
  return dasar;
}

/** Ubah tautan YouTube menjadi alamat embed; selain itu dianggap file video biasa. */
export function sematanVideo(url: string): { jenis: "youtube" | "file"; src: string } {
  const cocok = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
  return cocok ? { jenis: "youtube", src: `https://www.youtube-nocookie.com/embed/${cocok[1]}` } : { jenis: "file", src: url };
}
