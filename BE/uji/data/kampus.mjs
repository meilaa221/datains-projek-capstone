// Data kampus fiktif "Universitas Nusantara Uji" untuk lab uji Datains.
// Deterministik (seed tetap): setiap kali dibangkitkan hasilnya sama, sehingga SIAKAD, SIMPEG,
// Neo Feeder tiruan, dan API tiruan memuat data yang saling konsisten.

function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const acak = mulberry32(20261015);
const pilih = (list) => list[Math.floor(acak() * list.length)];
const antara = (min, max) => min + Math.floor(acak() * (max - min + 1));
const bobot = (pilihan) => {
  const total = pilihan.reduce((sum, [, b]) => sum + b, 0);
  let r = acak() * total;
  for (const [nilai, b] of pilihan) if ((r -= b) < 0) return nilai;
  return pilihan[pilihan.length - 1][0];
};
const bulat = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
const tanggal = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export const PT = {
  kode: "059999",
  nama: "Universitas Nusantara Uji",
  singkatan: "UNU",
  alamat: "Jl. Kampus Uji No. 1, Yogyakarta",
};

export const FAKULTAS = [
  { kode: "FT", nama: "Fakultas Teknik" },
  { kode: "FEB", nama: "Fakultas Ekonomi dan Bisnis" },
  { kode: "FIKES", nama: "Fakultas Ilmu Kesehatan" },
  { kode: "FKIP", nama: "Fakultas Keguruan dan Ilmu Pendidikan" },
  { kode: "FH", nama: "Fakultas Hukum" },
];

export const PRODI = [
  { kode: "55201", nama: "Informatika", jenjang: "S1", fakultas: "FT", akreditasi: "Unggul", kuota: 160 },
  { kode: "57201", nama: "Sistem Informasi", jenjang: "S1", fakultas: "FT", akreditasi: "Baik Sekali", kuota: 120 },
  { kode: "20201", nama: "Teknik Elektro", jenjang: "S1", fakultas: "FT", akreditasi: "Baik Sekali", kuota: 80 },
  { kode: "61201", nama: "Manajemen", jenjang: "S1", fakultas: "FEB", akreditasi: "Unggul", kuota: 180 },
  { kode: "62201", nama: "Akuntansi", jenjang: "S1", fakultas: "FEB", akreditasi: "Baik Sekali", kuota: 120 },
  { kode: "61101", nama: "Magister Manajemen", jenjang: "S2", fakultas: "FEB", akreditasi: "Baik", kuota: 40 },
  { kode: "14201", nama: "Keperawatan", jenjang: "S1", fakultas: "FIKES", akreditasi: "Baik Sekali", kuota: 100 },
  { kode: "13453", nama: "Kebidanan", jenjang: "D3", fakultas: "FIKES", akreditasi: "Baik", kuota: 60 },
  { kode: "86206", nama: "Pendidikan Guru Sekolah Dasar", jenjang: "S1", fakultas: "FKIP", akreditasi: "Unggul", kuota: 140 },
  { kode: "88203", nama: "Pendidikan Bahasa Inggris", jenjang: "S1", fakultas: "FKIP", akreditasi: "Baik Sekali", kuota: 80 },
  { kode: "74201", nama: "Ilmu Hukum", jenjang: "S1", fakultas: "FH", akreditasi: "Baik Sekali", kuota: 140 },
  { kode: "74101", nama: "Magister Ilmu Hukum", jenjang: "S2", fakultas: "FH", akreditasi: "Baik", kuota: 30 },
];

const NAMA_DEPAN_L = ["Ahmad", "Budi", "Eko", "Fajar", "Indra", "Joko", "Muhammad", "Rizky", "Taufik", "Wahyu", "Yusuf", "Aditya", "Bayu", "Galih", "Rahmat", "Arif", "Dimas", "Reza", "Bagus", "Hendra"];
const NAMA_BELAKANG_L = ["Pratama", "Saputra", "Wijaya", "Hidayat", "Nugroho", "Kusuma", "Santoso", "Setiawan", "Maulana", "Firmansyah", "Ramadhan", "Gunawan", "Hakim", "Utomo", "Purnama", "Syahputra"];
const NAMA_DEPAN_P = ["Citra", "Dewi", "Gita", "Hana", "Lestari", "Nur", "Putri", "Sari", "Utami", "Zahra", "Dian", "Fitri", "Intan", "Nanda", "Siti", "Wulan", "Ayu", "Laras", "Salsabila", "Amelia"];
const NAMA_BELAKANG_P = ["Lestari", "Rahmawati", "Permata", "Handayani", "Puspita", "Anggraini", "Wulandari", "Safitri", "Novitasari", "Kusuma", "Wijaya", "Purnama", "Maharani", "Azzahra", "Pratiwi", "Kusumawati"];
const pilihDari = (list, r) => list[Math.floor(r * list.length)];
const namaSesuaiGender = (jk, rDepan = acak(), rBelakang = acak()) =>
  jk === "P" ? `${pilihDari(NAMA_DEPAN_P, rDepan)} ${pilihDari(NAMA_BELAKANG_P, rBelakang)}` : `${pilihDari(NAMA_DEPAN_L, rDepan)} ${pilihDari(NAMA_BELAKANG_L, rBelakang)}`;
const nama = (jk) => (jk ? namaSesuaiGender(jk) : `${pilih([...NAMA_DEPAN_L, ...NAMA_DEPAN_P])} ${pilih([...NAMA_BELAKANG_L, ...NAMA_BELAKANG_P])}`);

function hitungSksLulus(jenjang, status, tahunBerjalan) {
  if (status === "LULUS") return jenjang === "S2" ? 42 : jenjang === "D3" ? 110 : 144;
  const pengurang = antara(0, 20);
  if (status === "DO" || status === "MENGUNDURKAN DIRI") {
    if (jenjang === "S2") return Math.max(6, Math.min(24, Math.min(tahunBerjalan, 2) * 14 - Math.floor(pengurang / 2)));
    if (jenjang === "D3") return Math.max(12, Math.min(84, Math.min(tahunBerjalan, 3) * 28 - pengurang));
    return Math.max(12, Math.min(110, Math.min(tahunBerjalan, 4) * 28 - pengurang));
  }
  if (jenjang === "S2") return Math.max(0, Math.min(38, tahunBerjalan * 18 - Math.floor(pengurang / 2)));
  if (jenjang === "D3") return Math.max(0, Math.min(108, tahunBerjalan * 36 - pengurang));
  return Math.max(0, Math.min(142, tahunBerjalan * 36 - pengurang));
}

// Nama provinsi mengikuti penamaan resmi agar cocok dengan blok Peta Sebaran.
export const PROVINSI = [
  ["DI Yogyakarta", 30], ["Jawa Tengah", 25], ["Jawa Timur", 10], ["Jawa Barat", 8], ["DKI Jakarta", 5], ["Banten", 3],
  ["Lampung", 3], ["Sumatera Selatan", 2], ["Sumatera Utara", 2], ["Kalimantan Barat", 2], ["Kalimantan Timur", 2],
  ["Sulawesi Selatan", 2], ["Nusa Tenggara Barat", 2], ["Nusa Tenggara Timur", 2], ["Bali", 1], ["Papua", 1],
];

const ANGKATAN = [2018, 2019, 2020, 2021, 2022, 2023, 2024];

// ---------------- Mahasiswa & lulusan ----------------
export const MAHASISWA = [];
export const LULUSAN = [];
let urut = 0;
for (const angkatan of ANGKATAN) {
  for (const prodi of PRODI) {
    const lamaStudi = prodi.jenjang === "S2" ? 2 : prodi.jenjang === "D3" ? 3 : 4;
    const jumlah = Math.round(prodi.kuota * (0.18 + acak() * 0.08));
    for (let i = 0; i < jumlah; i++) {
      urut++;
      const tahunBerjalan = 2025 - angkatan;
      let status;
      if (tahunBerjalan > lamaStudi) status = bobot([["LULUS", 82], ["DO", 6], ["MENGUNDURKAN DIRI", 4], ["AKTIF", 6], ["NON-AKTIF", 2]]);
      else if (tahunBerjalan === lamaStudi) status = bobot([["LULUS", 45], ["AKTIF", 45], ["CUTI", 4], ["NON-AKTIF", 3], ["DO", 3]]);
      else status = bobot([["AKTIF", 90], ["CUTI", 5], ["NON-AKTIF", 3], ["MENGUNDURKAN DIRI", 2]]);
      const ipk = bulat(Math.min(4, 2.4 + acak() * 1.4 + (status === "LULUS" ? 0.15 : 0)));
      const rDepan = acak();
      const rBelakang = acak();
      const jenis_kelamin = acak() < 0.54 ? "P" : "L";
      const mhs = {
        id: `mhs-${String(urut).padStart(5, "0")}`,
        nim: `${String(angkatan).slice(2)}${prodi.kode.slice(0, 3)}${String(urut).padStart(4, "0")}`,
        nama: namaSesuaiGender(jenis_kelamin, rDepan, rBelakang),
        jenis_kelamin,
        prodi_kode: prodi.kode,
        angkatan,
        status,
        ipk,
        sks_lulus: hitungSksLulus(prodi.jenjang, status, tahunBerjalan),
        provinsi_asal: bobot(PROVINSI),
        jalur_masuk: bobot([["SNBP", 25], ["SNBT", 30], ["Mandiri", 45]]),
      };
      MAHASISWA.push(mhs);
      if (["LULUS", "DO", "MENGUNDURKAN DIRI"].includes(status)) {
        const tahunKeluar = Math.min(2025, angkatan + (status === "LULUS" ? lamaStudi + (acak() < 0.25 ? 1 : 0) : antara(1, 3)));
        const bulanKeluar = pilih([2, 3, 8, 9]);
        const kerja = status === "LULUS" ? bobot([["Bekerja", 62], ["Wirausaha", 11], ["Studi Lanjut", 9], ["Mencari Kerja", 18]]) : null;
        LULUSAN.push({
          nim: mhs.nim,
          nama: mhs.nama,
          prodi_kode: prodi.kode,
          jenis_keluar: status === "LULUS" ? "Lulus" : status === "DO" ? "Dikeluarkan" : "Mengundurkan diri",
          tanggal_keluar: tanggal(tahunKeluar, bulanKeluar, antara(1, 28)),
          tahun_keluar: tahunKeluar,
          ipk: status === "LULUS" ? ipk : null,
          masa_studi_bulan: (tahunKeluar - angkatan) * 12 + bulanKeluar - 8,
          status_kerja: kerja,
          waktu_tunggu_bulan: kerja === "Bekerja" || kerja === "Wirausaha" ? antara(0, 12) : null,
          gaji_pertama: kerja === "Bekerja" ? antara(28, 95) * 100_000 : null,
        });
      }
    }
  }
}

// ---------------- Dosen, tendik, publikasi, penelitian ----------------
const GELAR = { S2: [", M.Kom.", ", M.T.", ", M.M.", ", M.Ak.", ", M.Kep.", ", M.Pd.", ", M.H."], S3: [", Ph.D.", ", Dr."] };
export const DOSEN = [];
let nomorDosen = 0;
for (const prodi of PRODI) {
  const jumlah = Math.round(prodi.kuota / 9) + antara(2, 5);
  for (let i = 0; i < jumlah; i++) {
    nomorDosen++;
    const pendidikan = bobot([["S2", 68], ["S3", 32]]);
    const jabatan = pendidikan === "S3" ? bobot([["Lektor", 30], ["Lektor Kepala", 45], ["Guru Besar", 25]]) : bobot([["Tenaga Pengajar", 10], ["Asisten Ahli", 40], ["Lektor", 40], ["Lektor Kepala", 10]]);
    const namaDasar = nama();
    DOSEN.push({
      nidn: `05${String(10000000 + nomorDosen * 7919).slice(-8)}`,
      nama: (pendidikan === "S3" && acak() < 0.5 ? "Dr. " : "") + namaDasar + pilih(GELAR[pendidikan]),
      jenis_kelamin: acak() < 0.47 ? "P" : "L",
      prodi_kode: prodi.kode,
      pendidikan,
      jabatan_fungsional: jabatan,
      sertifikasi_dosen: acak() < (jabatan === "Asisten Ahli" || jabatan === "Tenaga Pengajar" ? 0.35 : 0.85),
      status_aktif: bobot([["Aktif", 90], ["Tugas Belajar", 7], ["Cuti", 3]]),
      tahun_masuk: antara(1995, 2023),
      praktisi: acak() < 0.12,
    });
  }
}

const UNIT_TENDIK = ["Biro Akademik", "Biro Keuangan", "Biro SDM", "Perpustakaan", "Pusat Teknologi Informasi", "Lembaga Penjaminan Mutu", "Lembaga Penelitian", "Bagian Kemahasiswaan"];
export const TENDIK = Array.from({ length: 120 }, (_, i) => {
  const rDepan = acak();
  const rBelakang = acak();
  const jenis_kelamin = acak() < 0.55 ? "P" : "L";
  return {
    nip: `1990${String(100000 + i * 37).slice(-6)}`,
    nama: namaSesuaiGender(jenis_kelamin, rDepan, rBelakang),
    jenis_kelamin,
    unit: pilih(UNIT_TENDIK),
    pendidikan: bobot([["SMA", 15], ["D3", 20], ["S1", 50], ["S2", 15]]),
    golongan: pilih(["II/c", "II/d", "III/a", "III/b", "III/c", "III/d", "IV/a"]),
    status: bobot([["Tetap", 75], ["Kontrak", 25]]),
  };
});

const TOPIK = ["Kecerdasan Buatan", "Sistem Informasi Desa", "Energi Terbarukan", "UMKM Digital", "Akuntansi Syariah", "Kesehatan Ibu dan Anak", "Literasi Anak", "Hukum Siber", "Pembelajaran Daring", "Keamanan Jaringan", "Pemasaran Digital", "Gizi Masyarakat"];
export const PUBLIKASI = [];
for (let i = 1; i <= 950; i++) {
  const dosen = pilih(DOSEN);
  const jenisAcak = bobot([["Jurnal Internasional Bereputasi", 18], ["Jurnal Internasional", 12], ["Jurnal Nasional Terakreditasi", 45], ["Prosiding Seminar", 25]]);
  // Sebagian prosiding terindeks Scopus/WoS (IKU 6). Ditentukan dari nomor, bukan acak, agar data lain tetap sama.
  const jenis = jenisAcak === "Prosiding Seminar" && i % 4 === 0 ? "Prosiding Internasional Bereputasi" : jenisAcak;
  PUBLIKASI.push({
    id: i,
    nidn: dosen.nidn,
    judul: `${pilih(["Analisis", "Pengembangan", "Evaluasi", "Model", "Studi"])} ${pilih(TOPIK)} ${pilih(["di Yogyakarta", "pada Era Digital", "Berbasis Komunitas", "untuk Pendidikan Tinggi", "di Indonesia"])}`,
    tahun: antara(2019, 2025),
    jenis,
    peringkat_sinta: jenis === "Jurnal Nasional Terakreditasi" ? `S${antara(1, 6)}` : null,
    kuartil_scopus: jenis === "Jurnal Internasional Bereputasi" ? `Q${antara(1, 4)}` : null,
    sitasi: Math.floor(acak() ** 2 * 60),
    // Ada penulis bersama dari luar negeri (bonus kolaborasi IKU 6).
    kolaborasi_internasional: (jenis === "Jurnal Internasional Bereputasi" || jenis === "Prosiding Internasional Bereputasi") && i % 3 === 0 ? "Ya" : "Tidak",
  });
}

export const PENELITIAN = Array.from({ length: 260 }, (_, i) => {
  const dosen = pilih(DOSEN);
  const sumber = bobot([["Internal", 55], ["Kemdiktisaintek", 30], ["Mitra Industri", 10], ["Hibah Luar Negeri", 5]]);
  return {
    id: i + 1,
    nidn: dosen.nidn,
    judul: `Penelitian ${pilih(TOPIK)} ${i + 1}`,
    tahun: antara(2020, 2025),
    skema: pilih(["Penelitian Dasar", "Penelitian Terapan", "Pengabdian Masyarakat", "Kerja Sama Industri"]),
    sumber_dana: sumber,
    dana: (sumber === "Internal" ? antara(5, 25) : sumber === "Mitra Industri" ? antara(50, 300) : antara(30, 150)) * 1_000_000,
  };
});

// ---------------- PMB & keuangan (agregat) ----------------
// Konsisten dengan SIAKAD: yang daftar ulang di PMB = mahasiswa angkatan, prodi, dan jalur itu di SIAKAD.
// Pendaftar & diterima dihitung mundur dari angka itu dengan rasio keketatan per jalur.
export const PENDAFTAR = [];
for (const tahun of ANGKATAN) {
  for (const prodi of PRODI) {
    for (const jalur of ["SNBP", "SNBT", "Mandiri"]) {
      const daftarUlang = MAHASISWA.filter((m) => m.angkatan === tahun && m.prodi_kode === prodi.kode && m.jalur_masuk === jalur).length;
      const diterima = Math.round(daftarUlang / (0.75 + acak() * 0.2));
      const pendaftar = Math.round(diterima / (jalur === "SNBP" ? 0.22 : jalur === "SNBT" ? 0.28 : 0.45) * (0.9 + acak() * 0.2));
      PENDAFTAR.push({ tahun, prodi_kode: prodi.kode, jalur, pendaftar, diterima, daftar_ulang: daftarUlang });
    }
  }
}

export const PENDAPATAN = [];
for (let tahun = 2020; tahun <= 2025; tahun++) {
  const naik = 1 + (tahun - 2020) * 0.06;
  for (const [sumber, dasar] of [["UKT Mahasiswa", 145], ["Hibah Penelitian", 9], ["Kerja Sama", 12], ["Unit Usaha", 7], ["Donasi & Wakaf", 3], ["Bantuan Pemerintah", 15]]) {
    PENDAPATAN.push({ tahun, sumber, jumlah: Math.round(dasar * naik * (0.9 + acak() * 0.2) * 1_000_000_000) });
  }
}

export const BEASISWA = [];
for (let tahun = 2020; tahun <= 2025; tahun++) {
  for (const [jenis, penerima, nominal] of [["KIP Kuliah", 320, 8_400_000], ["Beasiswa Prestasi", 90, 6_000_000], ["Beasiswa Afirmasi", 60, 7_200_000], ["Beasiswa Mitra Industri", 40, 9_000_000]]) {
    const jumlah = Math.round(penerima * (0.85 + acak() * 0.3));
    BEASISWA.push({ tahun, jenis, jumlah_penerima: jumlah, total_nominal: jumlah * nominal });
  }
}

export const prodiByKode = Object.fromEntries(PRODI.map((prodi) => [prodi.kode, prodi]));
export const fakultasByKode = Object.fromEntries(FAKULTAS.map((fakultas) => [fakultas.kode, fakultas]));

// =====================================================================================
// Data Indikator Kinerja Utama (IKU). Memakai pengacak sendiri agar data di atas (SIAKAD,
// SIMPEG, PMB, dll.) tidak bergeser. Tiap data mengikuti sistem/unit asalnya:
// SIAKAD (MBKM), CDC (tracer), Kemahasiswaan, LPPM, Kantor Kerja Sama, Keuangan, SPI/LPM.
// =====================================================================================
const acakIku = mulberry32(20261017);
const pilihIku = (list) => list[Math.floor(acakIku() * list.length)];
const antaraIku = (min, max) => min + Math.floor(acakIku() * (max - min + 1));
const bobotIku = (pilihan) => {
  const total = pilihan.reduce((sum, [, b]) => sum + b, 0);
  let r = acakIku() * total;
  for (const [nilai, b] of pilihan) if ((r -= b) < 0) return nilai;
  return pilihan[pilihan.length - 1][0];
};
const prodiDari = (kode) => PRODI.find((prodi) => prodi.kode === kode);
const namaFakultas = (kode) => FAKULTAS.find((fakultas) => fakultas.kode === kode)?.nama ?? kode;
const TOPIK_IKU = ["Gizi Masyarakat", "Sistem Informasi Desa", "Energi Terbarukan", "Pembelajaran Daring", "Hukum Lingkungan", "Ekonomi Kreatif", "Kesehatan Ibu dan Anak"];

// IKU 1 — masa studi tepat waktu per jenjang (bulan).
export const MASA_STUDI_STANDAR = { D3: 36, S1: 48, S2: 24, S3: 36 };

// IKU 2 — Tracer study (CDC), 1 baris = 1 lulusan yang mengisi kuesioner. Status mengikuti data lulusan.
const STATUS_TRACER = { Bekerja: "Bekerja", "Studi Lanjut": "Melanjutkan Studi", Wirausaha: "Berwirausaha", "Mencari Kerja": "Belum Bekerja" };
export const TRACER = LULUSAN.filter((lulusan) => lulusan.jenis_keluar === "Lulus" && lulusan.tahun_keluar >= 2022).map((lulusan) => {
  const prodi = prodiDari(lulusan.prodi_kode);
  const status = STATUS_TRACER[lulusan.status_kerja];
  const lanjut = { D3: ["D4/S1 Terapan", "S1 Akademik"], S1: ["S2 Dalam Negeri", "S2 Luar Negeri"], S2: ["S3 Dalam Negeri", "S3 Luar Negeri"] }[prodi.jenjang];
  const kriteria =
    status === "Bekerja"
      ? bobotIku([["Perusahaan Swasta", 55], ["Pemerintah/BUMN/BUMD", 30], ["Perusahaan Nirlaba", 12], ["Organisasi Multilateral", 3]])
      : status === "Melanjutkan Studi"
        ? bobotIku([[lanjut[0], 80], [lanjut[1], 20]])
        : status === "Berwirausaha"
          ? bobotIku([["Pendiri/Co-Founder", 55], ["Freelancer", 45]])
          : "Mencari kerja";
  return {
    nim: lulusan.nim,
    nama: lulusan.nama,
    prodi: prodi.nama,
    jenjang: prodi.jenjang,
    tahun_lulus: lulusan.tahun_keluar,
    status,
    kriteria,
    masa_tunggu_bulan: lulusan.waktu_tunggu_bulan ?? "",
  };
});

// IKU 3 — Kegiatan MBKM yang diakui SKS-nya di SIAKAD, 1 baris = 1 kegiatan seorang mahasiswa.
const MITRA_MBKM = ["PT Telkom Indonesia", "Bank BPD DIY", "Pemkab Sleman", "Kampus Mengajar", "PT Pertamina", "Startup Lokal Jogja", "BRIN", "RS PKU Muhammadiyah"];
export const AKTIVITAS_MBKM = [];
for (const mhs of MAHASISWA) {
  if (mhs.angkatan < 2021 || !["AKTIF", "LULUS"].includes(mhs.status) || acakIku() > 0.32) continue;
  const kategori = bobotIku([["Magang/Praktik Kerja", 45], ["Proyek Mahasiswa Berdampak", 25], ["Pertukaran Pelajar", 15], ["Penelitian/Riset", 15]]);
  AKTIVITAS_MBKM.push({
    id: AKTIVITAS_MBKM.length + 1,
    nim: mhs.nim,
    tahun: antaraIku(2024, 2025),
    kategori,
    mitra: kategori === "Pertukaran Pelajar" ? pilihIku(["Universitas Gadjah Mada", "Universitas Indonesia", "Universiti Malaya"]) : pilihIku(MITRA_MBKM),
    sks_diakui: kategori === "Magang/Praktik Kerja" ? 20 : antaraIku(6, 20),
  });
}

// IKU 3 — Prestasi mahasiswa (Bagian Kemahasiswaan), minimal tingkat provinsi.
const LOMBA = ["Gemastik", "PKM", "Debat Bahasa Inggris Nasional", "Lomba Karya Tulis Ilmiah", "Kompetisi Rencana Bisnis", "Olimpiade Sains Nasional", "Lomba Inovasi Teknologi", "Pekan Seni Mahasiswa"];
const mahasiswaAktif = MAHASISWA.filter((mhs) => mhs.status === "AKTIF");
export const PRESTASI = Array.from({ length: 130 }, (_, index) => {
  const mhs = pilihIku(mahasiswaAktif);
  const prodi = prodiDari(mhs.prodi_kode);
  return {
    no: index + 1,
    nim: mhs.nim,
    nama: mhs.nama,
    prodi: prodi.nama,
    jenjang: prodi.jenjang,
    nama_kegiatan: pilihIku(LOMBA),
    tingkat: bobotIku([["Provinsi", 45], ["Nasional", 42], ["Internasional", 13]]),
    peringkat: bobotIku([["Juara 1", 25], ["Juara 2", 25], ["Juara 3", 25], ["Finalis", 25]]),
    tahun: antaraIku(2024, 2025),
  };
});

// IKU 4 — Rekognisi internasional dosen (data terverifikasi LPPM).
const KATEGORI_REKOGNISI = [
  ["Publikasi/buku/chapter internasional", 34],
  ["Karya rujukan (handbook, textbook, monograf)", 8],
  ["Studi kasus dipakai PT luar negeri", 6],
  ["Laporan penelitian diterapkan mitra", 14],
  ["Produk/prototipe diadopsi internasional", 8],
  ["Invensi bersama mitra internasional", 8],
  ["Karya seni internasional", 6],
  ["Karya desain internasional", 8],
  ["Preservasi budaya diakui internasional", 8],
];
const dosenAktif = DOSEN.filter((dosen) => dosen.status_aktif === "Aktif");
export const REKOGNISI = Array.from({ length: 95 }, (_, index) => {
  const dosen = pilihIku(dosenAktif);
  const prodi = prodiDari(dosen.prodi_kode);
  const kategori = bobotIku(KATEGORI_REKOGNISI);
  return {
    no: index + 1,
    nidn: dosen.nidn,
    nama: dosen.nama,
    fakultas: namaFakultas(prodi.fakultas),
    kategori,
    judul_karya: `${pilihIku(["Model", "Kajian", "Rancangan", "Analisis"])} ${pilihIku(TOPIK_IKU)} ${antaraIku(1, 99)}`,
    tahun: antaraIku(2024, 2025),
    bukti: pilihIku(["Sertifikat", "Surat penggunaan", "Katalog", "Tautan artikel"]),
  };
});

// IKU 5 — Luaran kerja sama (Kantor Kerja Sama & Urusan Internasional).
const JENIS_LUARAN = [
  "Jurnal ilmiah", "Buku akademik", "Chapter buku akademik", "Handbook", "Guideline/Pedoman", "Manual", "Textbook", "Monograf",
  "Studi kasus", "Produk fisik", "Produk digital", "Algoritme", "Prototipe", "Invensi bersama mitra", "Karya visual", "Karya audiovisual", "Karya pertunjukan",
];
const MITRA_PER_JENIS = {
  Industri: ["PT Telkom Indonesia", "PT Pertamina", "Bank BPD DIY"],
  "Start-Up": ["Startup Lokal Jogja", "Edutech Nusantara"],
  "Lembaga Pemerintah": ["Pemkab Sleman", "BRIN", "Dinas Kesehatan DIY"],
  "Perguruan Tinggi Luar Negeri": ["Universiti Malaya", "Kyoto University"],
  "Organisasi Nirlaba": ["UNICEF Indonesia", "Dompet Dhuafa"],
};
export const LUARAN_KERJA_SAMA = Array.from({ length: 48 }, (_, index) => {
  const dosen = pilihIku(dosenAktif);
  const jenisMitra = bobotIku([["Industri", 40], ["Start-Up", 15], ["Lembaga Pemerintah", 25], ["Perguruan Tinggi Luar Negeri", 12], ["Organisasi Nirlaba", 8]]);
  return {
    no: index + 1,
    judul: `${pilihIku(["Pengembangan", "Penerapan", "Kajian", "Rancangan"])} ${pilihIku(TOPIK_IKU)} bersama mitra`,
    jenis_luaran: pilihIku(JENIS_LUARAN),
    mitra: pilihIku(MITRA_PER_JENIS[jenisMitra]),
    jenis_mitra: jenisMitra,
    nidn_ketua: dosen.nidn,
    tahun: antaraIku(2024, 2025),
  };
});

// IKU 7 — Kegiatan SDGs (Tim SDGs / LPM).
const SDGS = [
  ["SDG 1 – Tanpa Kemiskinan", "Wajib", 12],
  ["SDG 4 – Pendidikan Berkualitas", "Wajib", 25],
  ["SDG 17 – Kemitraan untuk Mencapai Tujuan", "Wajib", 18],
  ["SDG 3 – Kehidupan Sehat dan Sejahtera", "Pilihan", 10],
  ["SDG 8 – Pekerjaan Layak dan Pertumbuhan Ekonomi", "Pilihan", 8],
];
export const KEGIATAN_SDGS = [];
for (const [sdg, kelompok, jumlah] of SDGS) {
  for (let i = 0; i < jumlah; i++) {
    KEGIATAN_SDGS.push({
      no: KEGIATAN_SDGS.length + 1,
      sdg,
      kelompok,
      nama_kegiatan: `${pilihIku(["Program", "Pelatihan", "Pendampingan", "Penelitian", "Pengabdian"])} ${pilihIku(TOPIK_IKU)} ${i + 1}`,
      unit: namaFakultas(pilihIku(FAKULTAS).kode),
      tahun: 2025,
    });
  }
}

// IKU 8 — SDM terlibat penyusunan kebijakan (Biro SDM / LPPM).
const INSTANSI_KEBIJAKAN = {
  Nasional: ["Kemdiktisaintek", "BRIN", "Kemenkes"],
  Daerah: ["Pemda DIY", "Bappeda Sleman", "Dinas Pendidikan DIY"],
  Industri: ["PT Pertamina", "PT Telkom Indonesia"],
  Internasional: ["UNESCO"],
};
export const KEBIJAKAN = Array.from({ length: 14 }, (_, index) => {
  const dosen = pilihIku(dosenAktif);
  const tingkat = bobotIku([["Nasional", 40], ["Daerah", 40], ["Industri", 15], ["Internasional", 5]]);
  return {
    no: index + 1,
    nidn: dosen.nidn,
    nama: dosen.nama,
    jabatan: dosen.jabatan_fungsional,
    bentuk_keterlibatan: pilihIku(["Anggota Tim Penyusun", "Narasumber/Ahli", "Kontributor Kajian", "Saksi Ahli"]),
    tingkat_kebijakan: tingkat,
    nama_kebijakan: `${pilihIku(["Penyusunan", "Kajian", "Evaluasi"])} kebijakan ${pilihIku(TOPIK_IKU)}`,
    instansi_mitra: pilihIku(INSTANSI_KEBIJAKAN[tingkat]),
    tahun: 2025,
  };
});

// IKU 9 — Rincian penerimaan (sistem Keuangan), 1 baris = penerimaan satu sumber dalam satu triwulan.
const SUMBER_PENDAPATAN = [
  ["Hibah Penelitian Kemdiktisaintek", "Riset & Inovasi", "Kemdiktisaintek", 500],
  ["Penelitian Kerja Sama Industri", "Riset & Inovasi", "PT Pertamina", 300],
  ["Royalti HKI/Paten", "Riset & Inovasi", "Direktorat HKI", 50],
  ["Pelatihan Sertifikasi Profesi", "Kerja Sama & Layanan", "LSP Nusantara", 150],
  ["Jasa Laboratorium", "Kerja Sama & Layanan", "Industri Mitra", 100],
  ["Sewa Gedung & Aula", "Unit Bisnis", "Umum", 75],
  ["Kantin Kampus", "Unit Bisnis", "Unit Usaha", 60],
  ["Penerbitan Jurnal & Buku", "Unit Bisnis", "Penerbit Universitas", 40],
  ["UKT Mahasiswa", "UKT", "Mahasiswa", 145000],
];
export const PENDAPATAN_RINCI = [];
for (const tahun of [2024, 2025]) {
  for (const [sumber, kategori, mitra, jutaPerTahun] of SUMBER_PENDAPATAN) {
    for (const triwulan of [1, 2, 3, 4]) {
      PENDAPATAN_RINCI.push({
        id: PENDAPATAN_RINCI.length + 1,
        tahun,
        triwulan,
        sumber,
        kategori,
        mitra,
        jumlah: Math.round((jutaPerTahun / 4) * (tahun === 2025 ? 1.08 : 1) * (0.85 + acakIku() * 0.3) * 1000000),
      });
    }
  }
}

// IKU 10 — Usulan Zona Integritas (Tim ZI / SPI).
export const ZONA_INTEGRITAS = [
  ["Fakultas Teknik", "WBK", "Ditetapkan"],
  ["Fakultas Ekonomi dan Bisnis", "WBK", "Lolos TPI"],
  ["Fakultas Hukum", "WBBM", "Diajukan"],
  ["Biro Akademik dan Kemahasiswaan", "WBK", "Ditetapkan"],
  ["LPPM", "WBK", "Diajukan"],
  ["Fakultas Ilmu Kesehatan", "WBK", "Lolos TPI"],
].map(([unit, jenis, status], index) => ({
  no: index + 1,
  unit,
  jenis_usulan: jenis,
  tahun: 2025,
  status_pengajuan: status,
  nomor_surat: `${String(index + 1).padStart(3, "0")}/ZI/${unit.split(" ").map((kata) => kata[0]).join("")}/2025`,
  tanggal_update: `2025-${String(3 + index).padStart(2, "0")}-15`,
}));

// IKU 11 — Akuntabilitas: opini audit (SPI), SAKIP (Perencanaan), pelanggaran integritas akademik (Komite Etik).
export const AUDIT = [2021, 2022, 2023, 2024, 2025].map((tahun, index) => ({
  tahun_audit: tahun,
  auditor: index < 2 ? "KAP Nusantara & Rekan" : "BPK RI",
  opini: tahun === 2021 ? "WDP" : "WTP",
  nomor_laporan: `${10 + index}/LHP/XIX/${tahun}`,
  tanggal_audit: `${tahun}-03-${15 + index}`,
}));
export const SAKIP = [
  [2021, 74.1, "BB"],
  [2022, 77.3, "BB"],
  [2023, 80.2, "A"],
  [2024, 82.0, "A"],
  [2025, 85.1, "A"],
].map(([tahun, nilai, predikat]) => ({ tahun, nilai_sakip: nilai, predikat, evaluator: "KemenPANRB", nomor_hasil: `SAKIP-${tahun}-001` }));
export const PELANGGARAN = Array.from({ length: 9 }, (_, index) => ({
  nomor_laporan: `AIA-2025-${String(index + 1).padStart(3, "0")}`,
  tanggal: `2025-${String(antaraIku(1, 12)).padStart(2, "0")}-${String(antaraIku(1, 28)).padStart(2, "0")}`,
  jenis_pelanggaran: bobotIku([["Plagiarisme", 50], ["Fabrikasi Data", 15], ["Falsifikasi Data", 15], ["Pelanggaran Etika Publikasi", 20]]),
  unit_terlapor: namaFakultas(pilihIku(FAKULTAS).kode),
  status_verifikasi: bobotIku([["Terverifikasi", 80], ["Dalam Verifikasi", 20]]),
  status_tindak_lanjut: bobotIku([["Selesai", 65], ["Proses", 35]]),
}));

// =====================================================================================
// Data Tridharma (proposal LPPM & dokumen kerja sama). Pengacak sendiri lagi agar data IKU
// di atas tidak bergeser.
// =====================================================================================
const acakTri = mulberry32(20261101);
const pilihTri = (list) => list[Math.floor(acakTri() * list.length)];
const antaraTri = (min, max) => min + Math.floor(acakTri() * (max - min + 1));
const bobotTri = (pilihan) => {
  const total = pilihan.reduce((sum, [, b]) => sum + b, 0);
  let r = acakTri() * total;
  for (const [nilai, b] of pilihan) if ((r -= b) < 0) return nilai;
  return pilihan[pilihan.length - 1][0];
};

// Proposal hibah penelitian & pengabdian (SIM LPPM, dicatat di SIMPEG). Setiap penelitian di tabel
// penelitian berasal dari satu proposal "Didanai"; sisanya proposal yang tidak lolos.
export const PROPOSAL = [];
for (const penelitian of PENELITIAN) {
  PROPOSAL.push({
    nidn: penelitian.nidn,
    judul: penelitian.judul,
    tahun: penelitian.tahun,
    skema: penelitian.skema,
    sumber_dana: penelitian.sumber_dana,
    dana_diusulkan: Math.round((penelitian.dana * (1 + acakTri() * 0.3)) / 1_000_000) * 1_000_000,
    status: "Didanai",
    penelitian_id: penelitian.id,
  });
}
const SKEMA_HIBAH = ["Penelitian Dasar", "Penelitian Terapan", "Pengabdian Masyarakat", "Kerja Sama Industri"];
export const KUOTA_HIBAH = [];
for (let tahun = 2020; tahun <= 2025; tahun++) {
  for (const skema of SKEMA_HIBAH) {
    const didanai = PENELITIAN.filter((penelitian) => penelitian.tahun === tahun && penelitian.skema === skema).length;
    KUOTA_HIBAH.push({ tahun, skema, kuota: didanai + antaraTri(0, 3) });
    // Peminat naik dari tahun ke tahun.
    const ditolak = Math.round(didanai * (1.1 + (tahun - 2020) * 0.12 + acakTri() * 0.5));
    for (let i = 0; i < ditolak; i++) {
      const sumber = bobotTri([["Internal", 55], ["Kemdiktisaintek", 30], ["Mitra Industri", 10], ["Hibah Luar Negeri", 5]]);
      PROPOSAL.push({
        nidn: pilihTri(DOSEN).nidn,
        judul: `Usulan ${pilihTri(["Kajian", "Pengembangan", "Penerapan", "Model"])} ${pilihTri(TOPIK)} ${pilihTri(["di Desa Binaan", "Berbasis Teknologi", "untuk UMKM", "di Sekolah Dasar", "di Wilayah DIY"])}`,
        tahun,
        skema,
        sumber_dana: sumber,
        dana_diusulkan: (sumber === "Internal" ? antaraTri(5, 30) : sumber === "Mitra Industri" ? antaraTri(50, 350) : antaraTri(30, 180)) * 1_000_000,
        status: "Tidak Didanai",
        penelitian_id: null,
      });
    }
  }
}
// Nomor proposal urut per tahun usulan (seperti nomor registrasi LPPM).
PROPOSAL.sort((a, b) => a.tahun - b.tahun || a.judul.localeCompare(b.judul));
PROPOSAL.forEach((proposal, index) => (proposal.id = index + 1));

// Dokumen kerja sama (Kantor Kerja Sama & Urusan Internasional), 1 baris = 1 dokumen.
// MoU tingkat universitas → MoA tingkat fakultas → IA (pelaksanaan kegiatan). Status per 1 Januari 2026.
const MITRA_KERJA_SAMA = [
  ...["PT Telkom Indonesia", "PT Pertamina", "Bank BPD DIY", "PT Bank Mandiri", "PT Astra International", "PT Kimia Farma", "Startup Lokal Jogja", "Edutech Nusantara", "PT Gojek Indonesia", "RS PKU Muhammadiyah"].map((nama) => [nama, "Industri & Korporasi", "Indonesia"]),
  ["Huawei Technologies", "Industri & Korporasi", "Tiongkok"],
  ["Samsung R&D Institute", "Industri & Korporasi", "Korea Selatan"],
  ["Siemens AG", "Industri & Korporasi", "Jerman"],
  ...["Pemda DIY", "Pemkab Sleman", "Pemkab Bantul", "Pemkot Yogyakarta", "BRIN", "Dinas Kesehatan DIY", "Dinas Pendidikan DIY", "Bappeda Sleman", "Kemdiktisaintek", "Kemenkes"].map((nama) => [nama, "Instansi Pemerintah", "Indonesia"]),
  ...["Universitas Gadjah Mada", "Universitas Negeri Yogyakarta", "Universitas Diponegoro", "Universitas Airlangga", "Institut Teknologi Bandung"].map((nama) => [nama, "Perguruan Tinggi", "Indonesia"]),
  ["Universiti Malaya", "Perguruan Tinggi", "Malaysia"],
  ["Universiti Kebangsaan Malaysia", "Perguruan Tinggi", "Malaysia"],
  ["Kyoto University", "Perguruan Tinggi", "Jepang"],
  ["Chulalongkorn University", "Perguruan Tinggi", "Thailand"],
  ["University of Queensland", "Perguruan Tinggi", "Australia"],
  ["Leiden University", "Perguruan Tinggi", "Belanda"],
  ["National Taiwan University", "Perguruan Tinggi", "Taiwan"],
  ...["Dompet Dhuafa", "PKBI DIY", "WWF Indonesia", "Yayasan Kanker Indonesia"].map((nama) => [nama, "LSM / NGO", "Indonesia"]),
  ["Oxfam", "LSM / NGO", "Inggris"],
];
const BIDANG_KERJA_SAMA = ["Pendidikan & Pelatihan", "Penelitian Kolaboratif", "Magang & Rekrutmen", "Pengabdian Masyarakat", "Pertukaran Mahasiswa", "Beasiswa"];
const ACUAN_STATUS = "2026-01-01";
const tanggalTri = (tahun) => tanggal(tahun, antaraTri(1, 12), antaraTri(1, 28));
const tambahTahun = (isoTanggal, tahun) => `${Number(isoTanggal.slice(0, 4)) + tahun}${isoTanggal.slice(4)}`;
export const DOKUMEN_KERJA_SAMA = [];
function tambahDokumen(jenis, [mitra, kategori, negara], unit, bidang, mulai, durasiTahun) {
  const berakhir = tambahTahun(mulai, durasiTahun);
  const kadaluarsa = berakhir < ACUAN_STATUS;
  // Sebagian dokumen yang berakhir tahun 2025 sedang diperpanjang.
  const status = !kadaluarsa ? "Aktif" : berakhir >= "2025-01-01" && acakTri() < 0.35 ? "Dalam Perpanjangan" : "Kadaluarsa";
  DOKUMEN_KERJA_SAMA.push({ jenis_dokumen: jenis, mitra, kategori_mitra: kategori, lingkup: negara === "Indonesia" ? "Nasional" : "Internasional", negara, unit, bidang, tanggal_mulai: mulai, tanggal_berakhir: berakhir, tahun: Number(mulai.slice(0, 4)), status });
}
for (const mitra of MITRA_KERJA_SAMA) {
  const mulaiMou = tanggalTri(antaraTri(2018, 2025));
  tambahDokumen("MoU", mitra, "Universitas", "Kerja Sama Umum", mulaiMou, 5);
  const tahunMou = Number(mulaiMou.slice(0, 4));
  for (let a = antaraTri(1, 3); a > 0; a--) {
    const fakultas = pilihTri(FAKULTAS).nama;
    const mulaiMoa = tanggalTri(antaraTri(tahunMou, 2025));
    const bidang = pilihTri(BIDANG_KERJA_SAMA);
    tambahDokumen("MoA", mitra, fakultas, bidang, mulaiMoa, 3);
    const tahunMoa = Number(mulaiMoa.slice(0, 4));
    for (let i = antaraTri(0, 3); i > 0; i--) tambahDokumen("IA", mitra, fakultas, bidang, tanggalTri(antaraTri(tahunMoa, Math.min(2025, tahunMoa + 2))), antaraTri(1, 2));
  }
}
DOKUMEN_KERJA_SAMA.sort((a, b) => a.tanggal_mulai.localeCompare(b.tanggal_mulai));
const nomorPerJenisTahun = {};
for (const dokumen of DOKUMEN_KERJA_SAMA) {
  const kunci = `${dokumen.jenis_dokumen}/${dokumen.tahun}`;
  nomorPerJenisTahun[kunci] = (nomorPerJenisTahun[kunci] ?? 0) + 1;
  dokumen.nomor_dokumen = `${dokumen.jenis_dokumen.toUpperCase()}/UNU/${dokumen.tahun}/${String(nomorPerJenisTahun[kunci]).padStart(3, "0")}`;
}

// =====================================================================================
// Data Tata Kelola (anggaran & target pendapatan di sistem Keuangan; usulan Zona Integritas dan
// laporan Sistem Anjani di aplikasi SPI). Pengacak sendiri lagi agar data di atas tidak bergeser.
// =====================================================================================
const acakTk = mulberry32(20261102);
const antaraTk = (min, max) => min + Math.floor(acakTk() * (max - min + 1));
const bobotTk = (pilihan) => {
  const total = pilihan.reduce((sum, [, b]) => sum + b, 0);
  let r = acakTk() * total;
  for (const [nilai, b] of pilihan) if ((r -= b) < 0) return nilai;
  return pilihan[pilihan.length - 1][0];
};
const jutaTk = (rupiah) => Math.round(rupiah / 1_000_000) * 1_000_000;

// Pagu & realisasi anggaran per unit dan jenis belanja (Keuangan), 1 baris = 1 unit × jenis × tahun.
// Penyerapan belanja modal paling rendah; LPPM rendah karena pencairan hibah sering tertunda.
const UNIT_ANGGARAN = [
  ["Fakultas Teknik", 28, 0],
  ["Fakultas Ekonomi dan Bisnis", 22, 0],
  ["Fakultas Ilmu Kesehatan", 20, 0.02],
  ["Fakultas Keguruan dan Ilmu Pendidikan", 18, 0],
  ["Fakultas Hukum", 12, -0.03],
  ["LPPM", 10, -0.2],
  ["Lembaga Kemahasiswaan", 7, -0.08],
  ["Biro Umum dan Keuangan", 25, 0.01],
  ["Pusat Teknologi Informasi", 9, -0.05],
  ["Perpustakaan", 5, -0.02],
];
const JENIS_BELANJA = [
  ["Belanja Pegawai", 0.55, 0.96, 0.99],
  ["Belanja Barang dan Jasa", 0.3, 0.8, 0.95],
  ["Belanja Modal", 0.15, 0.55, 0.9],
];
export const ANGGARAN = [];
for (let tahun = 2021; tahun <= 2025; tahun++) {
  const naik = 1 + (tahun - 2021) * 0.05;
  for (const [unit, miliar, geser] of UNIT_ANGGARAN) {
    for (const [jenis, porsi, serapMin, serapMax] of JENIS_BELANJA) {
      const pagu = jutaTk(miliar * porsi * naik * (0.95 + acakTk() * 0.1) * 1_000_000_000);
      const serap = Math.min(1, Math.max(0.3, serapMin + acakTk() * (serapMax - serapMin) + (jenis === "Belanja Pegawai" ? 0 : geser)));
      ANGGARAN.push({ tahun, unit, jenis_belanja: jenis, pagu, realisasi: jutaTk(pagu * serap) });
    }
  }
}

// Target pendapatan per sumber (RKAT), sumber sama dengan tabel pendapatan. UKT hampir selalu tercapai,
// sumber non-UKT lebih sering meleset.
export const TARGET_PENDAPATAN = PENDAPATAN.filter((row) => row.tahun >= 2021).map((row) => ({
  tahun: row.tahun,
  sumber: row.sumber,
  target: Math.round((row.jumlah / (row.sumber === "UKT Mahasiswa" ? 0.9 + acakTk() * 0.08 : 0.65 + acakTk() * 0.2)) / 100_000_000) * 100_000_000,
}));

// Usulan Zona Integritas per periode (aplikasi SPI). Status 2023–2024 sudah final; periode 2025 masih berjalan.
const LOKASI_UNIT = {
  "Fakultas Teknik": "Kampus Terpadu",
  "Fakultas Ekonomi dan Bisnis": "Kampus Terpadu",
  "Fakultas Ilmu Kesehatan": "Kampus Kesehatan",
  "Fakultas Keguruan dan Ilmu Pendidikan": "Kampus Kota",
  "Fakultas Hukum": "Kampus Kota",
  "Biro Akademik dan Kemahasiswaan": "Gedung Rektorat",
  "Biro Umum dan Keuangan": "Gedung Rektorat",
  "Biro SDM": "Gedung Rektorat",
  LPPM: "Gedung Riset",
  "Lembaga Penjaminan Mutu": "Gedung Riset",
  Perpustakaan: "Kampus Terpadu",
  "Pusat Teknologi Informasi": "Kampus Terpadu",
  Pascasarjana: "Kampus Kota",
};
export const USULAN_ZI = [
  [2023, "Fakultas Teknik", "WBK", "Ditetapkan", true, "2023-12-08"],
  [2023, "Biro Akademik dan Kemahasiswaan", "WBK", "Ditetapkan", true, "2023-12-08"],
  [2023, "Perpustakaan", "WBK", "Ditetapkan", true, "2023-12-08"],
  [2023, "Fakultas Ekonomi dan Bisnis", "WBK", "Tidak Lolos", true, "2023-12-08"],
  [2023, "Fakultas Ilmu Kesehatan", "WBK", "Tidak Lolos", false, "2023-07-21"],
  [2023, "Fakultas Hukum", "WBK", "Tidak Lolos", false, "2023-07-21"],
  [2024, "Fakultas Ekonomi dan Bisnis", "WBK", "Ditetapkan", true, "2024-12-12"],
  [2024, "LPPM", "WBK", "Ditetapkan", true, "2024-12-12"],
  [2024, "Biro Umum dan Keuangan", "WBK", "Ditetapkan", true, "2024-12-12"],
  [2024, "Fakultas Teknik", "WBBM", "Tidak Lolos", true, "2024-12-12"],
  [2024, "Fakultas Ilmu Kesehatan", "WBK", "Tidak Lolos", true, "2024-12-12"],
  [2024, "Fakultas Hukum", "WBK", "Tidak Lolos", false, "2024-07-26"],
  [2024, "Pusat Teknologi Informasi", "WBK", "Tidak Lolos", false, "2024-07-26"],
  [2024, "Fakultas Keguruan dan Ilmu Pendidikan", "WBK", "Tidak Lolos", false, "2024-07-26"],
  [2025, "Fakultas Teknik", "WBBM", "Ditetapkan", true, "2025-12-10"],
  [2025, "Fakultas Ilmu Kesehatan", "WBK", "Ditetapkan", true, "2025-12-10"],
  [2025, "Fakultas Hukum", "WBK", "Diajukan ke KemenPAN-RB", true, "2025-11-14"],
  [2025, "Fakultas Keguruan dan Ilmu Pendidikan", "WBK", "Diajukan ke KemenPAN-RB", true, "2025-11-14"],
  [2025, "Biro Akademik dan Kemahasiswaan", "WBBM", "Diajukan ke KemenPAN-RB", true, "2025-11-03"],
  [2025, "Perpustakaan", "WBBM", "Diajukan ke KemenPAN-RB", true, "2025-10-27"],
  [2025, "Pusat Teknologi Informasi", "WBK", "Verifikasi Internal TPI", false, "2025-10-20"],
  [2025, "Biro SDM", "WBK", "Verifikasi Internal TPI", false, "2025-10-15"],
  [2025, "Pascasarjana", "WBK", "Perbaikan Dokumen", false, "2025-09-30"],
  [2025, "Lembaga Penjaminan Mutu", "WBK", "Perbaikan Dokumen", false, "2025-09-22"],
].map(([periode, unit, kategori, status, lolosTpi, tanggalUpdate], index) => ({
  id: index + 1,
  periode,
  unit,
  lokasi: LOKASI_UNIT[unit],
  kategori,
  status,
  lolos_tpi: lolosTpi,
  tanggal_update: tanggalUpdate,
}));

// Laporan Sistem Anjani (pengaduan integritas akademik, aplikasi SPI), 1 baris = 1 laporan, status per 31 Desember 2025.
const JENIS_LAPORAN = [["Plagiarisme", 50], ["Fabrikasi Data", 18], ["Falsifikasi Data", 17], ["Duplikasi Publikasi", 15]];
const tambahHari = (iso, hari) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + hari);
  return d.toISOString().slice(0, 10);
};
export const LAPORAN_ANJANI = [];
for (const [tahun, rataPerBulan, lamaMaks] of [[2024, 8.5, 10], [2025, 10, 8]]) {
  for (let bulan = 1; bulan <= 12; bulan++) {
    const jumlah = Math.round(rataPerBulan * (0.6 + acakTk() * 0.8));
    for (let i = 0; i < jumlah; i++) {
      const masuk = tanggal(tahun, bulan, antaraTk(1, 28));
      const status =
        tahun === 2025 && bulan >= 11
          ? bobotTk([["Selesai", 40], ["Investigasi", 40], ["Tertunda", 20]])
          : tahun === 2025 && bulan >= 9
            ? bobotTk([["Selesai", 80], ["Investigasi", 15], ["Tertunda", 5]])
            : "Selesai";
      const lama = antaraTk(1, lamaMaks);
      LAPORAN_ANJANI.push({
        tanggal_masuk: masuk,
        jenis_laporan: bobotTk(JENIS_LAPORAN),
        fakultas: FAKULTAS[antaraTk(0, FAKULTAS.length - 1)].nama,
        status,
        tanggal_selesai: status === "Selesai" ? tambahHari(masuk, lama) : null,
        lama_penanganan_hari: status === "Selesai" ? lama : null,
      });
    }
  }
}
LAPORAN_ANJANI.sort((a, b) => a.tanggal_masuk.localeCompare(b.tanggal_masuk));
const nomorAnjani = {};
for (const laporan of LAPORAN_ANJANI) {
  const tahun = laporan.tanggal_masuk.slice(0, 4);
  nomorAnjani[tahun] = (nomorAnjani[tahun] ?? 0) + 1;
  laporan.kode = `ANJ-${tahun}-${String(nomorAnjani[tahun]).padStart(4, "0")}`;
}
