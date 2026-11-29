import { BLOCK_DEFAULTS, type BlockPropsMap } from "@/lib/blocks/types";

// Pengaturan tampilan grafik yang diatur admin di Pembuat Grafik (kolom Chart.tampilan).
// Semua field opsional di database; `normalizeTampilanGrafik` mengisi nilai bawaan.

// Desain & gaya kotak sama dengan Kartu Statistik di Halaman & Menu, ditambah dua desain berwarna.
export const GAYA_KARTU = ["putih", "gelap", "biru", "lembut", "warna"] as const;
export type GayaKartu = (typeof GAYA_KARTU)[number];

export const GAYA_KARTU_LABEL: Record<GayaKartu, string> = {
  putih: "Putih",
  gelap: "Hijau gelap",
  biru: "Biru muda",
  lembut: "Latar lembut",
  warna: "Warna penuh",
};

export const KOTAK_KARTU = ["standar", "garis", "aksen", "bayangan", "tanpa"] as const;
export type KotakKartu = (typeof KOTAK_KARTU)[number];

export const KOTAK_KARTU_LABEL: Record<KotakKartu, string> = {
  standar: "Standar",
  garis: "Garis berwarna",
  aksen: "Aksen atas",
  bayangan: "Bayangan",
  tanpa: "Tanpa kotak",
};

export const TATA_LETAK_KARTU = ["atas", "samping", "tengah"] as const;
export type TataLetakKartu = (typeof TATA_LETAK_KARTU)[number];

export const TATA_LETAK_LABEL: Record<TataLetakKartu, string> = {
  atas: "Ikon di atas",
  samping: "Ikon di samping",
  tengah: "Rata tengah",
};

export const FORMAT_KARTU = ["angka", "persen", "rasio", "rata-rata", "tertinggi", "terendah"] as const;
export type FormatKartu = (typeof FORMAT_KARTU)[number];

/** Format yang menampilkan nama kategori (mis. jenjang) dengan nilai tertinggi/terendah; butuh kolom kategori. */
export const formatKategori = (format: FormatKartu) => format === "tertinggi" || format === "terendah";

/** Format yang menghitung per kategori dulu (rata-rata/tertinggi/terendah), jadi butuh kolom kategori. */
export const butuhKategori = (format: FormatKartu) => format === "rata-rata" || formatKategori(format);

export interface TampilanGrafik {
  // Kartu Angka (template KPI)
  /** Label di atas angka; kosong = memakai judul grafik. */
  label: string;
  /** Nama ikon Bootstrap tanpa awalan "bi-", mis. "people-fill". */
  ikon: string;
  /** Warna utama (hex). */
  warna: string;
  gaya: GayaKartu;
  kotak: KotakKartu;
  tataLetak: TataLetakKartu;
  satuan: string;
  badge: string;
  keterangan: string;
  /** "otomatis": naik/turun mengikuti selisih dengan grafik pembanding. */
  tren: "" | "naik" | "turun" | "otomatis";
  format: FormatKartu;
  /** Grafik Kartu Angka lain sebagai pembanding untuk format persen/rasio. */
  pembandingId: string;
  /** Tampilkan bar progres dari nilai persen. */
  progres: boolean;
  /** Jumlah angka di belakang koma. */
  desimal: number;
  /** Format tertinggi/terendah: tampilkan nilai kategori di baris keterangan (mis. "55,10%"). */
  nilaiKategori: boolean;

  // Grafik batang/garis/donut/progres
  /** Warna seri berurutan (hex); kosong = palet bawaan. */
  warnaSeri: string[];
  /** Tampilkan angka pada batang / ujung garis. */
  labelNilai: boolean;
  /** Arah batang; "otomatis" = mendatar bila nama kategori panjang atau banyak. */
  orientasi: "otomatis" | "tegak" | "mendatar";
  /** Batang beberapa seri ditumpuk (bukan berdampingan). */
  tumpuk: boolean;
  /** Area lembut di bawah garis. */
  area: boolean;

  // Daftar Progres
  skala: "total" | "persen" | "terbesar";
  gayaProgres: "batang" | "tumpuk";

  // Peta
  tampilkanTabel: boolean;

  // Tabel Rincian: kolom, gaya, nomor, pencarian (bentuknya sama dengan blok Tabel; sumbernya selalu dataset grafik).
  tabel: BlockPropsMap["tabel"];
  /** Tabel Rincian & Kartu Angka: gabungkan baris dengan dataset lain yang nilai kolom kuncinya sama (mis. jenjang). */
  gabung: {
    datasetId: string;
    kunci: string;
    kunciGabung: string;
    /** Hanya baris dataset gabungan dengan kolom ini = nilai ini, mis. kode_iku = "IKU 1" di Referensi IKU. */
    saringKolom: string;
    saringNilai: string;
  };
  /**
   * Tabel Rincian: dataset tempat rumus {# …} dihitung, mis. Tracer Study. Tiap baris tabel menghitung
   * ulang rumusnya atas seluruh dataset ini; @kolom di rumus diganti nilai baris tabel.
   */
  hitung: { datasetId: string };
  /**
   * Kartu Angka: baris dataset lain ditumpuk di bawah baris dataset ini sebelum dihitung, mis. Aktivitas MBKM
   * + Prestasi, supaya UNIK(nim) menghitung mahasiswa yang ikut MBKM atau berprestasi tanpa dobel.
   * Tabel Rincian: ditumpuk di bawah dataset rumus {# …}, mis. Rekognisi + Daftar Dosen untuk persen per dosen.
   */
  tambahan: { datasetId: string };
  /** Tabel Rincian: indeks kolom tabel; baris yang angka di kolom itu 0 tidak ditampilkan (-1 = semua tampil). */
  sembunyikanNol: number;
}

/** Pengaturan Tabel Rincian bawaan: tanpa judul (judul cukup di kartu grafik), nomor otomatis. */
export function tabelAwal(): BlockPropsMap["tabel"] {
  return { ...BLOCK_DEFAULTS.tabel(), judul: "", sumber: "dataset", datasetId: "", kolom: [], baris: [], barisTotal: [] };
}

export const WARNA_UTAMA_AWAL = "#005032";

export const TAMPILAN_GRAFIK_AWAL: TampilanGrafik = {
  label: "",
  ikon: "",
  warna: WARNA_UTAMA_AWAL,
  gaya: "putih",
  kotak: "standar",
  tataLetak: "atas",
  satuan: "",
  badge: "",
  keterangan: "",
  tren: "",
  format: "angka",
  pembandingId: "",
  progres: false,
  desimal: 0,
  nilaiKategori: true,
  warnaSeri: [],
  labelNilai: true,
  orientasi: "otomatis",
  tumpuk: false,
  area: true,
  skala: "total",
  gayaProgres: "batang",
  tampilkanTabel: true,
  tabel: tabelAwal(),
  gabung: { datasetId: "", kunci: "", kunciGabung: "", saringKolom: "", saringNilai: "" },
  hitung: { datasetId: "" },
  tambahan: { datasetId: "" },
  sembunyikanNol: -1,
};

const HEX = /^#[0-9a-f]{6}$/i;

export function isHex(value: unknown): value is string {
  return typeof value === "string" && HEX.test(value);
}

/**
 * Mengambil nama ikon Bootstrap dari apa pun yang ditempel admin: "people-fill", "bi-people-fill",
 * `<i class="bi bi-people-fill"></i>`, atau link https://icons.getbootstrap.com/icons/people-fill/.
 */
export function namaIkonBootstrap(input: string): string {
  const text = input.trim();
  if (!text) return "";
  const dariLink = text.match(/icons\/([a-z0-9-]+)\/?/i);
  if (dariLink) return dariLink[1].toLowerCase();
  const dariKelas = text.match(/\bbi-([a-z0-9-]+)/i);
  if (dariKelas) return dariKelas[1].toLowerCase();
  return /^[a-z0-9-]+$/i.test(text) ? text.toLowerCase() : "";
}

function pilih<T extends string>(value: unknown, options: readonly T[], fallback: T): T {
  return options.includes(value as T) ? (value as T) : fallback;
}

const teks = (value: unknown, max = 120) => (typeof value === "string" ? value.slice(0, max) : "");

export function normalizeTampilanGrafik(value: unknown): TampilanGrafik {
  const raw = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const awal = TAMPILAN_GRAFIK_AWAL;
  const desimal = Number(raw.desimal);
  return {
    label: teks(raw.label),
    ikon: namaIkonBootstrap(teks(raw.ikon, 300)),
    warna: isHex(raw.warna) ? raw.warna : awal.warna,
    gaya: pilih(raw.gaya, GAYA_KARTU, awal.gaya),
    kotak: pilih(raw.kotak, KOTAK_KARTU, awal.kotak),
    tataLetak: pilih(raw.tataLetak, TATA_LETAK_KARTU, awal.tataLetak),
    satuan: teks(raw.satuan, 40),
    badge: teks(raw.badge, 40),
    keterangan: teks(raw.keterangan, 200),
    tren: pilih(raw.tren, ["", "naik", "turun", "otomatis"] as const, awal.tren),
    format: pilih(raw.format, FORMAT_KARTU, awal.format),
    pembandingId: teks(raw.pembandingId, 60),
    progres: raw.progres === true,
    desimal: Number.isInteger(desimal) ? Math.min(4, Math.max(0, desimal)) : awal.desimal,
    nilaiKategori: raw.nilaiKategori !== false,
    warnaSeri: Array.isArray(raw.warnaSeri) ? raw.warnaSeri.filter(isHex).slice(0, 8) : [],
    labelNilai: raw.labelNilai !== false,
    orientasi: pilih(raw.orientasi, ["otomatis", "tegak", "mendatar"] as const, awal.orientasi),
    tumpuk: raw.tumpuk === true,
    area: raw.area !== false,
    skala: pilih(raw.skala, ["total", "persen", "terbesar"] as const, awal.skala),
    gayaProgres: pilih(raw.gayaProgres, ["batang", "tumpuk"] as const, awal.gayaProgres),
    tampilkanTabel: raw.tampilkanTabel !== false,
    tabel:
      raw.tabel && typeof raw.tabel === "object"
        ? (() => {
            const tabel = { ...tabelAwal(), ...(raw.tabel as Partial<BlockPropsMap["tabel"]>), sumber: "dataset" as const, datasetId: "", baris: [] };
            // Baris total "tulis sendiri" berisi teks/rumus per kolom (string), dipertahankan.
            const barisTotal = Array.isArray(tabel.barisTotal) ? tabel.barisTotal.map((isi) => String(isi ?? "").slice(0, 1000)) : [];
            return { ...tabel, barisTotal: tabel.total === "manual" ? barisTotal : [] };
          })()
        : tabelAwal(),
    gabung: (() => {
      const g = (raw.gabung && typeof raw.gabung === "object" ? raw.gabung : {}) as Record<string, unknown>;
      return {
        datasetId: teks(g.datasetId, 60),
        kunci: teks(g.kunci, 60),
        kunciGabung: teks(g.kunciGabung, 60),
        saringKolom: teks(g.saringKolom, 60),
        saringNilai: teks(g.saringNilai, 120),
      };
    })(),
    hitung: { datasetId: teks((raw.hitung as Record<string, unknown> | undefined)?.datasetId, 60) },
    tambahan: { datasetId: teks((raw.tambahan as Record<string, unknown> | undefined)?.datasetId, 60) },
    sembunyikanNol: Number.isInteger(raw.sembunyikanNol) && Number(raw.sembunyikanNol) >= 0 ? Number(raw.sembunyikanNol) : -1,
  };
}

/** Warna latar lembut dari hex (hex + alpha). */
export function hexAlpha(color: string, alpha: number) {
  const value = (isHex(color) ? color : WARNA_UTAMA_AWAL).slice(1);
  const [r, g, b] = [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
