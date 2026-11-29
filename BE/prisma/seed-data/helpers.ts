import {
  BLOCK_DEFAULTS,
  kartuItemKosong,
  kolomKosong,
  type BadgeWarna,
  type BlockPropsMap,
  type BlockTipe,
  type KartuItem,
  type LebarBlok,
  type TabelKolom,
  type Warna,
} from "../../src/lib/blocks/types";

// Pembantu ringkas untuk mendefinisikan isi halaman bawaan di seed.

export interface SeedBlock {
  tipe: BlockTipe;
  lebar: LebarBlok;
  props: Record<string, unknown>;
  /** Untuk blok grafik: kunci Chart yang di-resolve menjadi chartId saat seed. */
  chartKunci?: string;
  /** Untuk blok tabel bersumber dataset: key Dataset yang di-resolve menjadi datasetId saat seed. */
  datasetKunci?: string;
}

export interface SeedPage {
  path: string;
  judul: string;
  blocks: SeedBlock[];
}

function block<T extends BlockTipe>(tipe: T, props: Partial<BlockPropsMap[T]>, lebar: LebarBlok = "penuh"): SeedBlock {
  return { tipe, lebar, props: { ...BLOCK_DEFAULTS[tipe](), ...props } as Record<string, unknown> };
}

export const TA = "Tahun Akademik 2025/2026";

export const hero = (judul: string, deskripsi: string, eyebrow = TA) => block("hero", { eyebrow, judul, deskripsi });

export const kartu = (items: Partial<KartuItem>[], opts: { gaya?: BlockPropsMap["kartu"]["gaya"]; kolom?: BlockPropsMap["kartu"]["kolom"] } = {}) =>
  block("kartu", {
    gaya: opts.gaya ?? "putih",
    kolom: opts.kolom ?? (String(Math.min(4, Math.max(2, items.length))) as BlockPropsMap["kartu"]["kolom"]),
    items: items.map((item) => kartuItemKosong({ ikon: "", ...item })),
  });

export const grafik = (kunci: string, lebar: LebarBlok = "penuh", opts: { judul?: string; deskripsi?: string } = {}): SeedBlock => ({
  ...block("grafik", { judul: opts.judul ?? "", deskripsi: opts.deskripsi ?? "" }, lebar),
  chartKunci: kunci,
});

type KolomInput = string | (Partial<TabelKolom> & { label: string });

/** Kolom angka rata kanan, badge dengan peta warna, dst. */
export const kol = {
  angka: (label: string, key = "") => ({ label, key, format: "angka" as const, rata: "kanan" as const }),
  tengah: (label: string, key = "") => ({ label, key, format: "teks" as const, rata: "tengah" as const }),
  tebal: (label: string, key = "") => ({ label, key, format: "tebal" as const }),
  mono: (label: string, key = "") => ({ label, key, format: "mono" as const }),
  progres: (label: string, key = "") => ({ label, key, format: "progres" as const }),
  badge: (label: string, warna: Record<string, Warna> = {}, key = "") => ({
    label,
    key,
    format: "badge" as const,
    badge: Object.entries(warna).map(([nilai, w]): BadgeWarna => ({ nilai, warna: w })),
  }),
};

export function tabel(
  kolom: KolomInput[],
  baris: (string | number)[][],
  opts: Partial<Omit<BlockPropsMap["tabel"], "kolom" | "baris">> & { lebar?: LebarBlok } = {},
): SeedBlock {
  const { lebar, ...rest } = opts;
  return block(
    "tabel",
    {
      judul: "",
      nomor: false,
      ...rest,
      sumber: rest.sumber ?? "manual",
      kolom: kolom.map((item) => kolomKosong(typeof item === "string" ? { label: item } : item)),
      baris: baris.map((row) => row.map((cell) => String(cell))),
    },
    lebar,
  );
}

/** Tabel yang barisnya dibaca langsung dari dataset; kolom memakai key kolom dataset. */
export function tabelDataset(
  datasetKunci: string,
  kolom: (Partial<TabelKolom> & { label: string; key: string })[],
  opts: Partial<Omit<BlockPropsMap["tabel"], "kolom" | "baris" | "sumber" | "datasetId">> & { lebar?: LebarBlok } = {},
): SeedBlock {
  return { ...tabel(kolom, [], { ...opts, sumber: "dataset" }), datasetKunci };
}

/** Tabel bergaya IKU (garis hijau) dari header & baris teks apa adanya. */
export const tabelIku = (headers: string[], rows: string[][], totalRow?: string[]) =>
  tabel(headers, rows, {
    gaya: "garis-hijau",
    total: totalRow ? "manual" : "tidak",
    barisTotal: totalRow ? headers.map((_, index) => totalRow[index] ?? "") : [],
  });

export const progres = (
  judul: string,
  items: { label: string; nilai: string; persen: number | string; warna?: Warna }[],
  opts: { lebar?: LebarBlok; deskripsi?: string; gaya?: BlockPropsMap["daftar-progres"]["gaya"]; catatan?: string } = {},
) =>
  block(
    "daftar-progres",
    {
      judul,
      deskripsi: opts.deskripsi ?? "",
      gaya: opts.gaya ?? "batang",
      catatan: opts.catatan ?? "",
      items: items.map((item) => ({ label: item.label, nilai: item.nilai, persen: String(item.persen), warna: item.warna ?? "hijau" })),
    },
    opts.lebar ?? "sepertiga",
  );

export const catatan = (teks: string, nada: BlockPropsMap["catatan"]["nada"] = "info", lebar: LebarBlok = "penuh", judul = "") =>
  block("catatan", { teks, nada, judul }, lebar);

export const daftarStatus = (judul: string, items: BlockPropsMap["daftar-status"]["items"], lebar: LebarBlok = "setengah") =>
  block("daftar-status", { judul, items }, lebar);

export const nav = (kembali?: string, berikutnya?: string) =>
  block("navigasi", { kembaliLabel: "Kembali", kembaliHref: kembali ?? "", berikutnyaLabel: "Berikutnya", berikutnyaHref: berikutnya ?? "" });

export const bagian = (judul: string, gaya: BlockPropsMap["judul-bagian"]["gaya"] = "pita") => block("judul-bagian", { judul, gaya });

export const sorotan = (items: BlockPropsMap["sorotan"]["items"]) => block("sorotan", { items });

export const predikat = (props: Partial<BlockPropsMap["predikat"]>, lebar: LebarBlok = "sepertiga") => block("predikat", props, lebar);

export const gambar = (props: Partial<BlockPropsMap["gambar"]>) => block("gambar", props);

export const peta = (props: Partial<BlockPropsMap["peta"]>) => block("peta", props);

const formatId = new Intl.NumberFormat("id-ID");
export const angka = (value: number) => formatId.format(value);
