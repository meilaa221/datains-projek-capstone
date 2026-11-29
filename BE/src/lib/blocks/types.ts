// Definisi jenis blok halaman dashboard. Dipakai bersama oleh renderer, editor admin, dan seed.

export const LEBAR_BLOK = ["penuh", "tigaperempat", "duapertiga", "setengah", "sepertiga", "seperempat"] as const;
export type LebarBlok = (typeof LEBAR_BLOK)[number];

export const LEBAR_LABEL: Record<LebarBlok, string> = {
  penuh: "Penuh",
  tigaperempat: "3/4",
  duapertiga: "2/3",
  setengah: "1/2",
  sepertiga: "1/3",
  seperempat: "1/4",
};

/** Lebar dalam kolom grid 12. */
export const LEBAR_KOLOM: Record<LebarBlok, number> = { penuh: 12, tigaperempat: 9, duapertiga: 8, setengah: 6, sepertiga: 4, seperempat: 3 };

// Warna bernama sebagai pilihan cepat; admin juga bisa memakai warna bebas (hex "#rrggbb").
export const WARNA = {
  hijau: "#005032",
  "hijau-terang": "#16a34a",
  "hijau-muda": "#82d8a8",
  teal: "#446464",
  merah: "#ba1a1a",
  abu: "#6f7a71",
  biru: "#2563eb",
  kuning: "#d97706",
  oranye: "#ea580c",
  ungu: "#7c3aed",
} as const;
export type WarnaNama = keyof typeof WARNA;
export type Warna = WarnaNama | `#${string}`;
export const DAFTAR_WARNA = Object.keys(WARNA) as WarnaNama[];

export function isWarna(value: unknown): value is Warna {
  return typeof value === "string" && (value in WARNA || /^#[0-9a-f]{6}$/i.test(value));
}

/** Ikon bawaan lama (lihat block-utils) atau nama ikon Bootstrap, mis. "people-fill". Kosong = tanpa ikon. */
export type Ikon = string;

/** Kartu berisi teks tetap (mis. status akreditasi). Angka dari data dibuat sebagai Kartu Angka di Pembuat Grafik. */
export interface KartuItem {
  label: string;
  nilai: string;
  satuan: string;
  ikon: Ikon;
  warna: Warna;
  badge: string;
  keterangan: string;
  /** 0-100; kosong = tanpa bar progres. */
  progres: string;
  tren: "" | "naik" | "turun";
}

export interface BadgeWarna {
  nilai: string;
  warna: Warna;
}

export interface TabelKolom {
  label: string;
  /** Kunci kolom dataset (sumber dataset); diabaikan untuk tabel manual. "__pola" = isi dari `pola`. */
  key: string;
  /**
   * Teks dengan isian kolom dataset, mis. "Program {jenjang}" atau "= {aee_realisasi}%". Dipakai bila
   * key = "__pola"; {nama_kolom} diganti isi baris tersebut.
   */
  pola: string;
  format: "teks" | "tebal" | "angka" | "badge" | "progres" | "mono";
  rata: "kiri" | "tengah" | "kanan";
  badge: BadgeWarna[];
}

export interface BlockPropsMap {
  hero: { eyebrow: string; judul: string; deskripsi: string };
  kartu: { gaya: "putih" | "gelap" | "biru"; kolom: "2" | "3" | "4"; items: KartuItem[] };
  grafik: { chartId: string; judul: string; deskripsi: string };
  tabel: {
    judul: string;
    deskripsi: string;
    sumber: "manual" | "dataset";
    datasetId: string;
    kolom: TabelKolom[];
    baris: string[][];
    total: "tidak" | "otomatis" | "manual";
    barisTotal: string[];
    gaya: "standar" | "garis-hijau";
    nomor: boolean;
    cari: boolean;
    tautanLabel: string;
    /** Contoh: "/dosen/profil/{nidn}" (dataset) atau "/indikator-kinerja-utama/iku-{0}" (indeks kolom manual). */
    tautanPola: string;
    keteranganBawah: string;
  };
  "daftar-progres": {
    judul: string;
    deskripsi: string;
    gaya: "batang" | "tumpuk";
    items: { label: string; nilai: string; persen: string; warna: Warna }[];
    catatan: string;
  };
  catatan: { judul: string; teks: string; nada: "info" | "sukses" | "peringatan" };
  "daftar-status": { judul: string; items: { judul: string; keterangan: string; status: "baik" | "peringatan" | "bahaya" }[] };
  peta: {
    judul: string;
    keterangan: string;
    items: { provinsi: string; nilai: string }[];
    tampilkanTabel: boolean;
    judulTabel: string;
  };
  navigasi: { kembaliLabel: string; kembaliHref: string; berikutnyaLabel: string; berikutnyaHref: string };
  sorotan: { items: { judul: string; teks: string; gambar: string; gaya: "gambar" | "hijau" | "gelap" }[] };
  "judul-bagian": { judul: string; deskripsi: string; gaya: "pita" | "teks" };
  predikat: {
    judul: string;
    badge: string;
    huruf: string;
    skor: string;
    skala: { label: string; warna: Warna }[];
    aktif: string;
    kutipan: string;
  };
  gambar: { judul: string; deskripsi: string; src: string; alt: string };
}

export type BlockTipe = keyof BlockPropsMap;

// Tampilan kotak pembungkus blok (warna + gaya kotak). Disimpan di props.tampilan agar tidak perlu migrasi.
export const KOTAK = ["standar", "garis", "aksen", "lembut", "bayangan", "tanpa"] as const;
export type Kotak = (typeof KOTAK)[number];

export const KOTAK_INFO: Record<Kotak, { label: string; pakaiWarna: boolean }> = {
  standar: { label: "Standar", pakaiWarna: false },
  garis: { label: "Garis berwarna", pakaiWarna: true },
  aksen: { label: "Aksen atas", pakaiWarna: true },
  lembut: { label: "Latar lembut", pakaiWarna: true },
  bayangan: { label: "Bayangan", pakaiWarna: false },
  tanpa: { label: "Tanpa kotak", pakaiWarna: false },
};

/** Ukuran isi blok grafik: tinggi grafik, besar donut, dan besar angka Kartu Angka. */
export const UKURAN_BLOK = ["kecil", "sedang", "besar", "sangat-besar"] as const;
export type UkuranBlok = (typeof UKURAN_BLOK)[number];

export const UKURAN_LABEL: Record<UkuranBlok, string> = { kecil: "Kecil", sedang: "Sedang", besar: "Besar", "sangat-besar": "Sangat besar" };

/** Tinggi area gambar grafik (px) per ukuran; "sedang" = ukuran bawaan sebelumnya. */
export const TINGGI_GRAFIK: Record<UkuranBlok, number> = { kecil: 160, sedang: 220, besar: 300, "sangat-besar": 400 };

export interface Tampilan {
  kotak: Kotak;
  warna: Warna;
  ukuran: UkuranBlok;
}

export const TAMPILAN_AWAL: Tampilan = { kotak: "standar", warna: "hijau", ukuran: "sedang" };

export function normalizeTampilan(value: unknown): Tampilan {
  const raw = (value && typeof value === "object" ? value : {}) as Partial<Record<keyof Tampilan, unknown>>;
  return {
    kotak: (KOTAK as readonly unknown[]).includes(raw.kotak) ? (raw.kotak as Kotak) : TAMPILAN_AWAL.kotak,
    warna: isWarna(raw.warna) ? raw.warna : TAMPILAN_AWAL.warna,
    ukuran: (UKURAN_BLOK as readonly unknown[]).includes(raw.ukuran) ? (raw.ukuran as UkuranBlok) : TAMPILAN_AWAL.ukuran,
  };
}

export interface BlockData<T extends BlockTipe = BlockTipe> {
  id: string;
  tipe: T;
  lebar: LebarBlok;
  props: BlockPropsMap[T];
  tampilan: Tampilan;
}

export const kartuItemKosong = (patch: Partial<KartuItem> = {}): KartuItem => ({
  label: "Label",
  nilai: "Teks",
  satuan: "",
  ikon: "chart",
  warna: "hijau",
  badge: "",
  keterangan: "",
  progres: "",
  tren: "",
  ...patch,
});

export const kolomKosong = (patch: Partial<TabelKolom> = {}): TabelKolom => ({
  label: "Kolom",
  key: "",
  pola: "",
  format: "teks",
  rata: "kiri",
  badge: [],
  ...patch,
});

export const BLOCK_DEFAULTS: { [T in BlockTipe]: () => BlockPropsMap[T] } = {
  hero: () => ({ eyebrow: "Tahun Akademik 2025/2026", judul: "Judul Halaman", deskripsi: "Deskripsi singkat halaman." }),
  kartu: () => ({ gaya: "putih", kolom: "4", items: [kartuItemKosong(), kartuItemKosong(), kartuItemKosong(), kartuItemKosong()] }),
  grafik: () => ({ chartId: "", judul: "", deskripsi: "" }),
  tabel: () => ({
    judul: "Judul Tabel",
    deskripsi: "",
    sumber: "manual",
    datasetId: "",
    kolom: [kolomKosong({ label: "Nama" }), kolomKosong({ label: "Nilai", format: "angka", rata: "kanan" })],
    baris: [["Contoh", "0"]],
    total: "tidak",
    barisTotal: [],
    gaya: "standar",
    nomor: true,
    cari: false,
    tautanLabel: "",
    tautanPola: "",
    keteranganBawah: "",
  }),
  "daftar-progres": () => ({
    judul: "Judul Daftar",
    deskripsi: "",
    gaya: "batang",
    items: [],
    catatan: "",
  }),
  catatan: () => ({ judul: "", teks: "Isi catatan.", nada: "info" }),
  "daftar-status": () => ({ judul: "Judul Status", items: [{ judul: "Item", keterangan: "Keterangan", status: "baik" }] }),
  peta: () => ({ judul: "Sebaran per Provinsi", keterangan: "", items: [], tampilkanTabel: true, judulTabel: "Tabel Sebaran" }),
  navigasi: () => ({ kembaliLabel: "Kembali", kembaliHref: "/", berikutnyaLabel: "", berikutnyaHref: "" }),
  sorotan: () => ({ items: [{ judul: "Judul", teks: "Teks sorotan.", gambar: "", gaya: "hijau" }] }),
  "judul-bagian": () => ({ judul: "Judul Bagian", deskripsi: "", gaya: "pita" }),
  predikat: () => ({
    judul: "Predikat",
    badge: "Tahun 2026",
    huruf: "A",
    skor: "Score: 85.12",
    skala: [
      { label: "CC", warna: "merah" },
      { label: "B", warna: "kuning" },
      { label: "BB", warna: "oranye" },
      { label: "A", warna: "hijau" },
      { label: "AA", warna: "hijau-terang" },
    ],
    aktif: "A",
    kutipan: "",
  }),
  gambar: () => ({ judul: "", deskripsi: "", src: "", alt: "" }),
};

/**
 * `kotak`: blok memakai kotak pembungkus yang bisa diganti gaya & warnanya lewat panel Tampilan.
 * `usang`: blok lama yang datanya diketik manual; tetap dirender tetapi tidak bisa ditambahkan lagi
 * (penggantinya dibuat di Pembuat Grafik).
 */
export const BLOCK_INFO: Record<BlockTipe, { label: string; deskripsi: string; lebarAwal: LebarBlok; kotak: boolean; usang?: string }> = {
  hero: { label: "Judul Halaman", deskripsi: "Kotak judul besar di atas halaman.", lebarAwal: "penuh", kotak: true },
  kartu: { label: "Kartu Teks", deskripsi: "Kartu berisi teks tetap, mis. status akreditasi.", lebarAwal: "penuh", kotak: true },
  grafik: { label: "Grafik / Kartu Angka", deskripsi: "Tempel grafik atau kartu angka dari Pembuat Grafik.", lebarAwal: "penuh", kotak: true },
  tabel: { label: "Tabel", deskripsi: "Tabel manual atau dari dataset.", lebarAwal: "penuh", kotak: true },
  "daftar-progres": {
    label: "Daftar Progres (lama)",
    deskripsi: "Label, nilai, dan bar persentase.",
    lebarAwal: "sepertiga",
    kotak: true,
    usang: "Data blok ini diketik manual. Buat grafik bertemplate Daftar Progres di Pembuat Grafik, tempel dengan blok Grafik, lalu hapus blok ini.",
  },
  catatan: { label: "Catatan", deskripsi: "Kotak informasi/peringatan.", lebarAwal: "penuh", kotak: false },
  "daftar-status": { label: "Daftar Status", deskripsi: "Daftar poin dengan status.", lebarAwal: "setengah", kotak: true },
  peta: {
    label: "Peta Sebaran (lama)",
    deskripsi: "Peta Indonesia per provinsi.",
    lebarAwal: "penuh",
    kotak: true,
    usang: "Data blok ini diketik manual. Buat grafik bertemplate Peta Sebaran di Pembuat Grafik, tempel dengan blok Grafik, lalu hapus blok ini.",
  },
  navigasi: { label: "Navigasi", deskripsi: "Tombol Kembali / Berikutnya.", lebarAwal: "penuh", kotak: false },
  sorotan: { label: "Sorotan", deskripsi: "Kartu gambar/teks menonjol.", lebarAwal: "penuh", kotak: false },
  "judul-bagian": { label: "Judul Bagian", deskripsi: "Pemisah antar bagian halaman.", lebarAwal: "penuh", kotak: false },
  predikat: { label: "Predikat", deskripsi: "Cincin predikat (misalnya SAKIP).", lebarAwal: "sepertiga", kotak: true },
  gambar: { label: "Gambar", deskripsi: "Gambar dengan judul.", lebarAwal: "penuh", kotak: true },
};

/** Pilihan desain bawaan blok (field `gaya`/`nada` di props), ditampilkan sebagai tombol di panel Tampilan. */
export const BLOCK_VARIAN: Partial<Record<BlockTipe, { key: string; label: string; options: { value: string; label: string }[] }>> = {
  kartu: { key: "gaya", label: "Desain kartu", options: [{ value: "putih", label: "Putih" }, { value: "gelap", label: "Hijau gelap" }, { value: "biru", label: "Biru muda" }] },
  tabel: { key: "gaya", label: "Desain tabel", options: [{ value: "standar", label: "Standar" }, { value: "garis-hijau", label: "Garis hijau" }] },
  "daftar-progres": { key: "gaya", label: "Desain bar", options: [{ value: "batang", label: "Bar per item" }, { value: "tumpuk", label: "Bar bertumpuk" }] },
  catatan: { key: "nada", label: "Jenis catatan", options: [{ value: "info", label: "Informasi" }, { value: "sukses", label: "Sukses" }, { value: "peringatan", label: "Peringatan" }] },
  "judul-bagian": { key: "gaya", label: "Desain judul", options: [{ value: "pita", label: "Pita hijau" }, { value: "teks", label: "Teks besar" }] },
};

export const BLOCK_TIPE_LIST = Object.keys(BLOCK_INFO) as BlockTipe[];

export function isBlockTipe(value: string): value is BlockTipe {
  return value in BLOCK_INFO;
}
