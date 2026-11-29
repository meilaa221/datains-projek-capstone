// Disalin otomatis dari kode halaman dashboard lama (sebelum page builder) agar isi tidak diketik ulang.
// Hanya dipakai oleh prisma/seed.ts. Jangan diedit untuk mengubah dashboard; ubah lewat panel admin.
/* eslint-disable */
// @ts-nocheck

export const iku1 = (() => {
  const headers = [
    "No",
    "Sasaran",
    "Indikator Kinerja Utama",
    "Uraian Penjelasan",
    "Jumlah Kuantitatif",
    "Jumlah/Persentase",
    "Sumber Data",
    "Keterangan Lanjut",
    "Terakhir Diupdate",
  ];

  const rows = [
    [
      "1",
      "Meningkatnya kelulusan tepat waktu mahasiswa Program D3",
      "Angka Efisiensi Edukasi (AEE) D3",
      "Persentase mahasiswa D3 yang lulus tepat waktu dibanding total mahasiswa aktif yang menjadi sasaran perhitungan.",
      "Jumlah mahasiswa lulus tepat waktu D3",
      "AEE Realisasi = (Jumlah mahasiswa lulus tepat waktu ÷ Total mahasiswa aktif) × 100% = 30%",
      "PDDIKTI, Sistem Akademik",
      "AEE Ideal = 33%, Tingkat Pencapaian = (30% ÷ 33%) × 100% = 90,91%",
      "Tahunan",
    ],
    [
      "2",
      "Meningkatnya kelulusan tepat waktu mahasiswa Program S1",
      "Angka Efisiensi Edukasi (AEE) S1",
      "Persentase mahasiswa S1 yang lulus tepat waktu dibanding total mahasiswa aktif yang menjadi sasaran perhitungan.",
      "Jumlah mahasiswa lulus tepat waktu S1",
      "AEE Realisasi = (Jumlah mahasiswa lulus tepat waktu ÷ Total mahasiswa aktif) × 100% = 20%",
      "PDDIKTI, Sistem Akademik",
      "AEE Ideal = 25%, Tingkat Pencapaian = (20% ÷ 25%) × 100% = 80,00%",
      "Tahunan",
    ],
    [
      "3",
      "Meningkatnya kelulusan tepat waktu mahasiswa Program S2",
      "Angka Efisiensi Edukasi (AEE) S2",
      "Persentase mahasiswa S2 yang lulus tepat waktu dibanding total mahasiswa aktif yang menjadi sasaran perhitungan.",
      "Jumlah mahasiswa lulus tepat waktu S2",
      "AEE Realisasi = (Jumlah mahasiswa lulus tepat waktu ÷ Total mahasiswa aktif) × 100% = 45%",
      "PDDIKTI, Sistem Akademik",
      "AEE Ideal = 50%, Tingkat Pencapaian = (45% ÷ 50%) × 100% = 90,00%",
      "Tahunan",
    ],
    [
      "4",
      "Meningkatnya kelulusan tepat waktu mahasiswa Program S3",
      "Angka Efisiensi Edukasi (AEE) S3",
      "Persentase mahasiswa S3 yang lulus tepat waktu dibanding total mahasiswa aktif yang menjadi sasaran perhitungan.",
      "Jumlah mahasiswa lulus tepat waktu S3",
      "AEE Realisasi = (Jumlah mahasiswa lulus tepat waktu ÷ Total mahasiswa aktif) × 100% = 30%",
      "PDDIKTI, Sistem Akademik",
      "AEE Ideal = 33%, Tingkat Pencapaian = (30% ÷ 33%) × 100% = 90,91%",
      "Tahunan",
    ],
  ];
  return { headers, rows };
})();

export const iku2 = (() => {
  const headers = (level: string) => [
    "No",
    "Indikator",
    "Kriteria",
    "Jumlah Capaian",
    `Total Lulusan ${level}`,
    "Persentase",
  ];

  function buildRows(lanjutStudi: [string, string]) {
    return [
      ["1", "Bekerja", "Perusahaan Swasta", "n", "N", "(n/N) × 100%"],
      ["2", "Bekerja", "Perusahaan Nirlaba", "n", "N", "(n/N) × 100%"],
      ["3", "Bekerja", "Organisasi Multilateral", "n", "N", "(n/N) × 100%"],
      ["4", "Bekerja", "Pemerintah/BUMN/BUMD", "n", "N", "(n/N) × 100%"],
      ["5", "Melanjutkan Studi", lanjutStudi[0], "n", "N", "(n/N) × 100%"],
      ["6", "Melanjutkan Studi", lanjutStudi[1], "n", "N", "(n/N) × 100%"],
      ["7", "Berwirausaha", "Pendiri/Co-Founder", "n", "N", "(n/N) × 100%"],
      ["8", "Berwirausaha", "Freelancer", "n", "N", "(n/N) × 100%"],
    ];
  }

  const programs = [
    {
      level: "D3",
      lanjutStudi: ["D4/S1 Terapan", "S1 Akademik"] as [string, string],
    },
    {
      level: "S1",
      lanjutStudi: ["S2 Dalam Negeri", "S2 Luar Negeri"] as [string, string],
    },
    {
      level: "S2",
      lanjutStudi: ["S3 Dalam Negeri", "S3 Luar Negeri"] as [string, string],
    },
  ];
  return { headers, buildRows, programs };
})();

export const iku3 = (() => {
  const headers = [
    "No",
    "Sasaran",
    "Indikator Kinerja Utama",
    "Uraian Penjelasan",
    "Jumlah Kuantitatif",
    "Sumber Data",
    "Keterangan Lanjut",
    "Terakhir Diupdate",
  ];

  const magangRows = [
    [
      "1.1",
      "Meningkatkan pengalaman kerja mahasiswa D3",
      "Magang atau Praktek Kerja D3",
      "Mahasiswa D3 mengikuti magang pada perusahaan swasta, startup, UMKM, organisasi nirlaba, pemerintah, BUMN/BUMD, atau organisasi multilateral.",
      "Jumlah mahasiswa D3 magang",
      "MBKM, PDDIKTI",
      "Mendapat pengakuan SKS dan dosen pembimbing",
      "Tahunan",
    ],
    [
      "1.2",
      "Meningkatkan pengalaman kerja mahasiswa S1",
      "Magang atau Praktek Kerja",
      "Mahasiswa S1 mengikuti kegiatan magang sesuai ketentuan MBKM.",
      "Jumlah mahasiswa S1 magang",
      "MBKM, PDDIKTI",
      "Mendapat pengakuan SKS dan dosen pembimbing",
      "Tahunan",
    ],
    [
      "1.3",
      "Meningkatkan pengalaman kerja mahasiswa S2",
      "Magang atau Praktek Kerja S2",
      "Mahasiswa S2 mengikuti kegiatan magang sesuai ketentuan MBKM.",
      "Jumlah mahasiswa S2 magang",
      "MBKM, PDDIKTI",
      "Tidak termasuk magang wajib pada program vokasi",
      "Tahunan",
    ],
    [
      "1.4",
      "Meningkatkan pengalaman kerja mahasiswa S3",
      "Magang atau Praktek Kerja S3",
      "Mahasiswa S3 mengikuti kegiatan magang sesuai ketentuan MBKM.",
      "Jumlah mahasiswa S3x1 magang",
      "MBKM, PDDIKTI",
      "Mendapat pengakuan SKS",
      "Tahunan",
    ],
  ];

  const magangTotal = ["", "", "", "Total", "Jumlah mahasiswa magang d3, s1, s2, s3", "", "", ""];

  const berdampakRows = [
    [
      "2.1",
      "Meningkatkan kontribusi sosial mahasiswa D3",
      "Program Mahasiswa Berdampak D3",
      "Mahasiswa S1 mengikuti program sosial, pengabdian masyarakat, pemberdayaan ekonomi rakyat, atau pembangunan infrastruktur masyarakat.",
      "Jumlah mahasiswa S1 peserta program",
      "MBKM, PDDIKTI",
      "Mendapat pengakuan SKS",
      "Tahunan",
    ],
    [
      "2.2",
      "Meningkatkan kontribusi sosial mahasiswa S1",
      "Program Mahasiswa Berdampak S1",
      "Mahasiswa D4 mengikuti program sosial dan pemberdayaan masyarakat.",
      "Jumlah mahasiswa D4 peserta program",
      "MBKM, PDDIKTI",
      "Mendapat pengakuan SKS",
      "Tahunan",
    ],
    [
      "2.3",
      "Meningkatkan kontribusi sosial mahasiswa S2",
      "Program Mahasiswa Berdampak S2",
      "Mahasiswa D3 mengikuti program sosial dan pemberdayaan masyarakat.",
      "Jumlah mahasiswa D3 peserta program",
      "MBKM, PDDIKTI",
      "Mendapat pengakuan SKS",
      "Tahunan",
    ],
    [
      "2.4",
      "Meningkatkan kontribusi sosial mahasiswa S3",
      "Program Mahasiswa Berdampak S3",
      "Mahasiswa D2 mengikuti program sosial dan pemberdayaan masyarakat.",
      "Jumlah mahasiswa D2 peserta program",
      "MBKM, PDDIKTI",
      "Mendapat pengakuan SKS",
      "Tahunan",
    ],
  ];

  const berdampakTotal = [
    "",
    "",
    "",
    "Total",
    "Jumlah mahasiswa program magang berdampak d3, s1, s2, s3",
    "",
    "",
    "",
  ];

  const pertukaranRows = [
    [
      "3.1",
      "Meningkatkan mobilitas akademik mahasiswa D3",
      "Pertukaran Pelajar D3",
      "Mahasiswa D3 mengikuti perkuliahan di perguruan tinggi lain dalam atau luar negeri.",
      "Jumlah mahasiswa S1 peserta pertukaran",
      "Sistem Akademik, MBKM",
      "Berdasarkan kerja sama perguruan tinggi",
      "Tahunan",
    ],
    [
      "3.2",
      "Meningkatkan mobilitas akademik mahasiswa S1",
      "Pertukaran Pelajar S1",
      "Mahasiswa S1 mengikuti perkuliahan di perguruan tinggi lain dalam atau luar negeri.",
      "Jumlah mahasiswa S1 peserta pertukaran",
      "Sistem Akademik, MBKM",
      "Berdasarkan kerja sama perguruan tinggi",
      "Tahunan",
    ],
    [
      "3.3",
      "Meningkatkan mobilitas akademik mahasiswa S2",
      "Pertukaran Pelajar S2",
      "Mahasiswa S2 mengikuti perkuliahan di perguruan tinggi lain dalam atau luar negeri.",
      "Jumlah mahasiswa S2 peserta pertukaran",
      "Sistem Akademik, MBKM",
      "Berdasarkan kerja sama perguruan tinggi",
      "Tahunan",
    ],
    [
      "3.4",
      "Meningkatkan mobilitas akademik mahasiswa S3",
      "Pertukaran Pelajar S3",
      "Mahasiswa S3 mengikuti perkuliahan di perguruan tinggi lain dalam atau luar negeri.",
      "Jumlah mahasiswa S3 peserta pertukaran",
      "Sistem Akademik, MBKM",
      "Berdasarkan kerja sama perguruan tinggi",
      "Tahunan",
    ],
  ];

  const pertukaranTotal = [
    "",
    "",
    "",
    "Total",
    "Jumlah mahasiswa D3, S1, S2, S3 peserta pertukaran",
    "",
    "",
    "",
  ];

  const risetRows = [
    [
      "4.1",
      "Meningkatkan keterlibatan penelitian mahasiswa D3",
      "Penelitian atau Riset D3",
      "Mahasiswa D3 melakukan penelitian bersama dosen, lembaga riset, industri, atau pemerintah.",
      "Jumlah mahasiswa D3 penelitian",
      "LPPM, MBKM",
      "Mendapat pengakuan SKS",
      "Tahunan",
    ],
    [
      "4.2",
      "Meningkatkan keterlibatan penelitian mahasiswa S1",
      "Penelitian atau Riset S1",
      "Mahasiswa S1 melakukan penelitian bersama dosen atau mitra eksternal.",
      "Jumlah mahasiswa S1 penelitian",
      "LPPM, MBKM",
      "Mendapat pengakuan SKS",
      "Tahunan",
    ],
    [
      "4.3",
      "Meningkatkan keterlibatan penelitian mahasiswa S2",
      "Penelitian atau Riset S2",
      "Mahasiswa S2 melakukan penelitian bersama dosen atau mitra eksternal.",
      "Jumlah mahasiswa S2 penelitian",
      "LPPM, MBKM",
      "Mendapat pengakuan SKS",
      "Tahunan",
    ],
    [
      "4.4",
      "Meningkatkan keterlibatan penelitian mahasiswa S3",
      "Penelitian atau Riset S3",
      "Mahasiswa S3 melakukan penelitian bersama dosen atau mitra eksternal.",
      "Jumlah mahasiswa S3 penelitian",
      "LPPM, MBKM",
      "Mendapat pengakuan SKS",
      "Tahunan",
    ],
  ];

  const risetTotal = ["", "", "", "Total", "Jumlah mahasiswa D3, S1, S2, S3 penelitian", "", "", ""];

  const prestasiRows = [
    [
      "5.1",
      "Meningkatkan prestasi mahasiswa D3",
      "Prestasi Mahasiswa D3",
      "Mahasiswa D3 meraih prestasi minimal tingkat provinsi, nasional, atau internasional.",
      "Jumlah mahasiswa D3 berprestasi",
      "Sistem Kemahasiswaan",
      "Dibuktikan sertifikat yang divalidasi prodi",
      "Tahunan",
    ],
    [
      "5.2",
      "Meningkatkan prestasi mahasiswa S1",
      "Prestasi Mahasiswa S1",
      "Mahasiswa S1 meraih prestasi minimal tingkat provinsi, nasional, atau internasional.",
      "Jumlah mahasiswa S1 berprestasi",
      "Sistem Kemahasiswaan",
      "Dibuktikan sertifikat yang divalidasi prodi",
      "Tahunan",
    ],
    [
      "5.3",
      "Meningkatkan prestasi mahasiswa S2",
      "Prestasi Mahasiswa S2",
      "Mahasiswa S2 meraih prestasi minimal tingkat provinsi, nasional, atau internasional.",
      "Jumlah mahasiswa S2 berprestasi",
      "Sistem Kemahasiswaan",
      "Dibuktikan sertifikat yang divalidasi prodi",
      "Tahunan",
    ],
    [
      "5.4",
      "Meningkatkan prestasi mahasiswa S3",
      "Prestasi Mahasiswa S3",
      "Mahasiswa S3 meraih prestasi minimal tingkat provinsi, nasional, atau internasional.",
      "Jumlah mahasiswa S3 berprestasi",
      "Sistem Kemahasiswaan",
      "Dibuktikan sertifikat yang divalidasi prodi",
      "Tahunan",
    ],
  ];

  const prestasiTotal = ["", "", "", "Total", "Jumlah mahasiswa D3, S1, S2, S3 berprestasi", "", "", ""];
  return { headers, magangRows, magangTotal, berdampakRows, berdampakTotal, pertukaranRows, pertukaranTotal, risetRows, risetTotal, prestasiRows, prestasiTotal };
})();

export const iku4 = (() => {
  const headers = [
    "No",
    "Sasaran",
    "Indikator Kinerja Utama",
    "Uraian Penjelasan",
    "Jumlah Kuantitatif",
    "Jumlah/Persentase",
    "Sumber Data",
    "Keterangan Lanjut",
    "Terakhir Diupdate",
  ];

  const rows = [
    [
      "1",
      "Peningkatan rekognisi internasional dosen melalui publikasi ilmiah",
      "Jurnal ilmiah, buku akademik, dan chapter dalam buku akademik",
      "Publikasi terindeks lembaga global bereputasi, dipresentasikan pada konferensi internasional, atau diterbitkan pada media dengan pembaca internasional",
      "…. Dosen",
      "….%",
      "Scopus, WoS, SINTA, LPPM",
      "Dibuktikan dengan artikel, prosiding, atau sertifikat seminar internasional",
      "….",
    ],
    [
      "2",
      "Peningkatan kontribusi akademik global dosen",
      "Karya rujukan (handbook, guideline, manual, textbook, monograf, ensiklopedia, kamus)",
      "Diterbitkan penerbit internasional dan digunakan komunitas akademik internasional",
      "…. Dosen",
      "….%",
      "LPPM, Fakultas",
      "Memiliki ISBN dan bukti penggunaan internasional",
      "….",
    ],
    [
      "3",
      "Peningkatan rekognisi melalui pembelajaran global",
      "Studi Kasus",
      "Digunakan sebagai bahan pembelajaran atau penelitian pada perguruan tinggi luar negeri",
      "…. Dosen",
      "….%",
      "Fakultas, LPPM",
      "Dibuktikan dengan surat penggunaan atau kerja sama akademik",
      "….",
    ],
    [
      "4",
      "Peningkatan implementasi hasil penelitian",
      "Laporan penelitian untuk mitra",
      "Penelitian diterapkan oleh lembaga pemerintah, perusahaan, organisasi internasional atau multilateral",
      "…. Dosen",
      "….%",
      "LPPM, Mitra",
      "Terdapat bukti implementasi hasil penelitian",
      "….",
    ],
    [
      "5",
      "Peningkatan hilirisasi hasil riset",
      "Produk fisik, digital, dan algoritme (termasuk prototipe)",
      "Mendapat penghargaan internasional, digunakan institusi asing, atau memiliki kemitraan internasional",
      "…. Dosen",
      "….%",
      "HKI, LPPM",
      "Produk telah digunakan atau diadopsi pihak luar negeri",
      "….",
    ],
    [
      "6",
      "Peningkatan inovasi melalui kolaborasi internasional",
      "Pengembangan invensi dengan mitra",
      "Invensi dikembangkan bersama mitra internasional atau multinasional",
      "…. Dosen",
      "….%",
      "LPPM, Kerja Sama",
      "Terdapat dokumen kerja sama dan luaran bersama",
      "….",
    ],
    [
      "7",
      "Peningkatan rekognisi internasional bidang seni",
      "Visual, audio, audio-visual, pertunjukan (performance)",
      "Karya dipamerkan, dipertunjukkan, atau memperoleh penghargaan internasional",
      "…. Dosen",
      "….%",
      "Fakultas, LPPM",
      "Terdapat katalog pameran, festival, atau penghargaan internasional",
      "….",
    ],
    [
      "8",
      "Peningkatan rekognisi internasional bidang desain",
      "Desain konsep, desain produk, desain komunikasi visual, desain arsitektur, desain kriya",
      "Karya tercantum pada katalog internasional, dipamerkan, atau memperoleh penghargaan internasional",
      "…. Dosen",
      "….%",
      "Fakultas, HKI",
      "Dibuktikan dengan katalog atau sertifikat penghargaan",
      "….",
    ],
    [
      "9",
      "Peningkatan pelestarian budaya yang diakui internasional",
      "Karya preservasi (contoh: modernisasi seni tari daerah)",
      "Mendapat pendanaan internasional, ditampilkan pada festival internasional, atau memperoleh penghargaan internasional",
      "…. Dosen",
      "….%",
      "Fakultas, LPPM",
      "Dibuktikan dengan dokumentasi kegiatan dan penghargaan",
      "….",
    ],
  ];
  return { headers, rows };
})();

export const iku5 = (() => {
  const headers = ["No", "Jenis Luaran IKU 5", "Jumlah (Judul/Produk)"];

  const rows = [
    ["1", "Jurnal ilmiah hasil kolaborasi", "5 artikel"],
    ["2", "Buku akademik hasil kolaborasi", "2 buku"],
    ["3", "Chapter dalam buku akademik hasil kolaborasi", "3 chapter"],
    ["4", "Handbook hasil kolaborasi", "1 handbook"],
    ["5", "Guideline/Pedoman hasil kolaborasi", "2 dokumen"],
    ["6", "Manual hasil kolaborasi", "1 manual"],
    ["7", "Textbook hasil kolaborasi", "1 buku"],
    ["8", "Monograf hasil kolaborasi", "1 monograf"],
    ["9", "Ensiklopedia hasil kolaborasi", "0"],
    ["10", "Kamus hasil kolaborasi", "0"],
    ["11", "Studi kasus kolaborasi", "4 studi kasus"],
    ["12", "Produk fisik hasil kolaborasi", "3 produk"],
    ["13", "Produk digital hasil kolaborasi", "2 aplikasi/sistem"],
    ["14", "Algoritme hasil kolaborasi", "1 algoritme"],
    ["15", "Prototipe hasil kolaborasi", "2 prototipe"],
    ["16", "Pengembangan invensi dengan mitra", "3 invensi"],
    ["17", "Karya visual hasil kolaborasi", "2 karya"],
    ["18", "Karya audio hasil kolaborasi", "1 karya"],
    ["19", "Karya audiovisual hasil kolaborasi", "1 karya"],
    ["20", "Karya pertunjukan (performance) hasil kolaborasi", "2 pertunjukan"],
  ];
  return { headers, rows };
})();

export const iku6 = (() => {
  const headers = [
    "No",
    "Jenis Publikasi Bereputasi Internasional",
    "Jumlah",
    "Bobot",
    "Nilai Bobot",
    "Jumlah Kolaborasi Internasional",
    "Nilai Bonus (0,25 × Jumlah Kolaborasi)",
  ];

  const rows = [
    ["1", "Artikel Jurnal Q1", "10", "1,00", "10,00", "4", "1,00"],
    ["2", "Artikel Jurnal Q2", "8", "0,75", "6,00", "2", "0,50"],
    ["3", "Artikel Jurnal Q3", "5", "0,50", "2,50", "1", "0,25"],
    ["4", "Artikel Jurnal Q4", "4", "0,25", "1,00", "0", "0,00"],
    ["5", "Prosiding Internasional Scopus/WoS", "6", "0,25", "1,50", "1", "0,25"],
  ];
  return { headers, rows };
})();

export const iku7 = (() => {
  const headers = ["No", "SDGs", "Contoh Program/Kegiatan yang Diakui", "Jumlah Kegiatan"];

  const rows = [
    [
      "1",
      "SDG 1 – Tanpa Kemiskinan (No Poverty)",
      "Beasiswa mahasiswa kurang mampu, KIP Kuliah, pemberdayaan UMKM desa, pelatihan peningkatan pendapatan masyarakat",
      "12",
    ],
    [
      "2",
      "SDG 4 – Pendidikan Berkualitas (Quality Education)",
      "Pengembangan kurikulum, MBKM, pelatihan guru, literasi digital, penelitian pendidikan, penyediaan akses belajar",
      "25",
    ],
    [
      "3",
      "SDG 17 – Kemitraan untuk Mencapai Tujuan (Partnerships for the Goals)",
      "MoU/MoA dengan industri, pemerintah, sekolah, universitas luar negeri, program kolaborasi riset",
      "18",
    ],
    [
      "4",
      "SDG 3 – Kehidupan Sehat dan Sejahtera (SDG Pilihan 1)",
      "Penelitian kesehatan, program pencegahan stunting, pemeriksaan kesehatan masyarakat, kampanye kesehatan mental",
      "10",
    ],
    [
      "5",
      "SDG 8 – Pekerjaan Layak dan Pertumbuhan Ekonomi (SDG Pilihan 2)",
      "Inkubator bisnis, pelatihan kewirausahaan, pendampingan UMKM, program magang industri",
      "8",
    ],
  ];
  return { headers, rows };
})();

export const iku8 = (() => {
  const headers = [
    "No",
    "Nama SDM",
    "NIDN/NIP",
    "Jabatan",
    "Bentuk Keterlibatan",
    "Tingkat Kebijakan",
    "Nama Kebijakan/Kegiatan",
    "Instansi Mitra",
  ];

  const rows = [
    [
      "1",
      "Dr. Ahmad Fauzi, S.T., M.T.",
      "0012345678",
      "Dosen",
      "Anggota Tim Penyusun",
      "Nasional",
      "Penyusunan Rancangan Permen tentang Transformasi Digital Pendidikan Tinggi",
      "Kemdiktisaintek",
    ],
    [
      "2",
      "Dr. Siti Rahma, M.Pd.",
      "0023456789",
      "Dosen",
      "Narasumber/Ahli",
      "Nasional",
      "FGD Kebijakan MBKM Nasional",
      "Kemdiktisaintek",
    ],
    [
      "3",
      "Dr. Budi Santoso, M.Si.",
      "0034567890",
      "Peneliti",
      "Kontributor Kajian",
      "Nasional",
      "Kajian Kebijakan Hilirisasi Riset",
      "BRIN",
    ],
    [
      "4",
      "Dr. Rina Wulandari, M.Kes.",
      "0045678901",
      "Dosen",
      "Anggota Tim Penyusun",
      "Daerah",
      "Penyusunan Perda Penanggulangan Stunting",
      "Pemerintah Provinsi",
    ],
    [
      "5",
      "Dr. Dedi Prasetyo, M.P.",
      "0056789012",
      "Dosen",
      "Narasumber/Ahli",
      "Daerah",
      "Penyusunan RPJMD Kabupaten",
      "Bappeda Kabupaten",
    ],
    [
      "6",
      "Dr. Sri Wahyuni, M.Kom.",
      "0067890123",
      "Dosen",
      "Kontributor Kajian",
      "Daerah",
      "Kajian Smart City Daerah",
      "Pemerintah Kota",
    ],
    [
      "7",
      "Dr. Andi Kurniawan, M.T.",
      "0078901234",
      "Dosen",
      "Anggota Tim Penyusun",
      "Industri",
      "Penyusunan Standar Operasional Produksi",
      "PT Industri Maju",
    ],
    [
      "8",
      "Dr. Maya Putri, M.M.",
      "0089012345",
      "Dosen",
      "Narasumber/Ahli",
      "Industri",
      "Penyusunan Pedoman Tata Kelola Perusahaan",
      "PT BUMN X",
    ],
    [
      "9",
      "Dr. Rudi Hartono, S.H., M.H.",
      "0090123456",
      "Dosen",
      "Saksi Ahli",
      "Nasional/Daerah",
      "Perkara Lingkungan Hidup",
      "Pengadilan Negeri",
    ],
    [
      "10",
      "Dr. Nur Aisyah, M.Pd.",
      "0011223344",
      "Dosen",
      "Anggota Tim Penyusun",
      "Daerah",
      "Penyusunan Standar Pelayanan Pendidikan",
      "Dinas Pendidikan",
    ],
  ];
  return { headers, rows };
})();

export const iku9 = (() => {
  const headers = ["No", "Sumber Pendapatan", "Kategori", "Mitra/Unit", "Realisasi (Rp)", "Bukti"];

  const rows = [
    ["1", "Hibah Penelitian Kemendikbud", "Riset & Inovasi", "Kemendikbud", "500.000.000", "Kontrak Hibah"],
    ["2", "Penelitian Kerja Sama Industri", "Riset & Inovasi", "PT ABC", "300.000.000", "MoA & Invoice"],
    ["3", "Royalti HKI/Paten", "Riset & Inovasi", "Direktorat HKI", "50.000.000", "Bukti Royalti"],
    ["4", "Pelatihan Sertifikasi Profesi", "Kerja Sama & Layanan", "LSP XYZ", "150.000.000", "Laporan Keuangan"],
    ["5", "Jasa Laboratorium", "Kerja Sama & Layanan", "Industri Mitra", "100.000.000", "Invoice"],
    ["6", "Sewa Gedung Aula", "Unit Bisnis", "Internal/Eksternal", "75.000.000", "Bukti Sewa"],
    ["7", "Kantin Kampus", "Unit Bisnis", "Unit Usaha", "60.000.000", "Laporan Pendapatan"],
    ["8", "Penerbitan Jurnal & Buku", "Unit Bisnis", "Penerbit Universitas", "40.000.000", "Laporan Keuangan"],
  ];

  const totalRow = ["Total Pendapatan Non Mahasiswa", "", "", "1.275.000.000", ""];
  return { headers, rows, totalRow };
})();

export const iku10 = (() => {
  const headers = [
    "No",
    "Unit Kerja/Fakultas",
    "Jenis Usulan",
    "Tahun",
    "Status Pengajuan",
    "Nomor Surat Usulan",
    "Bukti Pengajuan",
  ];

  const rows = [
    ["1", "Fakultas Teknik", "WBK", "2025", "Diajukan", "001/ZI/FT/2025", "Surat Usulan"],
    ["2", "Fakultas Ekonomi dan Bisnis", "WBK", "2025", "Diajukan", "002/ZI/FEB/2025", "Surat Usulan"],
    ["3", "Fakultas Hukum", "WBBM", "2025", "Diajukan", "003/ZI/FH/2025", "Surat Usulan"],
    ["4", "Biro Akademik dan Kemahasiswaan", "WBK", "2025", "Diajukan", "004/ZI/BAK/2025", "Surat Usulan"],
    ["5", "LPPM", "WBK", "2025", "Diajukan", "005/ZI/LPPM/2025", "Surat Usulan"],
  ];

  const totalRow = ["Total Unit Kerja Mengusulkan ZI", "", "", "", "", "5 Unit"];
  return { headers, rows, totalRow };
})();

export const iku11 = (() => {
  const wtpHeaders = ["No", "Tahun Audit", "Auditor", "Opini Audit", "Nomor Laporan", "Tanggal Audit", "File Bukti"];

  const wtpRows = [
    ["1", "2025", "BPK RI", "WTP", "12/LHP/XIX/2025", "15-03-2025", "PDF"],
    ["2", "2024", "BPK RI", "WTP", "10/LHP/XIX/2024", "20-03-2024", "PDF"],
  ];

  const sakipHeaders = ["No", "Tahun", "Nilai SAKIP", "Predikat", "Evaluator", "Nomor SK/Hasil Evaluasi", "File Bukti"];

  const sakipRows = [
    ["1", "2025", "85", "A", "KemenPANRB", "SAKIP-2025-001", "PDF"],
    ["2", "2024", "82", "A", "KemenPANRB", "SAKIP-2024-001", "PDF"],
  ];

  const pelanggaranHeaders = [
    "No",
    "Nomor Laporan",
    "Tanggal",
    "Jenis Pelanggaran",
    "Unit Terlapor",
    "Status Verifikasi",
    "Status Tindak Lanjut",
  ];

  const pelanggaranRows = [
    ["1", "AIA-2025-001", "10-01-2025", "Plagiarisme", "Fakultas Teknik", "Terverifikasi", "Selesai"],
    ["2", "AIA-2025-002", "15-03-2025", "Falsifikasi Data", "Fakultas MIPA", "Terverifikasi", "Proses"],
    ["3", "AIA-2025-003", "01-05-2025", "Pelanggaran Etika Publikasi", "Fakultas Kedokteran", "Terverifikasi", "Selesai"],
  ];
  return { wtpHeaders, wtpRows, sakipHeaders, sakipRows, pelanggaranHeaders, pelanggaranRows };
})();

export const mhsJumlah = (() => {
  const prodiRows = [
    { jurusan: "S1 Teknik Informatika", fakultas: "Teknik", aktif: 1200, cuti: 45, nonAktif: 12, total: 1257 },
    { jurusan: "S1 Sistem Informasi", fakultas: "Teknik", aktif: 980, cuti: 30, nonAktif: 8, total: 1018 },
    { jurusan: "S1 Manajemen", fakultas: "Ekonomi", aktif: 1450, cuti: 60, nonAktif: 25, total: 1535 },
    { jurusan: "S1 Akuntansi", fakultas: "Ekonomi", aktif: 1100, cuti: 40, nonAktif: 15, total: 1155 },
    { jurusan: "S1 Kedokteran Umum", fakultas: "Kedokteran", aktif: 600, cuti: 10, nonAktif: 2, total: 612 },
  ];
  return { prodiRows };
})();

export const mhsBaru = (() => {
  const facultyRows: FacultyRow[] = [
    {
      fakultas: "Teknik",
      pendaftar: 4250,
      lulus: 240,
      registrasi: 225,
      rasio: "1:18",
      rasioClassName: "bg-red-100 text-red-700",
    },
    {
      fakultas: "Ekonomi & Bisnis",
      pendaftar: 2100,
      lulus: 180,
      registrasi: 172,
      rasio: "1:12",
      rasioClassName: "bg-emerald-100 text-emerald-800",
    },
    {
      fakultas: "Ilmu Komputer",
      pendaftar: 3800,
      lulus: 320,
      registrasi: 290,
      rasio: "1:12",
      rasioClassName: "bg-red-100 text-red-700",
    },
    {
      fakultas: "Kedokteran",
      pendaftar: 1950,
      lulus: 210,
      registrasi: 200,
      rasio: "1:9",
      rasioClassName: "bg-slate-100 text-slate-600",
    },
    {
      fakultas: "Hukum",
      pendaftar: 1200,
      lulus: 150,
      registrasi: 135,
      rasio: "1:8",
      rasioClassName: "bg-slate-100 text-slate-600",
    },
  ];
  return { facultyRows };
})();

export const mhsLulusan = (() => {
  const years = ["2022", "2023", "2024", "2025", "2026"];

  const pivotRows = [
    { jenjang: "Diploma III", values: [138, 132, 167, 167, 22], total: 626 },
    { jenjang: "Diploma IV", values: [21, 8, 12, 77, 30], total: 148 },
    { jenjang: "Profesi", values: [671, 642, 3918, 11161, 1321], total: 17713 },
    { jenjang: "Sarjana", values: [4733, 4716, 4763, 5397, 2218], total: 21827 },
    { jenjang: "Magister", values: [631, 497, 508, 439, 188], total: 2263 },
    { jenjang: "Doktor", values: [42, 64, 80, 78, 42], total: 306 },
  ];

  const columnTotals = [6236, 6059, 9448, 17319, 3821];

  const grandTotal = 42883;

  const tepatWaktu = [1240, 1580, 1420, 1890, 2140];

  const terlambat = [310, 240, 380, 210, 190];

  const programRows = [
    { prodi: "Teknik Informatika", fakultas: "Ilmu Komputer", jenjang: "S1", tepat: 450, terlambat: 32, total: 482 },
    { prodi: "Manajemen", fakultas: "Ekonomi & Bisnis", jenjang: "S1", tepat: 620, terlambat: 45, total: 665 },
    { prodi: "Teknik Industri", fakultas: "Teknik", jenjang: "S1", tepat: 380, terlambat: 58, total: 438 },
    { prodi: "Akuntansi", fakultas: "Ekonomi & Bisnis", jenjang: "S1", tepat: 510, terlambat: 22, total: 532 },
    { prodi: "Sistem Informasi", fakultas: "Ilmu Komputer", jenjang: "S1", tepat: 290, terlambat: 15, total: 305 },
    { prodi: "Ilmu Hukum", fakultas: "Hukum", jenjang: "S1", tepat: 415, terlambat: 82, total: 497 },
  ];
  return { years, pivotRows, columnTotals, grandTotal, tepatWaktu, terlambat, programRows };
})();

export const mhsSebaran = (() => {
  const provinces = [
    { name: "DKI Jakarta", value: 15420 },
    { name: "Jawa Barat", value: 13890 },
    { name: "Jawa Tengah", value: 12450 },
    { name: "Jawa Timur", value: 11210 },
    { name: "Daerah Istimewa Yogyakarta", value: 7650 },
    { name: "Banten", value: 5430 },
    { name: "Sumatera Utara", value: 4210 },
    { name: "Sumatera Barat", value: 1980 },
    { name: "Riau", value: 1840 },
    { name: "Kepulauan Riau", value: 1420 },
    { name: "Jambi", value: 1150 },
    { name: "Sumatera Selatan", value: 2310 },
    { name: "Kepulauan Bangka Belitung", value: 890 },
    { name: "Bengkulu", value: 920 },
    { name: "Lampung", value: 1640 },
    { name: "Bali", value: 2120 },
    { name: "Nusa Tenggara Barat", value: 1280 },
    { name: "Nusa Tenggara Timur", value: 1450 },
    { name: "Kalimantan Barat", value: 980 },
    { name: "Kalimantan Tengah", value: 850 },
    { name: "Kalimantan Selatan", value: 1120 },
    { name: "Kalimantan Timur", value: 1540 },
    { name: "Kalimantan Utara", value: 420 },
    { name: "Sulawesi Utara", value: 890 },
    { name: "Gorontalo", value: 450 },
    { name: "Sulawesi Tengah", value: 720 },
    { name: "Sulawesi Barat", value: 410 },
    { name: "Sulawesi Selatan", value: 3890 },
    { name: "Sulawesi Tenggara", value: 820 },
    { name: "Maluku", value: 640 },
    { name: "Maluku Utara", value: 510 },
    { name: "Papua", value: 840 },
    { name: "Papua Barat", value: 480 },
    { name: "Papua Tengah", value: 320 },
    { name: "Papua Pegunungan", value: 280 },
    { name: "Papua Selatan", value: 210 },
    { name: "Papua Barat Daya", value: 240 },
  ];

  // Displayed exactly as in the source design: "Ibu Kota Nusantara" appears in place of Aceh.
  return { provinces };
})();

export const dosenStatistik = (() => {
  const TOTAL_DOSEN = 1248;

  const fakultasData: { fakultas: string; values: [number, number, number] }[] = [
    { fakultas: "Teknik", values: [12, 159, 74] },
    { fakultas: "Kedokteran", values: [6, 110, 82] },
    { fakultas: "Ekonomi & Bisnis", values: [10, 144, 58] },
    { fakultas: "Ilmu Budaya", values: [12, 102, 42] },
    { fakultas: "MIPA", values: [8, 114, 62] },
    { fakultas: "Hukum", values: [5, 59, 56] },
  ];

  const kepegawaian = [
    { label: "Tetap", sublabel: "PNS/Yayasan", value: 973, colorClassName: "bg-[#006b44]" },
    { label: "Kontrak", sublabel: "Luar Biasa", value: 275, colorClassName: "bg-[#446464]" },
  ];
  return { TOTAL_DOSEN, fakultasData, kepegawaian };
})();

export const publikasi = (() => {
  const trendData: { tahun: string; values: [number, number, number] }[] = [
    { tahun: "2022", values: [120, 85, 45] },
    { tahun: "2023", values: [135, 90, 60] },
    { tahun: "2024", values: [150, 110, 52] },
    { tahun: "2025", values: [180, 105, 48] },
    { tahun: "2026", values: [210, 95, 75] },
  ];

  const kategori = [
    { label: "Scopus Q1", value: 245, percent: 70, highlight: true },
    { label: "Scopus Q2-Q4", value: 857, percent: 50, highlight: false },
  ];

  const publikasiTerbaru: {
    judul: string;
    penulis: string;
    jenis: JenisPublikasi;
    jurnal: string;
    tahun: string;
  }[] = [
    {
      judul: "Analysis of Machine Learning in Academic Governance",
      penulis: "Dr. Ahmad Faisal, et al.",
      jenis: "Internasional",
      jurnal: "IEEE Access",
      tahun: "2026",
    },
    {
      judul: "Implementasi Kurikulum Merdeka di Pendidikan Tinggi",
      penulis: "Siti Aminah, M.Pd.",
      jenis: "Nasional",
      jurnal: "Jurnal Pendidikan",
      tahun: "2026",
    },
    {
      judul: "Sustainable Energy Sources in Tropical Regions",
      penulis: "Prof. Budi Santoso",
      jenis: "Internasional",
      jurnal: "Nature Sustainability",
      tahun: "2023",
    },
    {
      judul: "Digital Transformation of University Administration",
      penulis: "Rian Hidayat",
      jenis: "Prosiding",
      jurnal: "ICET Series",
      tahun: "2023",
    },
    {
      judul: "Studi Komparasi Bibliometrik Publikasi Dosen",
      penulis: "Tim Pusat Data",
      jenis: "Nasional",
      jurnal: "Jurnal Informetrika",
      tahun: "2023",
    },
  ];
  return { trendData, kategori, publikasiTerbaru };
})();

export const penelitian = (() => {
  const trenKegiatan = [
    { tahun: "2022", penelitian: 140, pengabdian: 90 },
    { tahun: "2023", penelitian: 160, pengabdian: 110 },
    { tahun: "2024", penelitian: 155, pengabdian: 130 },
    { tahun: "2025", penelitian: 180, pengabdian: 145 },
    { tahun: "2026", penelitian: 195, pengabdian: 160 },
  ];

  const sumberPendanaan = [
    { label: "Internal Institusi", percent: 55, barClassName: "bg-[#005032]" },
    { label: "Hibah Nasional", percent: 30, barClassName: "bg-[#82d8a8]" },
    { label: "Kerjasama Internasional", percent: 15, barClassName: "bg-[#446464]" },
  ];

  const kegiatanTerbaru: {
    judul: string;
    ketua: string;
    jenis: string;
    sumberDana: string;
    status: StatusKegiatan;
  }[] = [
    {
      judul: "Analisis Big Data untuk Prediksi",
      ketua: "Prof. Dr. Ir. Sudarsono",
      jenis: "Penelitian",
      sumberDana: "Hibah Nasional",
      status: "Selesai",
    },
    {
      judul: "Pemberdayaan UMKM Digital di…",
      ketua: "Dr. Maria Ulfa, M.M.",
      jenis: "Pengabdian",
      sumberDana: "Internal",
      status: "On-Going",
    },
    {
      judul: "Studi Ketahanan Pangan…",
      ketua: "Agus Setiawan, Ph.D.",
      jenis: "Penelitian",
      sumberDana: "Internasional",
      status: "Verifikasi",
    },
    {
      judul: "Optimasi Jaringan Listrik…",
      ketua: "Ir. Bambang Triyono",
      jenis: "Penelitian",
      sumberDana: "Internal",
      status: "On-Going",
    },
    {
      judul: "Pelatihan Pengolahan Limbah…",
      ketua: "Dr. Sari Widiastuti",
      jenis: "Pengabdian",
      sumberDana: "Hibah Nasional",
      status: "Selesai",
    },
  ];
  return { trenKegiatan, sumberPendanaan, kegiatanTerbaru };
})();

export const proposalMasuk = (() => {
  const chartData: { tahun: string; values: [number, number, number, number] }[] = [
    { tahun: "2021", values: [290, 160, 1048, 123] },
    { tahun: "2022", values: [340, 220, 815, 158] },
    { tahun: "2023", values: [409, 250, 903, 163] },
    { tahun: "2024", values: [440, 280, 980, 180] },
    { tahun: "2025", values: [480, 310, 1050, 200] },
    { tahun: "2026", values: [520, 350, 1140, 230] },
  ];

  const tableRows: ProposalFakultasRow[] = [
    { fakultas: "Pertanian", values: [113, 159, 138, 150, 165, 180] },
    { fakultas: "Peternakan", values: [60, 41, 28, 35, 42, 50] },
    { fakultas: "Ekonomi dan Bisnis", values: [160, 180, 192, 210, 230, 255] },
    { fakultas: "Hukum", values: [123, 158, 163, 180, 200, 230] },
    { fakultas: "Kedokteran dan Ilmu Kesehatan", values: [113, 226, 223, 245, 270, 300] },
    { fakultas: "Keguruan dan Ilmu Pendidikan", values: [290, 340, 409, 450, 500, 560] },
  ];
  return { chartData, tableRows };
})();

export const proposalDidanai = (() => {
  const chartData: { tahun: string; values: [number, number, number, number] }[] = [
    { tahun: "2022", values: [375, 180, 975, 60] },
    { tahun: "2023", values: [450, 225, 1050, 75] },
    { tahun: "2024", values: [525, 300, 825, 150] },
    { tahun: "2025", values: [630, 345, 915, 180] },
    { tahun: "2026", values: [675, 420, 1020, 225] },
  ];

  const tableRows: ProposalFakultasRow[] = [
    { fakultas: "Pertanian", values: [113, 159, 138, 0, 0, 0] },
    { fakultas: "Peternakan", values: [60, 41, 28, 0, 0, 0] },
    { fakultas: "Ekonomi dan Bisnis", values: [160, 180, 192, 0, 0, 0] },
    { fakultas: "Hukum", values: [123, 158, 163, 0, 0, 0] },
    { fakultas: "Kedokteran dan Ilmu Kesehatan", values: [113, 226, 223, 0, 0, 0] },
    { fakultas: "Keguruan dan Ilmu Pendidikan", values: [290, 340, 409, 0, 0, 0] },
  ];

  const rincian = [
    { tahun: "2021", masuk: 2027, kuota: 1886, didanai: 1352 },
    { tahun: "2022", masuk: 2066, kuota: 1299, didanai: 976 },
    { tahun: "2023", masuk: 2222, kuota: 1350, didanai: 1084 },
    { tahun: "2024", masuk: 0, kuota: 1351, didanai: 0 },
    { tahun: "2025", masuk: 0, kuota: 1064, didanai: 0 },
    { tahun: "2026", masuk: 0, kuota: 868, didanai: 0 },
  ];
  return { chartData, tableRows, rincian };
})();

export const mitra = (() => {
  const trenKerjasama = [
    { label: "2020", values: [140, 90] },
    { label: "2021", values: [160, 110] },
    { label: "2022", values: [155, 130] },
    { label: "2023", values: [180, 145] },
    { label: "2024", values: [195, 160] },
  ];

  const kategoriMitra = [
    { label: "Industri & Korporasi", percent: 45 },
    { label: "Instansi Pemerintah", percent: 28 },
    { label: "Perguruan Tinggi Lain", percent: 18 },
    { label: "LSM / NGO", percent: 9 },
  ];

  const kerjasamaTerbaru: { mitra: string; jenis: string; status: StatusKerjasama; masaBerlaku: string }[] = [
    { mitra: "PT. Teknologi Masa Depan", jenis: "Magang & Rekrutmen", status: "Aktif", masaBerlaku: "12 Des 2026" },
    { mitra: "University of Global Science", jenis: "Penelitian Kolaboratif", status: "Aktif", masaBerlaku: "20 Jan 2025" },
    { mitra: "Dinas Pendidikan Provinsi", jenis: "Pendidikan & Pelatihan", status: "Berakhir", masaBerlaku: "01 Okt 2023" },
    { mitra: "BioPharma Research Institute", jenis: "Penelitian Terapan", status: "Aktif", masaBerlaku: "15 Mei 2027" },
  ];
  return { trenKerjasama, kategoriMitra, kerjasamaTerbaru };
})();

export const mitraDokumen = (() => {
  const fakultasData: { fakultas: string; values: [number, number, number] }[] = [
    { fakultas: "Fakultas Pertanian", values: [79, 35, 148] },
    { fakultas: "Fakultas Sains dan Teknologi", values: [43, 7, 123] },
    { fakultas: "Fakultas Ekonomi dan Bisnis", values: [91, 38, 156] },
    { fakultas: "Fakultas Hukum", values: [45, 40, 10] },
    { fakultas: "Fakultas Kedokteran dan Ilmu Kesehatan", values: [216, 156, 35] },
    { fakultas: "Fakultas Keguruan dan Ilmu Pendidikan", values: [151, 22, 244] },
    { fakultas: "Fakultas Peternakan", values: [54, 6, 5] },
  ];

  const rincian: {
    mitra: string;
    fakultas: string;
    jenis: JenisDokumen;
    status: StatusDokumen;
    masaBerlaku: string;
  }[] = [
    { mitra: "PT Bank Mandiri (Persero) Tbk", fakultas: "Ekonomi & Bisnis", jenis: "MOU", status: "Aktif", masaBerlaku: "12 Des 2026" },
    { mitra: "Huawei Technologies Co., Ltd.", fakultas: "Teknik Informatika", jenis: "MOA", status: "Aktif", masaBerlaku: "05 Okt 2025" },
    { mitra: "Kementerian Sosial RI", fakultas: "Ilmu Budaya", jenis: "IA", status: "Kadaluarsa", masaBerlaku: "20 Jan 2024" },
    { mitra: "Google Inc. (Education Center)", fakultas: "Multidisiplin", jenis: "MOU", status: "Perpanjangan", masaBerlaku: "18 Jun 2024" },
  ];
  return { fakultasData, rincian };
})();

export const keuangan = (() => {
  const sebaranPendapatan = [
    { label: "PNBP Akademik", percent: 60, color: "#006b44", dotClassName: "bg-[#006b44]" },
    { label: "Hibah Riset", percent: 25, color: "#5fd8a5", dotClassName: "bg-[#5fd8a5]" },
    { label: "Kerjasama Industri", percent: 15, color: "#8ef5c4", dotClassName: "bg-[#8ef5c4]" },
  ];

  const realisasiUnit = [
    { unit: "Fakultas Teknik", terpakai: 78 },
    { unit: "Fakultas Kedokteran", terpakai: 92 },
    { unit: "Direktorat Riset", terpakai: 45 },
    { unit: "Lembaga Kemahasiswaan", terpakai: 64 },
  ];

  const kesehatanFinansial = [
    { judul: "Kapasitas Operasional", keterangan: "Cadangan kas mencukupi untuk 12 bulan.", aman: true },
    { judul: "Efisiensi Biaya SDM", keterangan: "Rasio gaji terhadap PNBP di bawah 45%.", aman: true },
    { judul: "Penyerapan Hibah", keterangan: "Beberapa proyek riset mengalami delay admin.", aman: false },
  ];
  return { sebaranPendapatan, realisasiUnit, kesehatanFinansial };
})();

export const integritas = (() => {
  const usulan: {
    unit: string;
    lokasi: string;
    kategori: "WBK" | "WBBM";
    status: StatusUsulan;
    tanggal: string;
  }[] = [
    { unit: "Fakultas Teknik", lokasi: "Kampus Terpadu", kategori: "WBBM", status: "Diajukan ke KemenPAN-RB", tanggal: "12 Mei 2026" },
    { unit: "Fakultas Kedokteran", lokasi: "Kesehatan Terpadu", kategori: "WBK", status: "Verifikasi Internal TPI", tanggal: "10 Mei 2026" },
    { unit: "Biro Akademik", lokasi: "Administrasi Pusat", kategori: "WBK", status: "Perbaikan Dokumen", tanggal: "08 Mei 2026" },
    { unit: "Pascasarjana", lokasi: "Pusat Penelitian", kategori: "WBBM", status: "Diterima", tanggal: "05 Mei 2026" },
  ];
  return { usulan };
})();

export const akuntabilitas = (() => {
  const predikatSakip = [
    { label: "CC", dotClassName: "bg-[#b91c1c]" },
    { label: "B", dotClassName: "bg-[#fbbf24]" },
    { label: "BB", dotClassName: "bg-[#f59e0b]" },
    { label: "A", dotClassName: "bg-[#003421]", active: true },
    { label: "AA", dotClassName: "bg-[#006b44]" },
  ];

  const anjaniData: { bulan: string; values: [number, number, number] }[] = [
    { bulan: "Jan", values: [12, 5, 8] },
    { bulan: "Feb", values: [15, 7, 10] },
    { bulan: "Mar", values: [18, 9, 12] },
    { bulan: "Apr", values: [14, 6, 9] },
    { bulan: "Mei", values: [16, 8, 11] },
    { bulan: "Jun", values: [20, 10, 13] },
  ];

  const logLaporan: { jenis: string; kode: string; fakultas: string; tanggal: string; status: StatusLaporan }[] = [
    { jenis: "Dugaan Plagiarisme Skripsi", kode: "#ANJ-2026-0089", fakultas: "Sains dan Teknologi", tanggal: "14 Jun 2026", status: "Selesai" },
    { jenis: "Fabrikasi Data Riset Dosen", kode: "#ANJ-2026-0102", fakultas: "Kedokteran", tanggal: "15 Jun 2026", status: "Investigasi" },
    { jenis: "Duplikasi Publikasi Jurnal", kode: "#ANJ-2026-0115", fakultas: "Ekonomi dan Bisnis", tanggal: "16 Jun 2026", status: "Tertunda" },
  ];
  return { predikatSakip, anjaniData, logLaporan };
})();
