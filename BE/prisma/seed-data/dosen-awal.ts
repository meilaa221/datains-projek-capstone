// Data profil dosen awal (dari halaman lama). Hanya dipakai prisma/seed.ts; ubah data lewat menu Data di panel admin.

export type StatusDosen = "Aktif" | "Cuti";

export interface Pendidikan {
  gelar: string;
  perguruanTinggi: string;
  tahunLulus: string;
}

export interface Publikasi {
  tahun: string;
  judul: string;
  jurnal: string;
}

export interface Dosen {
  nidn: string;
  nama: string;
  fakultas: string;
  fakultasLengkap: string;
  prodi: string;
  jabatan: string;
  status: StatusDosen;
  foto?: string;
  totalPublikasi: number;
  hIndex: number;
  sintaScore: number;
  nik: string;
  jenisKelamin: string;
  ttl: string;
  alamat: string;
  keahlian: string[];
  pendidikan: Pendidikan[];
  publikasi: Publikasi[];
}

export const dosenList: Dosen[] = [
  {
    nidn: "0412058201",
    nama: "Prof. Dr. Ir. Heru Santoso, M.Eng.",
    fakultas: "Ilmu Komputer",
    fakultasLengkap: "Fakultas Teknologi Informasi",
    prodi: "Teknik Informatika",
    jabatan: "Lektor Kepala",
    status: "Aktif",
    foto: "/dosen/detail/photo-heru-santoso.jpg",
    totalPublikasi: 142,
    hIndex: 18,
    sintaScore: 3240,
    nik: "1271041205750001",
    jenisKelamin: "Laki-laki",
    ttl: "Medan, 12 Mei 1975",
    alamat: "Jl. Setia Budi No. 124, Kel. Tanjung Sari, Kec. Medan Selayang, Kota Medan",
    keahlian: [
      "Artificial Intelligence",
      "Machine Learning",
      "Computer Vision",
      "Data Mining",
      "Information Retrieval",
      "Cloud Computing",
    ],
    pendidikan: [
      {
        gelar: "S3 (Doktor)",
        perguruanTinggi: "Nanyang Technological University (NTU), Singapore",
        tahunLulus: "2012",
      },
      {
        gelar: "S2 (Magister)",
        perguruanTinggi: "Universitas Gadjah Mada (UGM), Indonesia",
        tahunLulus: "2005",
      },
      {
        gelar: "S1 (Sarjana)",
        perguruanTinggi: "Universitas Sumatera Utara (USU), Indonesia",
        tahunLulus: "1999",
      },
    ],
    publikasi: [
      {
        tahun: "2026",
        judul: "Hybrid Deep Learning Models for Real-time Anomaly Detection in Smart Grid Systems",
        jurnal: "IEEE Transactions on Industrial Informatics, Vol 15, No 2.",
      },
      {
        tahun: "2026",
        judul:
          "Advanced Natural Language Processing Techniques for Sentiment Analysis in Indonesian E-commerce",
        jurnal: "International Journal of Information Retrieval Research, Vol 8.",
      },
      {
        tahun: "2026",
        judul: "Edge Computing optimization using Genetic Algorithms for IoT Infrastructure",
        jurnal: "Springer Journal of Cloud Computing, Vol 12.",
      },
    ],
  },
  {
    nidn: "0021087504",
    nama: "Prof. Dr. Siti Rahma, S.E., M.Si.",
    fakultas: "Ekonomi & Bisnis",
    fakultasLengkap: "Fakultas Ekonomi & Bisnis",
    prodi: "Manajemen",
    jabatan: "Guru Besar",
    status: "Aktif",
    totalPublikasi: 96,
    hIndex: 14,
    sintaScore: 2410,
    nik: "1271046108750002",
    jenisKelamin: "Perempuan",
    ttl: "Padang, 21 Agustus 1975",
    alamat: "Jl. Dr. Mansyur No. 45, Kel. Padang Bulan, Kec. Medan Baru, Kota Medan",
    keahlian: ["Manajemen Strategik", "Keuangan Korporat", "Ekonomi Digital"],
    pendidikan: [
      {
        gelar: "S3 (Doktor)",
        perguruanTinggi: "Universitas Indonesia (UI), Indonesia",
        tahunLulus: "2010",
      },
      {
        gelar: "S2 (Magister)",
        perguruanTinggi: "Universitas Gadjah Mada (UGM), Indonesia",
        tahunLulus: "2002",
      },
      {
        gelar: "S1 (Sarjana)",
        perguruanTinggi: "Universitas Andalas (UNAND), Indonesia",
        tahunLulus: "1998",
      },
    ],
    publikasi: [
      {
        tahun: "2026",
        judul: "Digital Transformation and Firm Performance of Indonesian SMEs",
        jurnal: "Journal of Asian Business Studies, Vol 20.",
      },
    ],
  },
  {
    nidn: "0315028902",
    nama: "Budi Santoso, M.T.",
    fakultas: "Teknik",
    fakultasLengkap: "Fakultas Teknik",
    prodi: "Teknik Sipil",
    jabatan: "Asisten Ahli",
    status: "Cuti",
    totalPublikasi: 12,
    hIndex: 3,
    sintaScore: 310,
    nik: "1271041502890003",
    jenisKelamin: "Laki-laki",
    ttl: "Binjai, 15 Februari 1989",
    alamat: "Jl. Gatot Subroto No. 210, Kel. Sei Sikambing, Kec. Medan Sunggal, Kota Medan",
    keahlian: ["Struktur Beton", "Manajemen Konstruksi"],
    pendidikan: [
      {
        gelar: "S2 (Magister)",
        perguruanTinggi: "Institut Teknologi Bandung (ITB), Indonesia",
        tahunLulus: "2015",
      },
      {
        gelar: "S1 (Sarjana)",
        perguruanTinggi: "Universitas Sumatera Utara (USU), Indonesia",
        tahunLulus: "2012",
      },
    ],
    publikasi: [
      {
        tahun: "2025",
        judul: "Evaluasi Kinerja Beton Mutu Tinggi dengan Agregat Lokal",
        jurnal: "Jurnal Teknik Sipil, Vol 9.",
      },
    ],
  },
  {
    nidn: "0012019203",
    nama: "Indah Permata, M.Hum.",
    fakultas: "Ilmu Budaya",
    fakultasLengkap: "Fakultas Ilmu Budaya",
    prodi: "Sastra Inggris",
    jabatan: "Lektor",
    status: "Aktif",
    totalPublikasi: 27,
    hIndex: 5,
    sintaScore: 640,
    nik: "1271044201920004",
    jenisKelamin: "Perempuan",
    ttl: "Medan, 2 Januari 1992",
    alamat: "Jl. Sisingamangaraja No. 88, Kel. Teladan, Kec. Medan Kota, Kota Medan",
    keahlian: ["Linguistik Terapan", "Sastra Bandingan", "Penerjemahan"],
    pendidikan: [
      {
        gelar: "S2 (Magister)",
        perguruanTinggi: "Universitas Gadjah Mada (UGM), Indonesia",
        tahunLulus: "2017",
      },
      {
        gelar: "S1 (Sarjana)",
        perguruanTinggi: "Universitas Sumatera Utara (USU), Indonesia",
        tahunLulus: "2014",
      },
    ],
    publikasi: [
      {
        tahun: "2026",
        judul: "Code-Switching Patterns in Indonesian Social Media Discourse",
        jurnal: "Indonesian Journal of Applied Linguistics, Vol 15.",
      },
    ],
  },
];
