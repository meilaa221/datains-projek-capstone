import type { RenderedChart } from "@/lib/charts/queries";
import { TAMPILAN_GRAFIK_AWAL, type TampilanGrafik } from "@/lib/charts/tampilan";
import { BLOCK_DEFAULTS, BLOCK_INFO, kartuItemKosong, kolomKosong, type BlockPropsMap, type BlockTipe, type LebarBlok } from "./types";

// Galeri blok siap pakai di editor halaman. Tiap preset adalah salah satu desain yang sudah dipakai
// di halaman dashboard; pratinjaunya dirender dengan komponen blok asli, jadi yang terlihat = hasilnya.

export interface BlockPreset<T extends BlockTipe = BlockTipe> {
  id: string;
  tipe: T;
  nama: string;
  kategori: PresetKategori;
  lebar: LebarBlok;
  props: BlockPropsMap[T];
  /** Grafik contoh untuk gambar pratinjau di galeri; blok aslinya memilih grafik dari Pembuat Grafik. */
  contoh?: RenderedChart;
}

export const PRESET_KATEGORI = ["Judul & Teks", "Angka & Grafik", "Tabel & Daftar", "Lainnya"] as const;
export type PresetKategori = (typeof PRESET_KATEGORI)[number];

function preset<T extends BlockTipe>(
  id: string,
  tipe: T,
  nama: string,
  kategori: PresetKategori,
  patch: Partial<BlockPropsMap[T]> = {},
  lebar: LebarBlok = BLOCK_INFO[tipe].lebarAwal,
  contoh?: RenderedChart,
): BlockPreset<T> {
  return { id, tipe, nama, kategori, lebar, props: { ...BLOCK_DEFAULTS[tipe](), ...patch }, contoh };
}

const PENJELASAN_CONTOH = { langkah: ["Contoh tampilan; angka asli dihitung dari grafik yang dipilih."], rincian: [], masalah: null };

function contohKartuAngka(judul: string, nilai: number, tampilan: Partial<TampilanGrafik>): RenderedChart {
  return {
    id: "",
    judul,
    deskripsi: "",
    template: "KPI",
    dimensiLabel: "",
    result: { categories: ["Total"], series: [{ key: "nilai", label: judul, values: [nilai] }] },
    tampilan: { ...TAMPILAN_GRAFIK_AWAL, ...tampilan },
    pembanding: null,
    penjelasan: PENJELASAN_CONTOH,
    tabel: null,
  };
}

// Kartu Teks: untuk informasi tetap yang bukan hasil hitung data. Angka dari data = Kartu Angka (Pembuat Grafik).
const kartuContoh = () => [
  kartuItemKosong({ label: "Akreditasi Institusi", nilai: "Unggul", ikon: "award-fill", warna: "hijau", badge: "Terverifikasi", keterangan: "Berlaku 2024 — 2028" }),
  kartuItemKosong({ label: "Status Kampus", nilai: "PTN-BH", ikon: "bank", warna: "biru", keterangan: "Sejak 2022" }),
  kartuItemKosong({ label: "Sertifikasi Mutu", nilai: "ISO 9001", ikon: "patch-check-fill", warna: "teal", keterangan: "Manajemen mutu" }),
  kartuItemKosong({ label: "Zona Integritas", nilai: "WBK", ikon: "shield-check", warna: "kuning", keterangan: "Predikat 2025" }),
];

export const BLOCK_PRESETS: BlockPreset[] = [
  preset("hero", "hero", "Judul Halaman", "Judul & Teks", {
    eyebrow: "Tahun Akademik 2025/2026",
    judul: "Judul Halaman",
    deskripsi: "Ringkasan singkat tentang isi halaman dashboard ini.",
  }),
  preset("judul-pita", "judul-bagian", "Judul Bagian · Pita", "Judul & Teks", { judul: "Judul Bagian", deskripsi: "Keterangan singkat bagian ini.", gaya: "pita" }),
  preset("judul-teks", "judul-bagian", "Judul Bagian · Teks", "Judul & Teks", { judul: "Judul Bagian", deskripsi: "Keterangan singkat bagian ini.", gaya: "teks" }),
  preset("catatan-info", "catatan", "Catatan · Informasi", "Judul & Teks", { judul: "Informasi", teks: "Data diperbarui setiap awal semester.", nada: "info" }),
  preset("catatan-sukses", "catatan", "Catatan · Sukses", "Judul & Teks", { judul: "Target tercapai", teks: "Capaian melampaui target tahunan.", nada: "sukses" }),
  preset("catatan-peringatan", "catatan", "Catatan · Peringatan", "Judul & Teks", { judul: "Perlu perhatian", teks: "Beberapa data belum dilengkapi.", nada: "peringatan" }),

  preset(
    "kartu-angka",
    "grafik",
    "Kartu Angka (dari Pembuat Grafik)",
    "Angka & Grafik",
    {},
    "seperempat",
    contohKartuAngka("Total Mahasiswa", 12480, { ikon: "people-fill", keterangan: "+4,2% dari tahun lalu", tren: "naik" }),
  ),
  preset("grafik", "grafik", "Grafik (dari Pembuat Grafik)", "Angka & Grafik"),
  preset("kartu-putih", "kartu", "Kartu Teks · Putih", "Judul & Teks", { gaya: "putih", kolom: "4", items: kartuContoh() }),
  preset("kartu-gelap", "kartu", "Kartu Teks · Hijau Gelap", "Judul & Teks", { gaya: "gelap", kolom: "4", items: kartuContoh() }),
  preset("kartu-biru", "kartu", "Kartu Teks · Biru Muda", "Judul & Teks", { gaya: "biru", kolom: "3", items: kartuContoh().slice(0, 3) }),
  preset("predikat", "predikat", "Predikat", "Angka & Grafik", { kutipan: "" }),

  preset("tabel-standar", "tabel", "Tabel · Standar", "Tabel & Daftar", {
    judul: "Rekap per Fakultas",
    kolom: [kolomKosong({ label: "Fakultas", format: "tebal" }), kolomKosong({ label: "Mahasiswa", format: "angka", rata: "kanan" }), kolomKosong({ label: "Capaian", format: "progres" })],
    baris: [["Teknik", "3.240", "86%"], ["Ekonomi", "2.815", "74%"], ["Pertanian", "1.902", "68%"]],
  }),
  preset("tabel-hijau", "tabel", "Tabel · Garis Hijau", "Tabel & Daftar", {
    judul: "Rekap per Fakultas",
    gaya: "garis-hijau",
    nomor: true,
    kolom: [kolomKosong({ label: "Fakultas" }), kolomKosong({ label: "Mahasiswa", format: "angka", rata: "kanan" }), kolomKosong({ label: "Dosen", format: "angka", rata: "kanan" })],
    baris: [["Teknik", "3.240", "128"], ["Ekonomi", "2.815", "96"], ["Pertanian", "1.902", "84"]],
  }),
  preset("status", "daftar-status", "Daftar Status", "Tabel & Daftar", {
    judul: "Status Pelaporan",
    items: [
      { judul: "Laporan Kinerja", keterangan: "Sudah diunggah", status: "baik" },
      { judul: "Laporan Keuangan", keterangan: "Menunggu verifikasi", status: "peringatan" },
      { judul: "Data PDDikti", keterangan: "Belum lengkap", status: "bahaya" },
    ],
  }),

  preset("sorotan-hijau", "sorotan", "Sorotan · Hijau", "Lainnya", {
    items: [{ judul: "Zona Integritas", teks: "Komitmen membangun kampus yang bersih dan melayani.", gambar: "", gaya: "hijau" }],
  }),
  preset("sorotan-gelap", "sorotan", "Sorotan · Hijau Gelap", "Lainnya", {
    items: [{ judul: "Zona Integritas", teks: "Komitmen membangun kampus yang bersih dan melayani.", gambar: "", gaya: "gelap" }],
  }),
  preset("gambar", "gambar", "Gambar", "Lainnya", { judul: "Judul Gambar", deskripsi: "Keterangan gambar." }),
  preset("navigasi", "navigasi", "Navigasi", "Lainnya", { kembaliLabel: "Kembali", kembaliHref: "/", berikutnyaLabel: "Berikutnya", berikutnyaHref: "/" }),
];

/** Lebar awal blok untuk grafik tersimpan, menurut jenisnya. */
const LEBAR_GRAFIK: Record<RenderedChart["template"], LebarBlok> = {
  KPI: "seperempat",
  DONUT: "sepertiga",
  PROGRES: "sepertiga",
  BAR: "duapertiga",
  LINE: "duapertiga",
  TABLE: "penuh",
  RINCIAN: "penuh",
  PETA: "penuh",
};

/** Kunci preset untuk grafik tersimpan, dipakai tab "Dari Folder" di editor halaman. */
export const presetGrafikId = (chartId: string) => `grafik:${chartId}`;

/** Blok Grafik yang langsung berisi grafik tersimpan (tidak perlu memilih lewat Edit isi). */
export function presetDariGrafik(chart: RenderedChart): BlockPreset<"grafik"> {
  return {
    id: presetGrafikId(chart.id),
    tipe: "grafik",
    nama: chart.judul,
    kategori: "Angka & Grafik",
    lebar: LEBAR_GRAFIK[chart.template],
    props: { chartId: chart.id, judul: "", deskripsi: "" },
    contoh: chart,
  };
}

export function findPreset(id: string) {
  return BLOCK_PRESETS.find((item) => item.id === id) ?? null;
}

/** Grafik contoh untuk pratinjau preset Grafik (blok aslinya memilih grafik dari Pembuat Grafik). */
export const CONTOH_GRAFIK: RenderedChart = {
  id: "",
  judul: "Tren Mahasiswa Baru",
  deskripsi: "Jumlah mahasiswa baru lima tahun terakhir.",
  template: "BAR",
  dimensiLabel: "Tahun",
  result: {
    categories: ["2021", "2022", "2023", "2024", "2025"],
    series: [{ key: "jumlah", label: "Mahasiswa baru", values: [2850, 3120, 3410, 3290, 3680] }],
  },
  tampilan: TAMPILAN_GRAFIK_AWAL,
  pembanding: null,
  penjelasan: PENJELASAN_CONTOH,
  tabel: null,
};
