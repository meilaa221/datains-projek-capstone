// Bantuan versi Pimpinan (Rektor/Wakil Rektor/Dekan) untuk menu yang tampilannya berbeda: Beranda dan Dataset.
// Kuncinya "<kunci menu>#pimpinan"; panel Bantuan memakainya bila yang login berperan Pimpinan.

import type { BabFitur } from "./adegan-alat";
import { bab, t } from "./adegan-alat";
import { daftarDataset, isiDataset, judul } from "./adegan-contoh";
import type { Adegan, ElemenAdegan } from "./adegan-tipe";
import type { KelompokFitur } from "./fitur-tipe";
import type { PanduanMenu } from "./panduan";

export const AKHIRAN_PIMPINAN = "#pimpinan";

/** Sidebar layar tiruan untuk Pimpinan: hanya menu yang memang terlihat. */
const SIDEBAR_PIMPINAN = ["Beranda", "Dataset"];

const kartuAngka: ElemenAdegan = { jenis: "kartu", id: "k", isi: ["Total Mahasiswa Aktif", "Jumlah Dosen", "Program Studi", "Rasio Dosen : Mahasiswa"] };
const kesegaran: ElemenAdegan = { jenis: "peringatan", id: "segar", teks: "✓ Data terakhir diperbarui 5 menit lalu. Semua 3 sistem kampus tersambung." };
const pintuDashboard: ElemenAdegan = {
  jenis: "menu",
  item: [
    { teks: "Indikator Kinerja Utama", halaman: "IKU 1 · IKU 2 · IKU 3" },
    { teks: "Mahasiswa", halaman: "Jumlah · Sebaran · Lulusan" },
    { teks: "Dosen", halaman: "Statistik · Profil" },
  ],
};

export const PANDUAN_PIMPINAN: Record<string, PanduanMenu> = {
  "/superadmin/beranda#pimpinan": {
    judul: "Beranda Pimpinan",
    pengertian:
      "Beranda Pimpinan adalah ringkasan data kampus dalam satu layar: angka-angka utama, kabar kesegaran data, dan pintu masuk ke setiap halaman dashboard.",
    tujuan: "Memberi gambaran cepat kondisi kampus tanpa perlu membuka banyak halaman, dan memastikan angka yang dibaca adalah data terbaru.",
    kapan: [
      "Setiap kali ingin melihat kondisi kampus secara sekilas, mis. sebelum rapat pimpinan.",
      "Saat ingin memastikan data di dashboard sudah diperbarui.",
      "Saat mencari halaman dashboard tertentu, mis. capaian IKU atau sebaran mahasiswa.",
    ],
    isi: [
      { nama: "Kabar kesegaran data", teks: "Kapan data terakhir diperbarui dari sistem kampus, dan apakah ada sistem yang sedang tidak bisa dihubungi." },
      { nama: "Angka Utama", teks: "Kartu angka yang sama dengan halaman depan dashboard, mis. total mahasiswa aktif dan jumlah dosen." },
      { nama: "Buka Dashboard", teks: "Satu kartu untuk setiap menu dashboard beserta submenunya; diklik untuk membuka halamannya di tab baru." },
      { nama: "Pintasan", teks: "Membuka dashboard lengkap, atau melihat dan mengunduh dataset ke Excel." },
    ],
    langkah: [
      "Baca kabar kesegaran data di atas untuk memastikan angka yang tampil sudah terbaru.",
      "Lihat Angka Utama. Klik ikon ⓘ di samping judul kartu untuk melihat cara angka itu dihitung.",
      "Klik kartu menu di Buka Dashboard (atau salah satu submenunya) untuk membuka halaman dashboard lengkap di tab baru.",
    ],
    tips: ["Panel ini hanya untuk melihat; tidak ada yang bisa berubah karena terklik. Bila ada angka yang janggal, hubungi admin Datains kampus."],
    topik: ["peran", "unduh-laporan", "perubahan-tidak-tampil"],
  },
  "/superadmin/data#pimpinan": {
    judul: "Dataset",
    pengertian: "Dataset adalah tabel data mentah di balik setiap grafik dashboard, mis. data mahasiswa per prodi atau data dosen.",
    tujuan: "Memungkinkan pimpinan memeriksa angka sampai ke data asalnya, dan mengunduhnya untuk diolah sendiri.",
    kapan: ["Saat ingin tahu dari mana sebuah angka di dashboard berasal.", "Saat membutuhkan data dalam bentuk Excel untuk laporan atau rapat."],
    isi: [
      { nama: "Cari & saringan", teks: "Mencari dataset berdasarkan nama, atau menyaring menurut asal datanya." },
      { nama: "Daftar dataset", teks: "Nama dataset, asal datanya (sistem kampus atau file), dan jumlah barisnya." },
      { nama: "Lihat Data & Unduh", teks: "Membuka isi dataset, atau mengunduhnya sebagai file yang langsung rapi di Excel." },
    ],
    langkah: [
      "Ketik nama data yang dicari di kotak Cari dataset.",
      "Klik Lihat Data untuk melihat isinya.",
      "Klik Unduh untuk menyimpan dataset ke komputer dan membukanya di Excel.",
    ],
    tips: ["Dataset hanya bisa dilihat dan diunduh dari akun Pimpinan; perubahan data dilakukan oleh admin Datains."],
    topik: ["unduh-laporan", "peran"],
  },
  "/superadmin/data/*#pimpinan": {
    judul: "Isi Dataset",
    pengertian: "Halaman ini menampilkan seluruh isi satu dataset dalam bentuk tabel.",
    tujuan: "Memeriksa data secara rinci dan menyalinnya ke Excel bila perlu.",
    kapan: ["Saat ingin memeriksa angka per baris, mis. jumlah mahasiswa satu prodi.", "Saat ingin menyalin sebagian data ke laporan."],
    isi: [
      { nama: "Tabel data", teks: "Isi dataset; gunakan kotak Cari baris untuk menemukan data tertentu." },
      { nama: "Dipakai oleh", teks: "Grafik dan halaman dashboard yang memakai dataset ini; halaman bisa diklik untuk dibuka." },
      { nama: "Salin ke Excel & Unduh CSV", teks: "Mengambil isi dataset untuk diolah di Excel." },
    ],
    langkah: [
      "Gunakan Cari baris untuk menemukan data yang dicari.",
      "Lihat Dipakai oleh untuk tahu grafik dan halaman mana yang memakai data ini.",
      "Klik Salin ke Excel lalu tempel di Excel, atau Unduh CSV.",
    ],
    topik: ["unduh-laporan"],
  },
};

export const FITUR_PIMPINAN: Record<string, KelompokFitur[]> = {
  "/superadmin/beranda#pimpinan": [
    {
      bagian: "Kesegaran data",
      daftar: [
        {
          nama: "Data terakhir diperbarui",
          teks: "Waktu terakhir data ditarik dari sistem kampus. Datains memperbaruinya otomatis sesuai jadwal yang diatur admin.",
        },
        {
          nama: "Sistem yang tidak bisa dihubungi",
          teks: "Bila ada sistem kampus yang sedang tidak bisa dihubungi, namanya disebutkan di sini dan kotak berubah kuning. Angka dari sistem itu mungkin belum yang terbaru.",
        },
      ],
    },
    {
      bagian: "Angka Utama",
      daftar: [
        {
          nama: "Kartu angka",
          teks: "Angka ringkasan yang sama dengan halaman depan dashboard. Badge dan panah menunjukkan perbandingan, mis. naik dari tahun lalu.",
        },
        { nama: "Ikon ⓘ", teks: "Menjelaskan cara angka dihitung: dari dataset mana, dikelompokkan per apa, dan rumusnya." },
      ],
    },
    {
      bagian: "Buka Dashboard",
      daftar: [
        { nama: "Kartu menu", teks: "Satu kartu untuk setiap menu dashboard. Klik untuk membuka halamannya di tab baru." },
        { nama: "Submenu", teks: "Tombol kecil di bawah kartu untuk langsung membuka halaman tertentu, mis. Sebaran Mahasiswa." },
      ],
    },
    {
      bagian: "Pintasan",
      daftar: [
        { nama: "Lihat dashboard lengkap", teks: "Membuka dashboard di tab baru, lengkap dengan menu di samping." },
        { nama: "Lihat & unduh dataset", teks: "Membuka menu Dataset untuk melihat data mentah atau mengunduhnya ke Excel." },
      ],
    },
  ],
  "/superadmin/data#pimpinan": [
    {
      bagian: "Mencari dataset",
      daftar: [
        { nama: "Cari dataset...", teks: "Mencari dataset berdasarkan nama." },
        { nama: "Saringan asal data", teks: "Semua, Sinkron (dari sistem kampus), Unggahan (dari file Excel), atau Manual." },
      ],
    },
    {
      bagian: "Daftar dataset",
      daftar: [
        { nama: "Lihat Data", teks: "Membuka isi dataset dalam bentuk tabel." },
        { nama: "Unduh", teks: "Mengunduh dataset sebagai CSV yang langsung rapi dibuka di Excel." },
      ],
    },
  ],
  "/superadmin/data/*#pimpinan": [
    {
      bagian: "Isi dataset",
      daftar: [
        { nama: "Cari baris...", teks: "Menyaring baris yang mengandung kata tertentu, mis. nama prodi." },
        { nama: "Dipakai oleh", teks: "Grafik dan halaman dashboard yang memakai dataset ini. Halaman bisa diklik untuk dibuka di tab baru." },
      ],
    },
    {
      bagian: "Mengambil data",
      daftar: [
        { nama: "Salin ke Excel", teks: "Menyalin seluruh isi tabel; tempel (Ctrl+V) di Excel atau Google Sheets." },
        { nama: "Unduh CSV", teks: "Mengunduh isi dataset sebagai file CSV." },
      ],
    },
  ],
};

const adegan = (isi: Adegan["isi"], sorot: string, menu = "Beranda"): Adegan => ({ menu, isi, sorot, sidebar: SIDEBAR_PIMPINAN });

export const LANGKAH_PIMPINAN: Record<string, Adegan[]> = {
  "/superadmin/beranda#pimpinan": [
    adegan([judul("Selamat datang, Rektor"), kesegaran, kartuAngka], "segar"),
    adegan([judul("Angka Utama"), kartuAngka, pintuDashboard], "k.0"),
    adegan([judul("Buka Dashboard"), pintuDashboard], "menu.1"),
  ],
  "/superadmin/data#pimpinan": [
    adegan([judul("Dataset"), { jenis: "isian", id: "cari", label: "Cari", contoh: "Cari dataset..." }, daftarDataset], "cari", "Dataset"),
    adegan(
      [judul("Dataset"), daftarDataset, { jenis: "tombol", kanan: true, tombol: [t("Lihat Data", "lihat", "garis"), t("Unduh", undefined, "garis")] }],
      "lihat",
      "Dataset",
    ),
    adegan(
      [judul("Dataset"), daftarDataset, { jenis: "tombol", kanan: true, tombol: [t("Lihat Data", undefined, "garis"), t("Unduh", "unduh", "garis")] }],
      "unduh",
      "Dataset",
    ),
  ],
  "/superadmin/data/*#pimpinan": [
    adegan([judul("Mahasiswa per Prodi"), { jenis: "isian", id: "cari", label: "Cari baris", contoh: "Cari baris..." }, isiDataset], "cari", "Dataset"),
    adegan(
      [judul("Mahasiswa per Prodi"), { jenis: "teks", id: "pakai", teks: "Dipakai oleh: Grafik Mahasiswa Aktif · Halaman Jumlah Mahasiswa ↗" }, isiDataset],
      "pakai",
      "Dataset",
    ),
    adegan(
      [judul("Mahasiswa per Prodi"), { jenis: "tombol", tombol: [t("Salin ke Excel", "salin", "garis"), t("Unduh CSV", undefined, "garis")] }, isiDataset],
      "salin",
      "Dataset",
    ),
  ],
};

const babP = (menu: string, isi: Adegan["isi"], tur: (string | null)[]): BabFitur => {
  const hasil = bab(menu, isi, tur);
  return { ...hasil, adegan: { ...hasil.adegan, sidebar: SIDEBAR_PIMPINAN } };
};

export const BAB_PIMPINAN: Record<string, BabFitur[]> = {
  "/superadmin/beranda#pimpinan": [
    babP(
      "Beranda",
      [
        judul("Selamat datang, Rektor"),
        kesegaran,
        { jenis: "peringatan", id: "gangguan", teks: "SIMPEG sedang tidak bisa dihubungi; angka dari sistem itu mungkin belum terbaru." },
      ],
      ["segar", "gangguan"],
    ),
    babP(
      "Beranda",
      [
        judul("Angka Utama"),
        kartuAngka,
        { jenis: "teks", id: "info", teks: "ⓘ Cara angka dihitung: dataset Mahasiswa, status = Aktif, dihitung banyak baris." },
      ],
      ["k.0", "info"],
    ),
    babP(
      "Beranda",
      [judul("Buka Dashboard"), pintuDashboard, { jenis: "pilihan", id: "sub", label: "Submenu Mahasiswa", opsi: ["Jumlah", "Sebaran", "Lulusan"] }],
      ["menu.0", "sub.1"],
    ),
    babP(
      "Beranda",
      [judul("Pintasan"), { jenis: "tombol", tombol: [t("Lihat dashboard lengkap ↗", "dash", "garis"), t("Lihat & unduh dataset", "data", "garis")] }],
      ["dash", "data"],
    ),
  ],
  "/superadmin/data#pimpinan": [
    babP(
      "Dataset",
      [
        judul("Dataset"),
        {
          jenis: "kolom",
          kiri: [{ jenis: "isian", id: "cari", label: "Cari", contoh: "Cari dataset..." }],
          kanan: [{ jenis: "pilihan", id: "asal", label: "Asal data", opsi: ["Semua", "Sinkron", "Unggahan", "Manual"], pilih: 0 }],
        },
        daftarDataset,
      ],
      ["cari", "asal.1"],
    ),
    babP(
      "Dataset",
      [judul("Dataset"), daftarDataset, { jenis: "tombol", kanan: true, tombol: [t("Lihat Data", "lihat", "garis"), t("Unduh", "unduh", "garis")] }],
      ["lihat", "unduh"],
    ),
  ],
  "/superadmin/data/*#pimpinan": [
    babP(
      "Dataset",
      [
        judul("Mahasiswa per Prodi"),
        { jenis: "isian", id: "cari", label: "Cari baris", contoh: "Cari baris..." },
        { jenis: "teks", id: "pakai", teks: "Dipakai oleh: Grafik Mahasiswa Aktif · Halaman Jumlah Mahasiswa ↗" },
        isiDataset,
      ],
      ["cari", "pakai"],
    ),
    babP(
      "Dataset",
      [judul("Mahasiswa per Prodi"), { jenis: "tombol", tombol: [t("Salin ke Excel", "salin", "garis"), t("Unduh CSV", "unduh", "garis")] }, isiDataset],
      ["salin", "unduh"],
    ),
  ],
};
