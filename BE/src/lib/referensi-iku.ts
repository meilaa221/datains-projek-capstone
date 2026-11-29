import type { PrismaClient } from "@/generated/prisma/client";
import type { DatasetColumn, DatasetRowData } from "@/lib/charts/types";

// Referensi IKU bawaan Datains: isi Buku Panduan IKU (teks sasaran/indikator/uraian) dan konstanta
// aturan Kementerian (AEE ideal, masa studi). Sama untuk semua kampus, jadi tidak diambil dari sistem
// kampus dan tidak diketik admin. Bila aturan berubah, ubah isi di sini lalu naikkan VERSI_REFERENSI_IKU;
// saat Datains diperbarui, dataset di database ikut diganti (lihat scripts/pasang-referensi.ts).
//
// Dipakai lewat "Gabungkan dengan dataset lain" di Pembuat Grafik, mis. AEE per jenjang (SIAKAD)
// digabung dengan baris IKU 1 di sini berdasarkan kolom jenjang.

export const REFERENSI_IKU_KEY = "referensi-iku";
export const VERSI_REFERENSI_IKU = 6;
export const NAMA_REFERENSI_IKU = "Referensi IKU (bawaan Datains)";

const dim = (key: string, label: string): DatasetColumn => ({ key, label, tipe: "dimensi" });
const ukur = (key: string, label: string): DatasetColumn => ({ key, label, tipe: "ukuran" });

export const KOLOM_REFERENSI_IKU: DatasetColumn[] = [
  dim("kode_iku", "Kode IKU"),
  /** Untuk menyaring satu tabel: "IKU 1", "IKU 2 D3", "IKU 2 S1", ... */
  dim("kelompok", "Kelompok"),
  dim("jenjang", "Jenjang"),
  dim("status", "Status Lulusan"),
  dim("kriteria", "Kriteria"),
  /** IKU 3: kategori kegiatan, sama dengan isi kolom kategori aktivitas MBKM di SIAKAD (atau "Prestasi"). */
  dim("kategori", "Kategori Kegiatan"),
  /** Nama pendek kategori untuk kartu, mis. "Publikasi". */
  dim("label_singkat", "Label Singkat"),
  /** Satuan luaran untuk ditulis di tabel, mis. "artikel" (IKU 5). */
  dim("satuan", "Satuan"),
  /** IKU 6: syarat baris publikasi yang termasuk jenis ini, disisipkan ke rumus lewat @!syarat. */
  dim("syarat", "Syarat Rumus"),
  ukur("bobot", "Bobot"),
  ukur("bonus_kolaborasi", "Bonus per Kolaborasi Internasional"),
  /** Target jumlah yang disyaratkan, mis. IKU 7: 5 SDG (3 wajib + 2 pilihan). */
  ukur("target", "Target"),
  dim("sasaran", "Sasaran"),
  dim("indikator", "Indikator"),
  dim("uraian_penjelasan", "Uraian Penjelasan"),
  dim("ukuran_kuantitatif", "Ukuran Kuantitatif"),
  dim("sumber_data", "Sumber Data"),
  dim("keterangan_lanjut", "Keterangan Lanjut"),
  dim("periode_update", "Periode Update"),
  ukur("masa_studi_tahun", "Masa Studi Normal (tahun)"),
  ukur("batas_tepat_waktu_bulan", "Batas Lulus Tepat Waktu (bulan)"),
  ukur("aee_ideal", "AEE Ideal (%)"),
];

/** IKU 1 per jenjang. AEE ideal = 100% ÷ masa studi normal, dibulatkan seperti di buku panduan. */
const JENJANG_IKU1: { jenjang: string; nama: string; tahun: number; ideal: number }[] = [
  { jenjang: "D3", nama: "Diploma Tiga", tahun: 3, ideal: 33 },
  { jenjang: "D4", nama: "Sarjana Terapan", tahun: 4, ideal: 25 },
  { jenjang: "S1", nama: "Sarjana", tahun: 4, ideal: 25 },
  { jenjang: "S2", nama: "Magister", tahun: 2, ideal: 50 },
  { jenjang: "S3", nama: "Doktor", tahun: 3, ideal: 33 },
];

/**
 * IKU 2: kriteria lulusan "siap" per jenjang, ditampilkan semua walau jumlahnya 0. Nilai status & kriteria
 * harus sama dengan isian tracer study kampus (kolom status & kriteria) agar bisa dihitung.
 */
const LANJUT_STUDI: Record<string, string[]> = {
  D3: ["D4/S1 Terapan", "S1 Akademik"],
  D4: ["S2 Dalam Negeri", "S2 Luar Negeri"],
  S1: ["S2 Dalam Negeri", "S2 Luar Negeri"],
  S2: ["S3 Dalam Negeri", "S3 Luar Negeri"],
  S3: [],
};
const KRITERIA_IKU2: DatasetRowData[] = Object.entries(LANJUT_STUDI).flatMap(([jenjang, lanjut]) =>
  [
    ...["Perusahaan Swasta", "Perusahaan Nirlaba", "Organisasi Multilateral", "Pemerintah/BUMN/BUMD"].map((kriteria) => ["Bekerja", kriteria]),
    ...lanjut.map((kriteria) => ["Melanjutkan Studi", kriteria]),
    ...["Pendiri/Co-Founder", "Freelancer"].map((kriteria) => ["Berwirausaha", kriteria]),
  ].map(([status, kriteria]) => ({ kode_iku: "IKU 2", kelompok: `IKU 2 ${jenjang}`, jenjang, status, kriteria, periode_update: "Tahunan" })),
);

/** IKU 3: lima kriteria kegiatan, masing-masing per jenjang (tabel "Kriteria …" di halaman IKU 3). */
const NAMA_JENJANG = ["D3", "D4", "S1", "S2", "S3"];
const KEGIATAN_IKU3: {
  kelompok: string;
  kategori: string;
  indikator: string;
  sasaran: string;
  uraian: (jenjang: string) => string;
  ukuran: (jenjang: string) => string;
  sumber: string;
  keterangan: string;
}[] = [
  {
    kelompok: "IKU 3 Magang",
    kategori: "Magang/Praktik Kerja",
    indikator: "Magang atau Praktik Kerja",
    sasaran: "Meningkatkan pengalaman kerja mahasiswa",
    uraian: (j) => `Mahasiswa ${j} mengikuti magang pada perusahaan swasta, startup, UMKM, organisasi nirlaba, pemerintah, BUMN/BUMD, atau organisasi multilateral.`,
    ukuran: (j) => `Jumlah mahasiswa ${j} magang`,
    sumber: "MBKM, PDDIKTI",
    keterangan: "Mendapat pengakuan SKS dan dosen pembimbing",
  },
  {
    kelompok: "IKU 3 Berdampak",
    kategori: "Proyek Mahasiswa Berdampak",
    indikator: "Program Mahasiswa Berdampak",
    sasaran: "Meningkatkan kontribusi sosial mahasiswa",
    uraian: (j) => `Mahasiswa ${j} mengikuti program sosial, pengabdian masyarakat, pemberdayaan ekonomi rakyat, atau pembangunan infrastruktur masyarakat.`,
    ukuran: (j) => `Jumlah mahasiswa ${j} peserta program`,
    sumber: "MBKM, PDDIKTI",
    keterangan: "Mendapat pengakuan SKS",
  },
  {
    kelompok: "IKU 3 Pertukaran",
    kategori: "Pertukaran Pelajar",
    indikator: "Pertukaran Pelajar",
    sasaran: "Meningkatkan mobilitas akademik mahasiswa",
    uraian: (j) => `Mahasiswa ${j} mengikuti perkuliahan di perguruan tinggi lain dalam atau luar negeri.`,
    ukuran: (j) => `Jumlah mahasiswa ${j} peserta pertukaran`,
    sumber: "Sistem Akademik, MBKM",
    keterangan: "Berdasarkan kerja sama perguruan tinggi",
  },
  {
    kelompok: "IKU 3 Riset",
    kategori: "Penelitian/Riset",
    indikator: "Penelitian atau Riset",
    sasaran: "Meningkatkan keterlibatan penelitian mahasiswa",
    uraian: (j) => `Mahasiswa ${j} melakukan penelitian bersama dosen, lembaga riset, industri, atau pemerintah.`,
    ukuran: (j) => `Jumlah mahasiswa ${j} penelitian`,
    sumber: "LPPM, MBKM",
    keterangan: "Mendapat pengakuan SKS",
  },
  {
    kelompok: "IKU 3 Prestasi",
    kategori: "Prestasi",
    indikator: "Prestasi Mahasiswa",
    sasaran: "Meningkatkan prestasi mahasiswa",
    uraian: (j) => `Mahasiswa ${j} meraih prestasi minimal tingkat provinsi, nasional, atau internasional.`,
    ukuran: (j) => `Jumlah mahasiswa ${j} berprestasi`,
    sumber: "Sistem Kemahasiswaan",
    keterangan: "Dibuktikan sertifikat yang divalidasi prodi",
  },
];
const KRITERIA_IKU3: DatasetRowData[] = KEGIATAN_IKU3.flatMap((kegiatan) =>
  NAMA_JENJANG.map((jenjang) => ({
    kode_iku: "IKU 3",
    kelompok: kegiatan.kelompok,
    jenjang,
    kategori: kegiatan.kategori,
    sasaran: `${kegiatan.sasaran} ${jenjang}`,
    indikator: `${kegiatan.indikator} ${jenjang}`,
    uraian_penjelasan: kegiatan.uraian(jenjang),
    ukuran_kuantitatif: kegiatan.ukuran(jenjang),
    sumber_data: kegiatan.sumber,
    keterangan_lanjut: kegiatan.keterangan,
    periode_update: "Tahunan",
  })),
);

/**
 * IKU 4: sembilan kategori rekognisi internasional dosen. Nilai `kategori` harus sama dengan isian kolom
 * kategori di data rekognisi dosen (LPPM) agar bisa dihitung.
 */
const KATEGORI_IKU4: DatasetRowData[] = [
  ["Publikasi/buku/chapter internasional", "Publikasi", "Peningkatan rekognisi internasional dosen melalui publikasi ilmiah", "Jurnal ilmiah, buku akademik, dan chapter dalam buku akademik", "Publikasi terindeks lembaga global bereputasi, dipresentasikan pada konferensi internasional, atau diterbitkan pada media dengan pembaca internasional", "Scopus, WoS, SINTA, LPPM", "Dibuktikan dengan artikel, prosiding, atau sertifikat seminar internasional"],
  ["Karya rujukan (handbook, textbook, monograf)", "Karya Rujukan", "Peningkatan kontribusi akademik global dosen", "Karya rujukan (handbook, guideline, manual, textbook, monograf, ensiklopedia, kamus)", "Diterbitkan penerbit internasional dan digunakan komunitas akademik internasional", "LPPM, Fakultas", "Memiliki ISBN dan bukti penggunaan internasional"],
  ["Studi kasus dipakai PT luar negeri", "Studi Kasus", "Peningkatan rekognisi melalui pembelajaran global", "Studi Kasus", "Digunakan sebagai bahan pembelajaran atau penelitian pada perguruan tinggi luar negeri", "Fakultas, LPPM", "Dibuktikan dengan surat penggunaan atau kerja sama akademik"],
  ["Laporan penelitian diterapkan mitra", "Laporan Penelitian", "Peningkatan implementasi hasil penelitian", "Laporan penelitian untuk mitra", "Penelitian diterapkan oleh lembaga pemerintah, perusahaan, organisasi internasional atau multilateral", "LPPM, Mitra", "Terdapat bukti implementasi hasil penelitian"],
  ["Produk/prototipe diadopsi internasional", "Produk/Prototipe", "Peningkatan hilirisasi hasil riset", "Produk fisik, digital, dan algoritme (termasuk prototipe)", "Mendapat penghargaan internasional, digunakan institusi asing, atau memiliki kemitraan internasional", "HKI, LPPM", "Produk telah digunakan atau diadopsi pihak luar negeri"],
  ["Invensi bersama mitra internasional", "Invensi", "Peningkatan inovasi melalui kolaborasi internasional", "Pengembangan invensi dengan mitra", "Invensi dikembangkan bersama mitra internasional atau multinasional", "LPPM, Kerja Sama", "Terdapat dokumen kerja sama dan luaran bersama"],
  ["Karya seni internasional", "Karya Seni", "Peningkatan rekognisi internasional bidang seni", "Visual, audio, audio-visual, pertunjukan (performance)", "Karya dipamerkan, dipertunjukkan, atau memperoleh penghargaan internasional", "Fakultas, LPPM", "Terdapat katalog pameran, festival, atau penghargaan internasional"],
  ["Karya desain internasional", "Karya Desain", "Peningkatan rekognisi internasional bidang desain", "Desain konsep, desain produk, desain komunikasi visual, desain arsitektur, desain kriya", "Karya tercantum pada katalog internasional, dipamerkan, atau memperoleh penghargaan internasional", "Fakultas, HKI", "Dibuktikan dengan katalog atau sertifikat penghargaan"],
  ["Preservasi budaya diakui internasional", "Preservasi Budaya", "Peningkatan pelestarian budaya yang diakui internasional", "Karya preservasi (contoh: modernisasi seni tari daerah)", "Mendapat pendanaan internasional, ditampilkan pada festival internasional, atau memperoleh penghargaan internasional", "Fakultas, LPPM", "Dibuktikan dengan dokumentasi kegiatan dan penghargaan"],
].map(([kategori, label_singkat, sasaran, indikator, uraian_penjelasan, sumber_data, keterangan_lanjut]) => ({
  kode_iku: "IKU 4",
  kelompok: "IKU 4 Rekognisi",
  jenjang: "Semua",
  kategori,
  label_singkat,
  sasaran,
  indikator,
  uraian_penjelasan,
  ukuran_kuantitatif: "Jumlah dosen dengan rekognisi internasional",
  sumber_data,
  keterangan_lanjut,
  periode_update: "Tahunan",
}));

/**
 * IKU 5: jenis luaran kerja sama. Nilai `kategori` harus sama dengan isian jenis luaran di data Kantor
 * Kerja Sama agar bisa dihitung.
 */
const LUARAN_IKU5: DatasetRowData[] = [
  ["Jurnal ilmiah", "Jurnal ilmiah hasil kolaborasi", "artikel"],
  ["Buku akademik", "Buku akademik hasil kolaborasi", "buku"],
  ["Chapter buku akademik", "Chapter dalam buku akademik hasil kolaborasi", "chapter"],
  ["Handbook", "Handbook hasil kolaborasi", "handbook"],
  ["Guideline/Pedoman", "Guideline/Pedoman hasil kolaborasi", "dokumen"],
  ["Manual", "Manual hasil kolaborasi", "manual"],
  ["Textbook", "Textbook hasil kolaborasi", "buku"],
  ["Monograf", "Monograf hasil kolaborasi", "monograf"],
  ["Ensiklopedia", "Ensiklopedia hasil kolaborasi", "ensiklopedia"],
  ["Kamus", "Kamus hasil kolaborasi", "kamus"],
  ["Studi kasus", "Studi kasus kolaborasi", "studi kasus"],
  ["Produk fisik", "Produk fisik hasil kolaborasi", "produk"],
  ["Produk digital", "Produk digital hasil kolaborasi", "aplikasi/sistem"],
  ["Algoritme", "Algoritme hasil kolaborasi", "algoritme"],
  ["Prototipe", "Prototipe hasil kolaborasi", "prototipe"],
  ["Invensi bersama mitra", "Pengembangan invensi dengan mitra", "invensi"],
  ["Karya visual", "Karya visual hasil kolaborasi", "karya"],
  ["Karya audio", "Karya audio hasil kolaborasi", "karya"],
  ["Karya audiovisual", "Karya audiovisual hasil kolaborasi", "karya"],
  ["Karya pertunjukan", "Karya pertunjukan (performance) hasil kolaborasi", "pertunjukan"],
].map(([kategori, indikator, satuan]) => ({
  kode_iku: "IKU 5",
  kelompok: "IKU 5 Luaran",
  jenjang: "Semua",
  kategori,
  indikator,
  satuan,
  periode_update: "Tahunan",
}));

/**
 * IKU 6: jenis publikasi bereputasi internasional, bobotnya, dan bonus kolaborasi internasional per publikasi.
 * `syarat` memakai kolom data publikasi SIMPEG (kuartil_scopus, jenis).
 */
const PUBLIKASI_IKU6: DatasetRowData[] = [
  ["Artikel Jurnal Q1", 'kuartil_scopus = "Q1"', 1],
  ["Artikel Jurnal Q2", 'kuartil_scopus = "Q2"', 0.75],
  ["Artikel Jurnal Q3", 'kuartil_scopus = "Q3"', 0.5],
  ["Artikel Jurnal Q4", 'kuartil_scopus = "Q4"', 0.25],
  ["Prosiding Internasional Scopus/WoS", 'jenis = "Prosiding Internasional Bereputasi"', 0.25],
].map(([indikator, syarat, bobot]) => ({
  kode_iku: "IKU 6",
  kelompok: "IKU 6 Publikasi",
  jenjang: "Semua",
  indikator,
  syarat,
  bobot,
  bonus_kolaborasi: 0.25,
  periode_update: "Tahunan",
}));

/**
 * IKU 7: 17 SDGs. SDG 1, 4, dan 17 wajib; dua SDG lain dipilih kampus sesuai keunggulannya. Nilai `kategori`
 * harus sama dengan isian kolom SDG di data kegiatan SDGs (mis. "SDG 4 – Pendidikan Berkualitas").
 */
const SDG_IKU7: DatasetRowData[] = (
  [
    [1, "Tanpa Kemiskinan", "No Poverty", "Beasiswa mahasiswa kurang mampu, KIP Kuliah, pemberdayaan UMKM desa, pelatihan peningkatan pendapatan masyarakat"],
    [4, "Pendidikan Berkualitas", "Quality Education", "Pengembangan kurikulum, MBKM, pelatihan guru, literasi digital, penelitian pendidikan, penyediaan akses belajar"],
    [17, "Kemitraan untuk Mencapai Tujuan", "Partnerships for the Goals", "MoU/MoA dengan industri, pemerintah, sekolah, universitas luar negeri, program kolaborasi riset"],
    [2, "Tanpa Kelaparan", "Zero Hunger", "Riset ketahanan pangan, pendampingan petani, program gizi masyarakat, pengembangan pertanian berkelanjutan"],
    [3, "Kehidupan Sehat dan Sejahtera", "Good Health and Well-being", "Penelitian kesehatan, program pencegahan stunting, pemeriksaan kesehatan masyarakat, kampanye kesehatan mental"],
    [5, "Kesetaraan Gender", "Gender Equality", "Kajian gender, pusat layanan pencegahan kekerasan seksual, pemberdayaan perempuan"],
    [6, "Air Bersih dan Sanitasi Layak", "Clean Water and Sanitation", "Penyediaan air bersih desa, edukasi sanitasi, riset pengolahan air"],
    [7, "Energi Bersih dan Terjangkau", "Affordable and Clean Energy", "Riset energi terbarukan, panel surya kampus/desa, efisiensi energi"],
    [8, "Pekerjaan Layak dan Pertumbuhan Ekonomi", "Decent Work and Economic Growth", "Inkubator bisnis, pelatihan kewirausahaan, pendampingan UMKM, program magang industri"],
    [9, "Industri, Inovasi dan Infrastruktur", "Industry, Innovation and Infrastructure", "Hilirisasi riset, teaching factory, pengembangan teknologi tepat guna"],
    [10, "Berkurangnya Kesenjangan", "Reduced Inequalities", "Layanan mahasiswa disabilitas, afirmasi daerah 3T, program inklusi sosial"],
    [11, "Kota dan Permukiman yang Berkelanjutan", "Sustainable Cities and Communities", "Kajian tata kota, smart city, mitigasi bencana, pelestarian cagar budaya"],
    [12, "Konsumsi dan Produksi yang Bertanggung Jawab", "Responsible Consumption and Production", "Pengelolaan sampah kampus, bank sampah, ekonomi sirkular"],
    [13, "Penanganan Perubahan Iklim", "Climate Action", "Riset iklim, penghijauan, kampus rendah emisi, edukasi adaptasi iklim"],
    [14, "Ekosistem Lautan", "Life Below Water", "Konservasi pesisir, riset kelautan, pemberdayaan nelayan"],
    [15, "Ekosistem Daratan", "Life on Land", "Konservasi hutan dan keanekaragaman hayati, rehabilitasi lahan"],
    [16, "Perdamaian, Keadilan dan Kelembagaan yang Tangguh", "Peace, Justice and Strong Institutions", "Klinik/bantuan hukum, kajian antikorupsi, penguatan tata kelola desa"],
  ] as [number, string, string, string][]
).map(([nomor, nama, inggris, contoh]) => ({
  kode_iku: "IKU 7",
  kelompok: "IKU 7 SDG",
  jenjang: "Semua",
  status: [1, 4, 17].includes(nomor) ? "Wajib" : "Pilihan",
  kategori: `SDG ${nomor} – ${nama}`,
  indikator: `SDG ${nomor} – ${nama} (${inggris})`,
  uraian_penjelasan: contoh,
  periode_update: "Tahunan",
}));

const IKU_LAIN: Omit<DatasetRowData, "jenjang">[] = [
  {
    kode_iku: "IKU 2",
    sasaran: "Meningkatnya kualitas lulusan pendidikan tinggi",
    indikator: "Persentase lulusan yang bekerja, melanjutkan studi, atau berwirausaha",
    uraian_penjelasan: "Lulusan yang dalam satu tahun setelah lulus bekerja, melanjutkan studi, atau berwirausaha dibanding seluruh lulusan yang dilacak.",
    ukuran_kuantitatif: "Jumlah lulusan bekerja, melanjutkan studi, dan berwirausaha",
    sumber_data: "Tracer Study (Pusat Karier)",
  },
  {
    kode_iku: "IKU 3",
    sasaran: "Meningkatnya pengalaman belajar mahasiswa di luar program studi",
    indikator: "Persentase mahasiswa yang berkegiatan di luar program studi atau meraih prestasi",
    uraian_penjelasan: "Mahasiswa yang mengikuti kegiatan pembelajaran di luar program studi (MBKM) atau meraih prestasi dibanding total mahasiswa aktif.",
    ukuran_kuantitatif: "Jumlah mahasiswa berkegiatan di luar program studi / berprestasi",
    sumber_data: "Sistem Akademik, Bagian Kemahasiswaan",
  },
  {
    kode_iku: "IKU 4",
    sasaran: "Meningkatnya kualitas dosen pendidikan tinggi",
    indikator: "Persentase dosen yang mendapat rekognisi internasional",
    uraian_penjelasan: "Dosen tetap yang karyanya mendapat rekognisi internasional dibanding total dosen tetap.",
    ukuran_kuantitatif: "Jumlah dosen dengan rekognisi internasional",
    sumber_data: "LPPM",
  },
  {
    kode_iku: "IKU 5",
    sasaran: "Meningkatnya kerja sama dan hilirisasi luaran perguruan tinggi",
    indikator: "Jumlah luaran kerja sama per dosen",
    uraian_penjelasan: "Luaran kerja sama dengan mitra (produk, layanan, kebijakan, dan sejenisnya) dibanding total dosen tetap.",
    ukuran_kuantitatif: "Jumlah luaran kerja sama",
    sumber_data: "Kantor Kerja Sama",
  },
  {
    kode_iku: "IKU 6",
    sasaran: "Meningkatnya kualitas dan dampak penelitian",
    indikator: "Publikasi bereputasi internasional per dosen",
    uraian_penjelasan: "Nilai bobot publikasi bereputasi internasional (menurut kuartil) ditambah bonus kolaborasi internasional, dibanding total dosen tetap.",
    ukuran_kuantitatif: "Nilai bobot publikasi bereputasi internasional",
    sumber_data: "SIMPEG (publikasi tervalidasi)",
  },
  {
    kode_iku: "IKU 7",
    sasaran: "Meningkatnya kontribusi perguruan tinggi pada pembangunan berkelanjutan",
    indikator: "Keterlibatan perguruan tinggi dalam kegiatan SDGs",
    uraian_penjelasan: "Kegiatan perguruan tinggi yang mendukung Tujuan Pembangunan Berkelanjutan (SDGs), wajib maupun pilihan.",
    ukuran_kuantitatif: "Jumlah kegiatan SDGs",
    sumber_data: "Tim SDGs / LPM",
    target: 5,
  },
  {
    kode_iku: "IKU 8",
    sasaran: "Meningkatnya peran dosen dalam penyusunan kebijakan",
    indikator: "Persentase dosen yang terlibat dalam penyusunan kebijakan",
    uraian_penjelasan: "Dosen tetap yang terlibat menyusun kebijakan di tingkat daerah, nasional, atau internasional dibanding total dosen tetap.",
    ukuran_kuantitatif: "Jumlah dosen terlibat penyusunan kebijakan",
    sumber_data: "Biro SDM / LPPM",
  },
  {
    kode_iku: "IKU 9",
    sasaran: "Meningkatnya kemandirian keuangan perguruan tinggi",
    indikator: "Pendapatan perguruan tinggi selain UKT",
    uraian_penjelasan: "Pendapatan dari sumber selain Uang Kuliah Tunggal (kerja sama, hibah, usaha, dan sejenisnya) dan porsinya terhadap total pendapatan.",
    ukuran_kuantitatif: "Jumlah pendapatan non-UKT",
    sumber_data: "Sistem Keuangan",
  },
  {
    kode_iku: "IKU 10",
    sasaran: "Terwujudnya birokrasi yang bersih dan melayani",
    indikator: "Unit kerja yang diusulkan dan ditetapkan sebagai Zona Integritas",
    uraian_penjelasan: "Unit kerja yang diusulkan menuju Wilayah Bebas Korupsi (WBK) atau Wilayah Birokrasi Bersih dan Melayani (WBBM), serta yang sudah ditetapkan.",
    ukuran_kuantitatif: "Jumlah unit kerja berpredikat Zona Integritas",
    sumber_data: "Tim Zona Integritas / SPI",
  },
  {
    kode_iku: "IKU 11",
    sasaran: "Terwujudnya tata kelola perguruan tinggi yang akuntabel",
    indikator: "Opini laporan keuangan, nilai SAKIP, dan penanganan pelanggaran integritas",
    uraian_penjelasan: "Opini audit laporan keuangan, nilai Sistem Akuntabilitas Kinerja Instansi Pemerintah (SAKIP), dan tindak lanjut pelanggaran integritas.",
    ukuran_kuantitatif: "Opini audit, nilai SAKIP, jumlah pelanggaran yang selesai ditangani",
    sumber_data: "SPI, Biro Perencanaan, Komite Etik",
  },
];

export const BARIS_REFERENSI_IKU: DatasetRowData[] = [
  ...JENJANG_IKU1.map(({ jenjang, nama, tahun, ideal }) => ({
    kode_iku: "IKU 1",
    kelompok: "IKU 1",
    jenjang,
    sasaran: `Meningkatnya kelulusan tepat waktu mahasiswa Program ${nama} (${jenjang})`,
    indikator: `Angka Efisiensi Edukasi (AEE) ${jenjang}`,
    uraian_penjelasan: `Persentase mahasiswa ${jenjang} yang lulus tepat waktu (paling lama ${tahun} tahun) dibanding total mahasiswa aktif.`,
    ukuran_kuantitatif: `Jumlah mahasiswa lulus tepat waktu ${jenjang}`,
    sumber_data: "PDDIKTI, Sistem Akademik",
    periode_update: "Tahunan",
    masa_studi_tahun: tahun,
    batas_tepat_waktu_bulan: tahun * 12,
    aee_ideal: ideal,
  })),
  ...IKU_LAIN.map((row) => ({ kelompok: row.kode_iku, jenjang: "Semua", periode_update: "Tahunan", ...row }) as DatasetRowData),
  ...KRITERIA_IKU2,
  ...KRITERIA_IKU3,
  ...KATEGORI_IKU4,
  ...LUARAN_IKU5,
  ...PUBLIKASI_IKU6,
  ...SDG_IKU7,
];

const PENANDA = `bawaan Datains v${VERSI_REFERENSI_IKU}`;

/**
 * Memasang/memperbarui dataset Referensi IKU. Hanya menulis bila versinya berbeda dengan yang tersimpan,
 * jadi aman dijalankan setiap kali Datains diperbarui. Nama dataset yang diganti admin dipertahankan.
 */
export async function pasangReferensiIku(prisma: PrismaClient): Promise<"dibuat" | "diperbarui" | "tetap"> {
  const kolom = KOLOM_REFERENSI_IKU as unknown as object[];
  const deskripsi = "Isi Buku Panduan IKU dan konstanta aturan Kementerian (AEE ideal, masa studi). Disediakan dan diperbarui oleh Datains.";
  const ada = await prisma.dataset.findUnique({ where: { key: REFERENSI_IKU_KEY }, select: { id: true, asalFile: true } });
  if (ada?.asalFile === PENANDA) return "tetap";
  await prisma.$transaction(async (tx) => {
    const dataset = ada
      ? await tx.dataset.update({ where: { id: ada.id }, data: { kolom, deskripsi, asalFile: PENANDA, diunggahPada: new Date() } })
      : await tx.dataset.create({ data: { key: REFERENSI_IKU_KEY, nama: NAMA_REFERENSI_IKU, deskripsi, kolom, asalFile: PENANDA, diunggahPada: new Date() } });
    await tx.datasetRow.deleteMany({ where: { datasetId: dataset.id } });
    await tx.datasetRow.createMany({ data: BARIS_REFERENSI_IKU.map((data) => ({ datasetId: dataset.id, data })) });
  });
  return ada ? "diperbarui" : "dibuat";
}
