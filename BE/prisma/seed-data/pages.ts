import { DOSEN_DATASET_KEY } from "../../src/lib/dosen";
import type { Warna } from "../../src/lib/blocks/types";
import {
  angka,
  bagian,
  catatan,
  daftarStatus,
  grafik,
  hero,
  kartu,
  kol,
  nav,
  peta,
  predikat,
  progres,
  sorotan,
  tabel,
  tabelDataset,
  tabelIku,
  type SeedPage,
} from "./helpers";
import * as legacy from "./legacy-content";

// Isi awal setiap halaman dashboard, disalin dari halaman lama. Setelah seed, semua isi diubah lewat
// panel admin (Halaman Dashboard); seed tidak menimpa halaman yang sudah ada.

const IKU = "/indikator-kinerja-utama";
const kembaliIku = () => nav(IKU);
const persen = (value: number, total: number) => Math.round((value / total) * 100);
const jumlah = (values: number[]) => values.reduce((sum, value) => sum + value, 0);

const STATUS_AKREDITASI: Record<string, Warna> = { Unggul: "hijau", A: "biru", "Baik Sekali": "teal", Baik: "kuning" };

// ---------------------------------------------------------------- Beranda

const beranda: SeedPage = {
  path: "/",
  judul: "Dashboard Utama",
  blocks: [
    hero("Dashboard Utama", "Visualisasi Terintegrasi Akreditasi, Data Akademik, Sumber Daya Pendidikan, dan Perkembangan Program Studi."),
    {
      ...kartu(
        [{ label: "Akreditasi Institusi", nilai: "Unggul", ikon: "award", badge: "Terverifikasi", keterangan: "Unggul & Terpercaya · Masa berlaku 2024 — 2028" }],
        { gaya: "gelap", kolom: "2" },
      ),
      lebar: "sepertiga",
    },
    {
      ...kartu(
        [
          { label: "Total Mahasiswa", nilai: "7,00", ikon: "users", keterangan: "+4.2% YoY", tren: "naik" },
          { label: "Jumlah Dosen", nilai: "30", ikon: "user-check" },
        ],
        { kolom: "2" },
      ),
      lebar: "duapertiga",
    },
    kartu(
      [
        { label: "Fakultas", nilai: "4", ikon: "building", keterangan: "Disiplin Aktif" },
        { label: "Program Studi", nilai: "22", ikon: "graduation", keterangan: "Akreditasi Beragam" },
        { label: "Rasio Dosen/Mahasiswa", nilai: "1:14", ikon: "swap", keterangan: "Standar Unggul" },
      ],
      { kolom: "3" },
    ),
    grafik("beranda-pendaftaran", "duapertiga"),
    grafik("beranda-akreditasi", "sepertiga"),
    tabel(
      [kol.tebal("Program Studi"), "Jenjang", "Fakultas", kol.badge("Status", STATUS_AKREDITASI)],
      [
        ["Radiologi", "D3", "Ilmu Kesehatan", "Unggul"],
        ["Manajemen Bisnis", "S1 - Internasional", "Bisnis & Ekonomi", "A"],
        ["Bioteknologi", "S2 - Riset", "Teknik & Teknologi", "Unggul"],
        ["Psikologi Klinis", "S1 - Reguler", "Ilmu Sosial", "Unggul"],
      ],
      {
        judul: "Status Akreditasi Program Studi",
        deskripsi: "Rincian Per Departemen",
        tautanLabel: "Rincian Lengkap",
        tautanPola: "/program-studi",
      },
    ),
  ],
};

const programStudi: SeedPage = {
  path: "/program-studi",
  judul: "Daftar Program Studi & Akreditasi",
  blocks: [
    hero(
      "Daftar Program Studi & Akreditasi",
      "Monitoring kualitas akademik dan status setifikasi program studi secara real-time. Pastikan kepatuhan terhadap standar BAN-PT dan lembaga internasional.",
    ),
    kartu([
      { label: "Total Program Studi", nilai: "42", ikon: "graduation", progres: "100", keterangan: "Terdiri dari 12 Fakultas & Pascasarjana" },
      { label: "Predikat Unggul", nilai: "18", ikon: "award", warna: "hijau-terang", progres: "42", keterangan: "+2 Peningkatan dari tahun lalu", tren: "naik" },
      { label: "Akreditasi Internasional", nilai: "05", ikon: "globe", warna: "biru", progres: "12", keterangan: "FIBAA, ABET, & AUN-QA" },
      { label: "Akan Kedaluwarsa", nilai: "03", ikon: "alert", warna: "merah", progres: "33", keterangan: "Masa berlaku < 6 Bulan" },
    ]),
    tabel(
      [kol.tebal("Nama Program Studi"), "Fakultas", kol.tengah("Jenjang"), kol.badge("Status", { Unggul: "hijau", "Baik Sekali": "teal", Baik: "kuning" }), "Lembaga", "Masa Berlaku"],
      [
        ["Informatika", "Teknik", "S1", "Unggul", "BAN-PT", "12 Des 2028"],
        ["Manajemen Bisnis", "Ekonomi & Bisnis", "S2", "Baik Sekali", "FIBAA", "15 Mar 2027"],
        ["Seni Rupa", "Desain & Seni", "D3", "Baik", "BAN-PT", "20 Mei 2026"],
        ["Kedokteran Umum", "Kedokteran", "S1", "Unggul", "LAM-PTKes", "08 Okt 2029"],
        ["Teknik Sipil", "Teknik", "S1", "Unggul", "BAN-PT", "22 Jan 2026"],
      ],
      { judul: "Daftar Program Studi", nomor: true, cari: true, keteranganBawah: "Menampilkan 1 - 5 dari 42 program studi" },
    ),
    nav("/"),
  ],
};

// ---------------------------------------------------------------- IKU

const ikuIndex: SeedPage = {
  path: IKU,
  judul: "Dashboard Indikator Kinerja Utama",
  blocks: [
    hero(
      "Dashboard Indikator Kinerja Utama",
      "Dashboard Pemantauan dan Analisis Capaian 11 Indikator Kinerja Utama (IKU) Perguruan Tinggi untuk Mendukung Peningkatan Mutu Pendidikan, Penelitian, Pengabdian, dan Tata Kelola Institusi.",
    ),
    kartu([
      { label: "Talenta", nilai: "76%", ikon: "graduation", progres: "76" },
      { label: "Inovasi", nilai: "61%", ikon: "star", warna: "abu", progres: "61" },
      { label: "Dampak", nilai: "54%", ikon: "globe", warna: "merah", progres: "54" },
      { label: "Tata Kelola", nilai: "82%", ikon: "shield-check", warna: "teal", progres: "82" },
    ]),
    tabel(
      [kol.tengah("No."), kol.tebal("Nama IKU"), kol.tebal("Capaian"), kol.progres("Progress")],
      [
        ["1", "IKU 1: Kelulusan tepat waktu", "88%", "88"],
        ["2", "IKU 2: Kesiapan lulusan", "79%", "79"],
        ["3", "IKU 3: Aktifitas mahasiswa", "41%", "41"],
        ["4", "IKU 4: Rekognisi dosen", "67%", "67"],
        ["5", "IKU 5: Kemitraan", "73%", "73"],
        ["6", "IKU 6: Publikasi ilmiah", "38%", "38"],
        ["7", "IKU 7: Keberlanjutan SDGs", "60%", "60"],
        ["8", "IKU 8: Keterlibatan kebijakan", "45%", "45"],
        ["9", "IKU 9: Kemandirian pendapatan", "84%", "84"],
        ["10", "IKU 10: Integritas ZI/WBK", "80%", "80"],
        ["11", "IKU 11: Akuntabilitas", "83%", "83"],
      ],
      { judul: "Status Capaian IKU", tautanLabel: "Detail", tautanPola: `${IKU}/iku-{0}` },
    ),
  ],
};

const ikuPage = (nomor: number, judul: string, deskripsi: string, blocks: SeedPage["blocks"]): SeedPage => ({
  path: `${IKU}/iku-${nomor}`,
  judul,
  blocks: [hero(judul, deskripsi), ...blocks, kembaliIku()],
});

const iku1 = ikuPage(
  1,
  "IKU 1 - Kelulusan Tepat Waktu",
  "Angka Efisiensi Edukasi (AEE) per jenjang program studi. Data bersumber dari PDDikti dan sistem akademik, diperbarui setiap tahun",
  [
    kartu([
      { label: "Rata-rata AEE", nilai: "87,7 %", ikon: "chart", progres: "87.7", keterangan: "Tingkat Pencapaian", tren: "naik" },
      { label: "Jenjang Terbaik", nilai: "D3", ikon: "award", warna: "teal", progres: "90.91", keterangan: "90,91%", tren: "naik" },
      { label: "Perlu Perhatian", nilai: "S1", ikon: "alert", warna: "merah", progres: "80", keterangan: "80,00%", tren: "turun" },
      { label: "Periode Update", nilai: "Tahunan", ikon: "calendar", keterangan: "Sumber : PDDikti, Siakad" },
    ]),
    tabelIku(legacy.iku1.headers, legacy.iku1.rows),
  ],
);

const iku2 = ikuPage(
  2,
  "IKU 2 - Kesiapan Lulusan",
  "Persentase Lulusan Pendidikan Tinggi dan Vokasi yang Langsung Bekerja / Melanjutkan Jenjang Pendidikan Berikutnya / Berwirausaha dalam Jangka Waktu 1 Tahun Setelah Kelulusan.",
  [
    kartu([
      { label: "Capaian IKU 2", nilai: "79%", ikon: "chart", badge: "+4.2%", progres: "79", keterangan: "Target Pencapaian Keseluruhan" },
      { label: "Lulusan Bekerja", nilai: "412", ikon: "briefcase", warna: "teal", keterangan: "90,91% · Pencapaian periode ini", tren: "naik" },
      { label: "Lanjutan Studi", nilai: "95", ikon: "graduation", warna: "teal", keterangan: "+12 mhs · Diterima jenjang lebih tinggi", tren: "naik" },
      { label: "Berwirausaha", nilai: "48", ikon: "star", warna: "teal", keterangan: "Aktif · Pendiri/freelancer aktif" },
    ]),
    ...legacy.iku2.programs.flatMap((program) => [
      bagian(`Program ${program.level}`),
      tabelIku(legacy.iku2.headers(program.level), legacy.iku2.buildRows(program.lanjutStudi), [
        `Total IKU 2 ${program.level}`,
        "",
        "",
        "Jumlah total n",
        "Nilai n tetap n",
        "((jumlah total n)/N) × 100%",
      ]),
    ]),
  ],
);

const iku3 = ikuPage(3, "IKU 3 - Aktivitas Mahasiswa", "Persentase mahasiswa D3, S1, S2, dan S3 yang berkegiatan atau meraih prestasi diluar perkuliahan.", [
  kartu([
    { label: "Capaian IKU 3", nilai: "79%", ikon: "chart", progres: String((79 / 80) * 100), keterangan: "/ 80% Target" },
    { label: "Kategori Kegiatan", nilai: "5", ikon: "grid", warna: "teal", keterangan: "Magang, Berdampak, Pertukaran, Riset, Prestasi" },
    { label: "Jenjang Tercakup", nilai: "4", ikon: "graduation", warna: "teal", keterangan: "D3 · S1 · S2 · S3" },
    { label: "Periode Update", nilai: "Tahunan", ikon: "calendar", keterangan: "Sumber: MBKM & PDDikti" },
  ]),
  bagian("Kriteria Magang atau Praktek Kerja"),
  tabelIku(legacy.iku3.headers, legacy.iku3.magangRows, legacy.iku3.magangTotal),
  bagian("Kriteria Program Mahasiswa Berdampak"),
  tabelIku(legacy.iku3.headers, legacy.iku3.berdampakRows, legacy.iku3.berdampakTotal),
  bagian("Kriteria Pertukaran Pelajar"),
  tabelIku(legacy.iku3.headers, legacy.iku3.pertukaranRows, legacy.iku3.pertukaranTotal),
  bagian("Kriteria Penelitian atau Riset"),
  tabelIku(legacy.iku3.headers, legacy.iku3.risetRows, legacy.iku3.risetTotal),
  bagian("Kriteria Prestasi Mahasiswa"),
  tabelIku(legacy.iku3.headers, legacy.iku3.prestasiRows, legacy.iku3.prestasiTotal),
]);

const iku4 = ikuPage(
  4,
  "IKU 4 - Rekognisi Dosen",
  "Jumlah dosen yang memperoleh rekognisi internasional melalui publikasi, penelitian, inovasi, karya seni, desain, atau preservasi budaya.",
  [
    kartu([
      { label: "Capaian IKU 4", nilai: "67%", ikon: "check-circle", progres: "67", keterangan: "Target Pencapaian Keseluruhan" },
      { label: "Kategori Rekognisi", nilai: "9", ikon: "award", warna: "teal", keterangan: "Publikasi hingga preservasi budaya" },
      { label: "Sumber Utama", nilai: "95", ikon: "document", warna: "teal", keterangan: "Diterima jenjang lebih tinggi" },
      { label: "Periode Update", nilai: "Tahunan", ikon: "calendar", keterangan: "Siklus pelaporan berkala" },
    ]),
    tabelIku(legacy.iku4.headers, legacy.iku4.rows),
  ],
);

const iku5 = ikuPage(5, "IKU 5 - Kemitraan", "Rasio luaran kerja sama perguruan tinggi dengan industri, start-up, dan lembaga mitra.", [
  kartu([
    { label: "Capaian IKU 5", nilai: "73%", ikon: "chart", progres: "73", keterangan: "Target Pencapaian Keseluruhan" },
    { label: "Total Luaran", nilai: "36", ikon: "archive", warna: "teal", keterangan: "Dari seluruh kategori kolaborasi" },
    { label: "Mitra Aktif", nilai: "3", ikon: "handshake", warna: "teal", keterangan: "Start-Up, Industri, Lembaga" },
    { label: "Periode Update", nilai: "Tahunan", ikon: "calendar", keterangan: "Siklus pelaporan berkala" },
  ]),
  tabelIku(legacy.iku5.headers, legacy.iku5.rows, ["Total Luaran", "", "36 luaran"]),
]);

const iku6 = ikuPage(
  6,
  "IKU 6 - Publikasi Ilmiah",
  "Persentase publikasi bereputasi internasional yang terindeks di Scopus atau Web of Science (WoS). Penilaian mempertimbangkan bobot kuartil jurnal serta bonus kolaborasi internasional.",
  [
    kartu([
      { label: "Capaian IKU 6", nilai: "73%", ikon: "chart", progres: "73", keterangan: "Tingkat Capaian · 80% Target" },
      { label: "Total Publikasi", nilai: "33", ikon: "document", warna: "teal", keterangan: "Artikel jurnal dan prosiding terindeks" },
      { label: "Total Nilai Bobot", nilai: "21,00", ikon: "gauge", warna: "teal", keterangan: "Nilai dasar sebelum bonus kolaborasi" },
      { label: "Bonus Kolaborasi", nilai: "+2,00", ikon: "globe", warna: "hijau-terang", keterangan: "Dari 8 Kolaborasi Internasional" },
    ]),
    tabelIku(legacy.iku6.headers, legacy.iku6.rows, ["Total", "", "33", "", "21,00", "8", "2,00"]),
  ],
);

const iku7 = ikuPage(
  7,
  "IKU 7 - Keberlanjutan SDGs",
  "Persentase keterlibatan perguruan tinggi dalam SDG 1 (Tanpa Kemiskinan), SDG 4 (Pendidikan Berkualitas), SDG 17 (Kemitraan), serta dua SDG lainnya sesuai dengan keunggulan institusi.",
  [
    kartu([
      { label: "Capaian IKU 7", nilai: "60%", ikon: "chart", progres: "60", keterangan: "Target Pencapaian Keseluruhan" },
      { label: "Total SDGs", nilai: "5", ikon: "globe", warna: "teal", keterangan: "3 Wajib · 2 Pilihan" },
      { label: "Total Kegiatan", nilai: "73", ikon: "checklist", warna: "teal", keterangan: "Seluruh program SDGs terintegrasi kurikulum" },
      { label: "Periode Update", nilai: "Tahunan", ikon: "calendar", keterangan: "Siklus pelaporan berkala" },
    ]),
    tabelIku(legacy.iku7.headers, legacy.iku7.rows),
  ],
);

const iku8 = ikuPage(8, "IKU 8 - Keterlibatan Kebijakan", "Jumlah dosen/peneliti yang terlibat dalam penyusunan kebijakan nasional, daerah, atau industri.", [
  kartu([
    { label: "Capaian IKU 8", nilai: "71%", ikon: "check-circle", progres: "71", keterangan: "Target Pencapaian Keseluruhan" },
    { label: "Total SDM Terlibat", nilai: "10", ikon: "users", warna: "teal", keterangan: "Dosen dan peneliti aktif" },
    { label: "Tingkat Kebijakan", nilai: "73", ikon: "building", warna: "teal", keterangan: "Nasional, Daerah, Industri" },
    { label: "Periode Update", nilai: "Tahunan", ikon: "calendar", keterangan: "Siklus pelaporan berkala" },
  ]),
  tabelIku(legacy.iku8.headers, legacy.iku8.rows),
]);

const iku9 = ikuPage(9, "IKU 9 - Kemandirian Pendapatan", "Persentase pendapatan nonpendidikan terhadap total pendapatan institusi.", [
  kartu([
    { label: "Capaian IKU 9", nilai: "84%", ikon: "check-circle", progres: "84", keterangan: "Target Pencapaian Keseluruhan" },
    { label: "Total pendapatan Non-UKT", nilai: "Rp. 1.275.000.000", ikon: "banknote", warna: "teal" },
    { label: "Sumber Terbesar", nilai: "Rp. 500.000.000", ikon: "star", warna: "teal", keterangan: "Hibah Penelitian Kemendikbud" },
    { label: "Kategori", nilai: "3", ikon: "grid", keterangan: "Riset · Kerjasama · Bisnis" },
  ]),
  tabelIku(legacy.iku9.headers, legacy.iku9.rows, legacy.iku9.totalRow),
]);

const iku10 = ikuPage(
  10,
  "IKU 10 - Zona Integritas (WBK/WBBM)",
  "Jumlah usulan Zona Integritas (WBK/WBBM). Mengukur komitmen unit kerja dan fakultas dalam membangun tata kelola yang bersih, transparan, dan akuntabel.",
  [
    kartu([
      { label: "Capaian IKU 10", nilai: "3", ikon: "check-circle" },
      { label: "Total Unit Mengusulkan", nilai: "5", ikon: "building", warna: "teal" },
      { label: "Jenis Usulan WBK", nilai: "4", ikon: "document", warna: "teal" },
      { label: "Jenis Usulan WBBM", nilai: "1", ikon: "document", warna: "teal" },
    ]),
    tabelIku(legacy.iku10.headers, legacy.iku10.rows, legacy.iku10.totalRow),
  ],
);

const iku11 = ikuPage(
  11,
  "IKU 11 - Akuntabilitas",
  "Opini WTP atas laporan keuangan perguruan tinggi, didukung penilaian SAKIP dan penanganan pelanggaran integritas akademik.",
  [
    kartu([
      { label: "Capaian IKU 11", nilai: "83%", ikon: "check-circle", progres: "83", keterangan: "Target Pencapaian Keseluruhan" },
      { label: "Opini Audit", nilai: "WTP", ikon: "award", warna: "teal" },
      { label: "Nilai SAKIP", nilai: "85", ikon: "gauge", warna: "teal" },
      { label: "Pelanggaran Ditangani", nilai: "3 Laporan", ikon: "alert", warna: "merah" },
    ]),
    bagian("WTP Atas Laporan Keuangan PT"),
    tabelIku(legacy.iku11.wtpHeaders, legacy.iku11.wtpRows),
    bagian("Penilaian SAKIP"),
    tabelIku(legacy.iku11.sakipHeaders, legacy.iku11.sakipRows),
    bagian("Laporan Pelanggaran Integritas Akademik"),
    tabelIku(legacy.iku11.pelanggaranHeaders, legacy.iku11.pelanggaranRows),
  ],
);

// ---------------------------------------------------------------- Mahasiswa

const mhsJumlah: SeedPage = {
  path: "/mahasiswa/jumlah",
  judul: "Jumlah Mahasiswa",
  blocks: [
    hero("Jumlah Mahasiswa", "Menampilkan jumlah mahasiswa, tren pertumbuhan, dan distribusi mahasiswa berdasarkan program studi serta status akademik."),
    kartu([
      { label: "Total Registrasi", nilai: "12,450", ikon: "users", progres: "100" },
      { label: "Aktif", nilai: "11,800", ikon: "user-check", progres: "95" },
      { label: "Cuti", nilai: "450", ikon: "clock", warna: "teal", progres: "4" },
      { label: "Non Aktif", nilai: "200", ikon: "user", warna: "abu", progres: "2" },
    ]),
    grafik("mhs-tren-status"),
    tabelDataset(
      "mahasiswa-prodi",
      [kol.tebal("Jurusan", "prodi"), { label: "Fakultas", key: "fakultas" }, kol.angka("Aktif", "aktif"), kol.angka("Cuti", "cuti"), kol.angka("Non Aktif", "non_aktif"), kol.angka("Total", "total")],
      { judul: "Distribusi Mahasiswa per Program Studi", total: "otomatis", cari: true },
    ),
  ],
};

const RASIO_WARNA: Record<string, Warna> = { "1:18": "merah", "1:12": "hijau", "1:9": "abu", "1:8": "abu" };

const mhsBaru: SeedPage = {
  path: "/mahasiswa/baru",
  judul: "Tren Penerimaan Mahasiswa Baru",
  blocks: [
    hero("Tren Penerimaan Mahasiswa Baru", "Menyajikan perkembangan jumlah mahasiswa baru sebagai indikator pertumbuhan institusi."),
    grafik("mhs-baru-tren"),
    tabel(
      ["Fakultas", kol.angka("Pendaftar"), kol.angka("Lulus"), kol.angka("Registrasi"), kol.badge("Rasio (1:X)", RASIO_WARNA)],
      legacy.mhsBaru.facultyRows.map((row) => [row.fakultas, angka(row.pendaftar), angka(row.lulus), angka(row.registrasi), row.rasio]),
      { judul: "Penerimaan per Fakultas", nomor: true },
    ),
  ],
};

const lulusan = legacy.mhsLulusan;
const mhsLulusan: SeedPage = {
  path: "/mahasiswa/lulusan",
  judul: "Tren Kelulusan",
  blocks: [
    hero("Tren Kelulusan", "Menampilkan data dan tren lulusan untuk mendukung evaluasi dan perencanaan akademik."),
    tabel(
      [kol.tebal("Jenjang Pendidikan"), ...lulusan.years.map((tahun) => kol.angka(tahun)), kol.angka("Total")],
      lulusan.pivotRows.map((row) => [row.jenjang, ...row.values.map(angka), angka(row.total)]),
      {
        judul: "Rincian Data Per Jenjang (5 Tahun Terakhir)",
        nomor: true,
        cari: true,
        total: "manual",
        barisTotal: ["Total", ...lulusan.columnTotals.map(angka), angka(lulusan.grandTotal)],
      },
    ),
    kartu(
      [
        { label: "Total Lulus Tepat Waktu (5 Tahun)", nilai: angka(jumlah(lulusan.tepatWaktu)), ikon: "graduation", badge: "+12.5% Thn/Thn" },
        { label: "Total Lulus Terlambat (5 Tahun)", nilai: angka(jumlah(lulusan.terlambat)), ikon: "clock", warna: "biru" },
      ],
      { kolom: "2" },
    ),
    grafik("lulusan-tren"),
    tabel(
      [kol.tebal("Program Studi"), "Fakultas", kol.tengah("Jenjang"), kol.angka("Tepat Waktu"), kol.angka("Terlambat"), kol.angka("Total Lulusan")],
      lulusan.programRows.map((row) => [row.prodi, row.fakultas, row.jenjang, row.tepat, row.terlambat, row.total]),
      { judul: "Rincian Data Per Program Studi (Tahun 2026)", nomor: true, cari: true },
    ),
  ],
};

const mhsSebaran: SeedPage = {
  path: "/mahasiswa/sebaran",
  judul: "Sebaran Mahasiswa",
  blocks: [
    hero("Sebaran Mahasiswa", "Menampilkan sebaran mahasiswa dari 38 provinsi sebagai gambaran jangkauan institusi."),
    peta({
      judul: "Sebaran Mahasiswa per Provinsi",
      keterangan:
        "Batas wilayah: “Indonesia GeoJSON & TopoJSON Maps (38 Provinces)” oleh denyherianto, CC BY 4.0. “Ibu Kota Nusantara” belum memiliki poligon batas tersendiri pada sumber data ini sehingga tidak diwarnai pada peta.",
      items: legacy.mhsSebaran.provinces.map((item) => ({ provinsi: item.name, nilai: String(item.value) })),
      tampilkanTabel: true,
      judulTabel: "38 Provinsi",
    }),
  ],
};

// ---------------------------------------------------------------- Dosen

const TOTAL_DOSEN = legacy.dosenStatistik.TOTAL_DOSEN;
const dosenStatistik: SeedPage = {
  path: "/dosen/statistik",
  judul: "Statistik Dosen",
  blocks: [
    hero("Statistik Dosen", "Menyajikan statistik dosen berdasarkan pendidikan, jabatan akademik, dan status kepegawaian.", "Tahun Akademik 2024/2025"),
    kartu([
      { label: "Total Dosen", nilai: "1.248", ikon: "users", badge: "2.4%", progres: "100" },
      { label: "Dosen Aktif", nilai: "1.173", ikon: "user-check", warna: "teal", progres: "94" },
      { label: "Sertifikasi Pendidik", nilai: "1.023", ikon: "award", progres: "82" },
      { label: "Rasio Dosen:Mahasiswa", nilai: "1:24", ikon: "swap", badge: "Ideal", progres: "100" },
    ]),
    grafik("dosen-fakultas"),
    progres(
      "Distribusi Pendidikan",
      [
        { label: "S3 (Doktor)", nilai: "374", persen: persen(374, TOTAL_DOSEN) },
        { label: "S2 (Magister)", nilai: "811", persen: persen(811, TOTAL_DOSEN), warna: "teal" },
        { label: "S1 (Sarjana)", nilai: "63", persen: persen(63, TOTAL_DOSEN), warna: "abu" },
      ],
      { deskripsi: `Dari total ${angka(TOTAL_DOSEN)} dosen` },
    ),
    progres(
      "Jabatan Akademik",
      [
        { label: "Guru Besar", nilai: "142", persen: persen(142, TOTAL_DOSEN) },
        { label: "Lektor Kepala", nilai: "386", persen: persen(386, TOTAL_DOSEN), warna: "teal" },
        { label: "Lektor", nilai: "413", persen: persen(413, TOTAL_DOSEN), warna: "hijau-terang" },
        { label: "Asisten Ahli", nilai: "307", persen: persen(307, TOTAL_DOSEN), warna: "abu" },
      ],
      { deskripsi: `Dari total ${angka(TOTAL_DOSEN)} dosen` },
    ),
    progres(
      "Status Kepegawaian",
      legacy.dosenStatistik.kepegawaian.map((item, index) => ({
        label: `${item.label} (${item.sublabel})`,
        nilai: angka(item.value),
        persen: persen(item.value, TOTAL_DOSEN),
        warna: index === 0 ? ("hijau" as const) : ("teal" as const),
      })),
      { gaya: "tumpuk" },
    ),
  ],
};

const dosenProfil: SeedPage = {
  path: "/dosen/profil",
  judul: "Jumlah Dosen",
  blocks: [
    hero("Jumlah Dosen", "Menyajikan data jumlah dosen sebagai gambaran sumber daya akademik institusi."),
    kartu([
      { label: "Total Dosen", nilai: "1,248", ikon: "users", progres: "100", keterangan: "Mencakup dosen tetap & tidak tetap" },
      { label: "Dosen Aktif", nilai: "1,173", ikon: "user-check", warna: "teal", progres: "94", keterangan: "94% dari total populasi dosen" },
      { label: "Sertifikasi Pendidik", nilai: "1,023", ikon: "award", warna: "merah", progres: "82", keterangan: "82% Serdos tersertifikasi" },
    ]),
    tabelDataset(
      DOSEN_DATASET_KEY,
      [
        kol.mono("NIDN", "nidn"),
        kol.tebal("Nama Dosen", "nama"),
        { label: "Fakultas", key: "fakultas" },
        { label: "Program Studi", key: "prodi" },
        { label: "Jabatan", key: "jabatan" },
        kol.badge("Status", { Aktif: "hijau", Cuti: "merah" }, "status"),
      ],
      {
        judul: "Daftar Dosen",
        nomor: true,
        cari: true,
        tautanLabel: "Lihat Profil",
        tautanPola: "/dosen/profil/{nidn}",
        keteranganBawah: "Data dosen diubah melalui menu Data › Data Dosen di panel admin.",
      },
    ),
  ],
};

// ---------------------------------------------------------------- Publikasi

const JENIS_PUBLIKASI: Record<string, Warna> = { Internasional: "hijau", Nasional: "biru", Prosiding: "kuning" };

const publikasi: SeedPage = {
  path: "/publikasi",
  judul: "Publikasi",
  blocks: [
    hero("Publikasi", "Menyajikan data publikasi sebagai indikator produktivitas dan kinerja akademik institusi."),
    kartu([
      { label: "Total Publikasi", nilai: "2.415", ikon: "document", keterangan: "12.5% vs tahun lalu", tren: "naik" },
      { label: "Jurnal Internasional", nilai: "1.102", ikon: "globe", progres: "45.6", keterangan: "45,6% dari total" },
      { label: "Jurnal Nasional", nilai: "854", ikon: "archive", warna: "merah", progres: "35.3", keterangan: "35,3% dari total" },
      { label: "Prosiding & Lainnya", nilai: "459", ikon: "folder-user", warna: "abu", progres: "19.1", keterangan: "19,1% dari total" },
    ]),
    grafik("publikasi-tren", "duapertiga"),
    progres("Kategori Publikasi", [
      ...legacy.publikasi.kategori.map((item) => ({ label: item.label, nilai: angka(item.value), persen: item.percent, warna: (item.highlight ? "hijau" : "abu") as Warna })),
      { label: "Sinta 1-2", nilai: "412", persen: 48, warna: "hijau" },
      { label: "Sinta 3-6", nilai: "442", persen: 52, warna: "abu" },
    ]),
    tabel(
      [kol.tebal("Judul"), "Penulis", kol.badge("Jenis", JENIS_PUBLIKASI), "Jurnal", kol.tengah("Tahun")],
      legacy.publikasi.publikasiTerbaru.map((row) => [row.judul, row.penulis, row.jenis, row.jurnal, row.tahun]),
      { judul: "Daftar Publikasi Terbaru", nomor: true, cari: true },
    ),
  ],
};

// ---------------------------------------------------------------- Tridharma

const PENELITIAN = "/tridharma/penelitian";
const MITRA = "/tridharma/mitra";

const penelitian: SeedPage = {
  path: PENELITIAN,
  judul: "Penelitian dan Pengabdian",
  blocks: [
    hero(
      "Penelitian dan Pengabdian",
      "Dashboard ini menyajikan informasi jumlah, tren, dan sebaran penelitian sebagai indikator produktivitas serta kontribusi ilmiah institusi.",
    ),
    kartu([
      { label: "Total Penelitian", nilai: "1.150", ikon: "chart-search", badge: "+4.2%", progres: "75" },
      { label: "Total Pengabdian", nilai: "840", ikon: "handshake", warna: "teal", progres: "60" },
      { label: "Dana Penelitian", nilai: "Rp 12,5 M", ikon: "banknote", progres: "85" },
      { label: "Dana Pengabdian", nilai: "Rp 4,8 M", ikon: "wallet", warna: "teal", progres: "45" },
    ]),
    grafik("penelitian-tren", "duapertiga"),
    progres(
      "Sumber Pendanaan",
      legacy.penelitian.sumberPendanaan.map((item, index) => ({
        label: item.label,
        nilai: `${item.percent}%`,
        persen: item.percent,
        warna: (["hijau", "hijau-muda", "teal"] as const)[index] ?? "hijau",
      })),
      { catatan: "Peningkatan pendanaan internal sebesar 12% tercatat dari alokasi dana efisiensi operasional tahun berjalan." },
    ),
    tabel(
      [kol.tebal("Judul Kegiatan"), "Ketua Pelaksana", "Jenis", "Sumber Dana", kol.badge("Status", { Selesai: "hijau", "On-Going": "biru", Verifikasi: "kuning" })],
      legacy.penelitian.kegiatanTerbaru.map((row) => [row.judul, row.ketua, row.jenis, row.sumberDana, row.status]),
      { judul: "Daftar Kegiatan Terbaru", nomor: true, cari: true },
    ),
    nav(undefined, `${PENELITIAN}/proposal-masuk`),
  ],
};

const TAHUN_PROPOSAL = ["2021", "2022", "2023", "2024", "2025", "2026"];
const tabelProposal = (judul: string, rows: { fakultas: string; values: number[] }[]) => {
  const totals = TAHUN_PROPOSAL.map((_, index) => jumlah(rows.map((row) => row.values[index])));
  return tabel(
    [kol.tebal("Fakultas"), ...TAHUN_PROPOSAL.map((tahun) => kol.angka(tahun)), kol.angka("Total")],
    rows.map((row) => [row.fakultas, ...row.values.map(angka), angka(jumlah(row.values))]),
    {
      judul,
      deskripsi: "Detail data per fakultas dan periode tahunan.",
      nomor: true,
      total: "manual",
      barisTotal: ["Total Keseluruhan", ...totals.map(angka), angka(jumlah(totals))],
    },
  );
};

const proposalMasuk: SeedPage = {
  path: `${PENELITIAN}/proposal-masuk`,
  judul: "Proposal Masuk",
  blocks: [
    hero("Penelitian dan Pengabdian", "Dashboard ini menyajikan informasi jumlah proposal masuk 5 tahun terakhir dan rincian per fakultas dalam periode tahunan."),
    grafik("proposal-masuk-tren"),
    tabelProposal("Data Jumlah Proposal Masuk", legacy.proposalMasuk.tableRows),
    nav(PENELITIAN, `${PENELITIAN}/proposal-didanai`),
  ],
};

const proposalDidanai: SeedPage = {
  path: `${PENELITIAN}/proposal-didanai`,
  judul: "Proposal Didanai",
  blocks: [
    hero(
      "Penelitian dan Pengabdian",
      "Dashboard ini menyajikan informasi jumlah proposal yang didanai selama 5 tahun terakhir serta sebaran per fakultas dalam periode tahunan serta perbandingan proposal masuk, kuota, dan proposal diterima.",
    ),
    grafik("proposal-didanai-tren"),
    tabelProposal("Data Jumlah Proposal Didanai", legacy.proposalDidanai.tableRows),
    grafik("proposal-rincian-tren", "setengah"),
    {
      ...tabel(
        [kol.tebal("Tahun"), kol.angka("Proposal Masuk"), kol.angka("Kuota Proposal"), kol.angka("Proposal Didanai")],
        legacy.proposalDidanai.rincian.map((row) => [row.tahun, angka(row.masuk), angka(row.kuota), angka(row.didanai)]),
        { judul: "Data Rincian Proposal (2021-2026)", deskripsi: "Rincian perbandingan kuota dan realisasi pendanaan tahunan." },
      ),
      lebar: "setengah",
    },
    nav(`${PENELITIAN}/proposal-masuk`),
  ],
};

const mitra: SeedPage = {
  path: MITRA,
  judul: "Mitra dan Kerjasama",
  blocks: [
    hero("Mitra dan Kerjasama", "Menyajikan data tren kerjasama selama 5 tahun terakhir."),
    kartu([
      { label: "Total Mitra", nilai: "156", ikon: "handshake", progres: "76" },
      { label: "Kerjasama Aktif", nilai: "240", ikon: "check-circle", warna: "teal", badge: "Sangat Baik", progres: "85" },
      { label: "Mitra Internasional", nilai: "42", ikon: "globe", warna: "hijau-terang", badge: "18 Negara", progres: "45" },
      { label: "Total MoA/MoU", nilai: "312", ikon: "archive", warna: "abu", badge: "Arsip Digital", progres: "92" },
    ]),
    grafik("kerjasama-tren", "duapertiga"),
    progres(
      "Kategori Mitra",
      legacy.mitra.kategoriMitra.map((item) => ({ label: item.label, nilai: `${item.percent}%`, persen: item.percent })),
    ),
    tabel(
      [kol.tebal("Nama Mitra"), "Jenis Kerjasama", kol.badge("Status", { Aktif: "hijau", Berakhir: "abu" }), "Masa Berlaku"],
      legacy.mitra.kerjasamaTerbaru.map((row) => [row.mitra, row.jenis, row.status, row.masaBerlaku]),
      { judul: "Daftar Kerjasama Terbaru", nomor: true, cari: true, keteranganBawah: "Menampilkan 4 dari 312 data kerjasama" },
    ),
    nav(undefined, `${MITRA}/dokumen`),
  ],
};

const mitraDokumen: SeedPage = {
  path: `${MITRA}/dokumen`,
  judul: "Dokumen Kerjasama",
  blocks: [
    hero(
      "Mitra dan Kerjasama",
      "Dashboard ini menyajikan informasi jumlah dokumen Memorandum of Understanding (MoU), Memorandum of Agreement (MoA), dan AI (Implementation Arrangement) selama 5 tahun terakhir",
    ),
    kartu([
      { label: "Total Kerja Sama", nilai: "1,586", ikon: "handshake", keterangan: "12.5% vs tahun lalu", tren: "naik" },
      { label: "MoU Aktif", nilai: "234", ikon: "building", warna: "teal", keterangan: "Menunggu verifikasi: 12" },
      { label: "MoA Aktif", nilai: "466", ikon: "star", warna: "ungu", keterangan: "Segera kadaluarsa: 5" },
    ]),
    grafik("dokumen-status"),
    grafik("kerjasama-fakultas"),
    tabel(
      [
        kol.tebal("Nama Mitra"),
        "Fakultas",
        kol.badge("Jenis", { MOU: "hijau", MOA: "ungu", IA: "teal" }),
        kol.badge("Status", { Aktif: "hijau", Kadaluarsa: "merah", Perpanjangan: "kuning" }),
        "Masa Berlaku",
      ],
      legacy.mitraDokumen.rincian.map((row) => [row.mitra, row.fakultas, row.jenis, row.status, row.masaBerlaku]),
      { judul: "Data Rincian Kerja Sama", nomor: true, cari: true, keteranganBawah: "Menampilkan 4 dari 1,586 entri" },
    ),
    nav(MITRA),
  ],
};

// ---------------------------------------------------------------- Tata Kelola

const keuangan: SeedPage = {
  path: "/tata-kelola/keuangan",
  judul: "Keuangan",
  blocks: [
    hero(
      "Keuangan",
      "Dashboard ini menyajikan informasi pendapatan, realisasi anggaran, efisiensi anggaran, sebaran sumber pendapatan, serta kondisi kesehatan finansial.",
    ),
    kartu([
      { label: "Total Pendapatan", nilai: "Rp 450M", ikon: "banknote" },
      { label: "Pendapatan UKT", nilai: "Rp 280M", ikon: "wallet", progres: "85", keterangan: "Target Tercapai 85%" },
      { label: "Pendapatan Non-UKT", nilai: "Rp 170M", ikon: "chart", warna: "merah", progres: "70", keterangan: "Target Tercapai 70%" },
      { label: "Efisiensi Anggaran", nilai: "92%", ikon: "gauge", badge: "Sangat Baik" },
    ]),
    grafik("sebaran-pendapatan", "sepertiga"),
    progres(
      "Realisasi Anggaran per Unit",
      legacy.keuangan.realisasiUnit.map((item) => ({ label: item.unit, nilai: `${item.terpakai}% terpakai`, persen: item.terpakai })),
      { lebar: "duapertiga", deskripsi: "Perbandingan Alokasi vs Penggunaan Aktual" },
    ),
    daftarStatus(
      "Status Kesehatan Finansial",
      legacy.keuangan.kesehatanFinansial.map((item) => ({ judul: item.judul, keterangan: item.keterangan, status: item.aman ? "baik" : "peringatan" })),
      "penuh",
    ),
    catatan("Catatan Auditor: Seluruh data keuangan telah divalidasi oleh Kantor Audit Internal per tanggal 15 Oktober 2025."),
  ],
};

const STATUS_USULAN: Record<string, Warna> = {
  "Diajukan ke KemenPAN-RB": "biru",
  "Verifikasi Internal TPI": "kuning",
  "Perbaikan Dokumen": "merah",
  Diterima: "hijau",
};

const integritas: SeedPage = {
  path: "/tata-kelola/integritas",
  judul: "Integritas",
  blocks: [
    hero(
      "Integritas",
      "Dashboard ini menyajikan informasi usulan Zona Integritas, progres verifikasi TPI, capaian WBK/WBBM, serta status pengajuan setiap unit kerja secara berkala.",
    ),
    kartu([
      { label: "Total Usulan", nilai: "24", ikon: "document", progres: "100", keterangan: "Terakumulasi dari seluruh unit kerja" },
      { label: "Unit Terverifikasi TPI", nilai: "16", ikon: "shield-check", warna: "teal", progres: "66", keterangan: "66% Progress verifikasi internal" },
      { label: "Unit Lolos WBK/WBBM", nilai: "08", ikon: "award", warna: "hijau-terang", progres: "33", keterangan: "+2 dari periode sebelumnya", tren: "naik" },
    ]),
    tabel(
      [kol.tebal("Fakultas / Unit Kerja"), "Lokasi", kol.badge("Kategori Pengajuan", { WBK: "biru", WBBM: "hijau" }), kol.badge("Status Posisi Saat Ini", STATUS_USULAN), "Tanggal Update"],
      legacy.integritas.usulan.map((row) => [row.unit, row.lokasi, row.kategori, row.status, row.tanggal]),
      { judul: "Tabel Tracking Usulan", nomor: true, cari: true },
    ),
    sorotan([
      { judul: "Sinergi Anti-Korupsi", teks: "Membangun lingkungan kampus yang transparan dan akuntabel.", gambar: "/tata-kelola/sinergi-anti-korupsi.jpg", gaya: "gambar" },
      {
        judul: "Komitmen Integritas",
        teks: "Setiap data yang masuk telah melalui proses verifikasi berlapis oleh Tim Penilai Internal (TPI) untuk menjamin kualitas pengajuan predikat Zona Integritas.",
        gambar: "",
        gaya: "hijau",
      },
    ]),
  ],
};

const akuntabilitas: SeedPage = {
  path: "/tata-kelola/akuntabilitas",
  judul: "Akuntabilitas",
  blocks: [
    hero(
      "Akuntabilitas",
      "Dashboard ini menyajikan informasi kinerja penanganan laporan, capaian predikat SAKIP, tren laporan Sistem Anjani, serta aktivitas penyelesaian laporan.",
    ),
    kartu(
      [
        { label: "Total Laporan Masuk", nilai: "124", ikon: "archive", progres: "85", keterangan: "+12% dibanding bulan lalu", tren: "naik" },
        { label: "Laporan Selesai", nilai: "112", ikon: "check-circle", warna: "teal", progres: "90.3", keterangan: "90.3% Tingkat penyelesaian" },
        { label: "Rata-rata Penanganan", nilai: "4.2", satuan: "Hari", ikon: "clock", warna: "merah", progres: "65", keterangan: "-0.5 Hari efisiensi waktu", tren: "turun" },
      ],
      { kolom: "3" },
    ),
    predikat({
      judul: "Predikat SAKIP",
      badge: "Tahun 2026",
      huruf: "A",
      skor: "Score: 85.12",
      aktif: "A",
      kutipan: "Universitas telah mempertahankan predikat ‘A’ dengan peningkatan efisiensi penggunaan anggaran sebesar 4.2% dibanding tahun sebelumnya.",
    }),
    grafik("anjani-tren", "duapertiga"),
    tabel(
      [kol.tebal("Jenis Laporan"), kol.mono("Kode"), "Fakultas", "Tanggal", kol.badge("Status", { Selesai: "hijau", Investigasi: "kuning", Tertunda: "merah" })],
      legacy.akuntabilitas.logLaporan.map((row) => [row.jenis, row.kode, row.fakultas, row.tanggal, row.status]),
      { judul: "Log Aktivitas Penanganan Laporan", nomor: true, cari: true },
    ),
  ],
};

export const PAGES: SeedPage[] = [
  beranda,
  programStudi,
  ikuIndex,
  iku1,
  iku2,
  iku3,
  iku4,
  iku5,
  iku6,
  iku7,
  iku8,
  iku9,
  iku10,
  iku11,
  mhsJumlah,
  mhsBaru,
  mhsLulusan,
  mhsSebaran,
  dosenProfil,
  dosenStatistik,
  publikasi,
  penelitian,
  proposalMasuk,
  proposalDidanai,
  mitra,
  mitraDokumen,
  keuangan,
  integritas,
  akuntabilitas,
];

// ---------------------------------------------------------------- Menu sidebar

export interface SeedMenu {
  label: string;
  ikon: string;
  path: string | null;
  children?: { label: string; path: string }[];
}

export const MENU: SeedMenu[] = [
  { label: "Beranda", ikon: "dashboard", path: "/" },
  { label: "Indikator Kinerja Utama", ikon: "kpi", path: IKU },
  {
    label: "Mahasiswa",
    ikon: "mahasiswa",
    path: null,
    children: [
      { label: "Jumlah Mahasiswa", path: "/mahasiswa/jumlah" },
      { label: "Mahasiswa Baru", path: "/mahasiswa/baru" },
      { label: "Lulusan", path: "/mahasiswa/lulusan" },
      { label: "Sebaran Mahasiswa", path: "/mahasiswa/sebaran" },
    ],
  },
  {
    label: "Dosen",
    ikon: "dosen",
    path: null,
    children: [
      { label: "Profil Dosen", path: "/dosen/profil" },
      { label: "Statistik Dosen", path: "/dosen/statistik" },
    ],
  },
  { label: "Publikasi", ikon: "publikasi", path: "/publikasi" },
  {
    label: "Tridharma",
    ikon: "tridharma",
    path: null,
    children: [
      { label: "Penelitian & Pengabdian", path: PENELITIAN },
      { label: "Mitra & Kerjasama", path: MITRA },
    ],
  },
  {
    label: "Tata Kelola",
    ikon: "tatakelola",
    path: null,
    children: [
      { label: "Keuangan", path: "/tata-kelola/keuangan" },
      { label: "Integritas", path: "/tata-kelola/integritas" },
      { label: "Akuntabilitas", path: "/tata-kelola/akuntabilitas" },
    ],
  },
];
