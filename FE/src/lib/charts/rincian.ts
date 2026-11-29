import { resolveTable, type ResolvedTable } from "@/lib/blocks/table";
import { cekRumus, siapkanRumus } from "./rumus";
import type { TampilanGrafik } from "./tampilan";
import type { ChartConfig, ChartTemplate, DatasetColumn, DatasetRowData } from "./types";

/** Dataset kedua yang digabung ke Tabel Rincian (mis. isi Buku Panduan IKU per jenjang). */
export interface DataGabungan {
  nama: string;
  kolom: DatasetColumn[];
  rows: DatasetRowData[];
}

/** Template yang bisa memakai dataset gabungan: Tabel Rincian dan Kartu Angka (mis. capaian ÷ AEE ideal di Panduan). */
export const bisaGabung = (template: ChartTemplate) => template === "RINCIAN" || template === "KPI";

const formatId = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
/** Angka gaya Indonesia; `desimal` (mis. "2" dari {=2 …}) = jumlah angka di belakang koma yang selalu ditulis. */
const tulisAngka = (value: number, desimal?: string) =>
  desimal ? new Intl.NumberFormat("id-ID", { minimumFractionDigits: Number(desimal), maximumFractionDigits: Number(desimal) }).format(value) : formatId.format(value);

/** Angka pertama di teks sel gaya Indonesia, mis. "5 artikel" → 5, "1.234,5" → 1234.5. */
function angkaDiSel(teksSel: string): number | null {
  const cocok = teksSel.match(/-?\d[\d.]*(,\d+)?/);
  return cocok ? Number(cocok[0].replace(/\./g, "").replace(",", ".")) : null;
}
const teks = (value: unknown) => String(value ?? "").trim();

/** Baris dataset yang dipakai Tabel Rincian (setelah filter). */
export function barisRincian(rows: DatasetRowData[], config: Pick<ChartConfig, "filterKolom" | "filterNilai">) {
  if (!config.filterKolom || !config.filterNilai) return rows;
  return rows.filter((row) => teks(row[config.filterKolom!]) === config.filterNilai!.trim());
}

/** Kolom yang bisa dipakai di tabel: kolom dataset utama lalu kolom dataset gabungan yang namanya belum ada. */
export function kolomRincian(kolom: DatasetColumn[], gabungan: DataGabungan | null): DatasetColumn[] {
  if (!gabungan) return kolom;
  const ada = new Set(kolom.map((column) => column.key));
  return [...kolom, ...gabungan.kolom.filter((column) => !ada.has(column.key))];
}

/**
 * Setiap baris utama dilengkapi kolom dari baris dataset gabungan yang nilai kuncinya sama
 * (mis. jenjang D3 ↔ D3). Nilai dataset utama didahulukan bila nama kolomnya sama.
 */
export function gabungkan(rows: DatasetRowData[], tampilan: Pick<TampilanGrafik, "gabung">, gabungan: DataGabungan | null): DatasetRowData[] {
  const indeks = indeksGabungan(tampilan.gabung, gabungan);
  if (!indeks) return rows;
  return rows.map((row) => ({ ...(indeks.get(teks(row[tampilan.gabung.kunci])) ?? {}), ...row }));
}

/** Baris dataset gabungan (setelah disaring) per nilai kunci, atau null bila penggabungan belum lengkap. */
function indeksGabungan(gabung: TampilanGrafik["gabung"], gabungan: DataGabungan | null) {
  const { kunci, kunciGabung, saringKolom, saringNilai } = gabung;
  if (!gabungan || !kunci || !kunciGabung) return null;
  const baris = saringKolom && saringNilai ? gabungan.rows.filter((row) => teks(row[saringKolom]) === saringNilai) : gabungan.rows;
  return new Map(baris.map((row) => [teks(row[kunciGabung]), row]));
}

/** Nilai kunci dataset utama yang tidak punya pasangan di dataset gabungan, mis. jenjang "D1" yang tidak ada di referensi. */
export function kunciTanpaPasangan(rows: DatasetRowData[], tampilan: Pick<TampilanGrafik, "gabung">, gabungan: DataGabungan | null): string[] {
  const indeks = indeksGabungan(tampilan.gabung, gabungan);
  if (!indeks) return [];
  return [...new Set(rows.map((row) => teks(row[tampilan.gabung.kunci])).filter((nilai) => !indeks.has(nilai)))];
}

/**
 * Isi kolom "Teks + isi kolom": {nama_kolom} diganti nilai baris, {= rumus} dihitung untuk baris itu
 * (mis. {= lulus_tepat_waktu / mahasiswa_aktif * 100}). Angka ditulis gaya Indonesia; {=2 …} / {#2 …} = selalu 2 desimal.
 * Di rumus {# …}: @kolom = nilai baris sebagai teks/angka, @!kolom = isi kolom disisipkan apa adanya sebagai
 * bagian rumus (mis. syarat dari Referensi IKU: kuartil_scopus = "Q1").
 */
export function isiPolaRincian(pola: string, row: DatasetRowData, kolom: DatasetColumn[], hitungan: DataGabungan | null = null): string {
  const kosong = (key: string) => teks(row[key]) === "";
  // {# rumus}: dihitung atas seluruh dataset hitungan (mis. Tracer Study); @kolom = nilai baris tabel ini.
  const denganHitungan = pola.replace(/\{#(?:(\d)\s)?\s*([^}]+)\}/g, (_, desimal: string | undefined, rumus: string) => {
    if (!hitungan) return "[pilih dataset hitungan]";
    const mentah = rumus.replace(/@!(\w+)/g, (cocok, key: string) => (row[key] === undefined ? cocok : String(row[key])));
    const isi = mentah.replace(/@(\w+)/g, (cocok, key: string) => {
      const value = row[key];
      if (value === undefined) return cocok;
      return typeof value === "number" ? String(value) : `"${String(value).replace(/"/g, "'")}"`;
    });
    const salah = cekRumus(isi, hitungan.kolom);
    return salah ? `[rumus: ${salah}]` : tulisAngka(siapkanRumus(isi, hitungan.kolom)(hitungan.rows), desimal);
  });
  const denganRumus = denganHitungan.replace(/\{=(?:(\d)\s)?\s*([^}]+)\}/g, (_, desimal: string | undefined, rumus: string) => {
    const salah = cekRumus(rumus, kolom);
    if (salah) return `[rumus: ${salah}]`;
    // Kolom yang kosong di baris ini (mis. jenjang tidak ada di referensi) tidak dihitung sebagai 0.
    if (kolom.some((column) => new RegExp(`(^|[^\\w])${column.key}($|[^\\w])`).test(rumus) && kosong(column.key))) return "—";
    return tulisAngka(siapkanRumus(rumus, kolom)([row]), desimal);
  });
  return denganRumus.replace(/\{([^}=][^}]*)\}/g, (cocok, key: string) => {
    const value = row[key.trim()];
    if (value === undefined) return kolom.some((column) => column.key === key.trim()) ? "—" : cocok;
    return typeof value === "number" ? formatId.format(value) : String(value);
  });
}

/** Dataset rumus {# …} Tabel Rincian, dengan baris dataset tumpukan (bila ada) ditambahkan di bawahnya. */
export function tumpukHitungan(hitungan: DataGabungan | null, tumpukan: DataGabungan | null): DataGabungan | null {
  if (!hitungan || !tumpukan) return hitungan;
  return { nama: `${hitungan.nama} + ${tumpukan.nama}`, kolom: kolomRincian(hitungan.kolom, tumpukan), rows: [...hitungan.rows, ...tumpukan.rows] };
}

/**
 * Baris & kolom yang dihitung Kartu Angka: baris dataset tumpukan (bila ada) ditambahkan di bawah,
 * lalu tiap baris dilengkapi dataset gabungan.
 */
export function sumberKartu(
  rows: DatasetRowData[],
  kolom: DatasetColumn[],
  tampilan: Pick<TampilanGrafik, "gabung">,
  gabungan: DataGabungan | null,
  tumpukan: DataGabungan | null,
): { kolom: DatasetColumn[]; rows: DatasetRowData[] } {
  const barisTumpuk = tumpukan ? [...rows, ...tumpukan.rows] : rows;
  return { kolom: kolomRincian(kolomRincian(kolom, tumpukan), gabungan), rows: gabungkan(barisTumpuk, tampilan, gabungan) };
}

/** Tabel Rincian: 1 baris dataset = 1 baris tabel, memakai pengaturan kolom di tampilan grafik. */
export function tabelRincian(
  rows: DatasetRowData[],
  kolom: DatasetColumn[],
  config: Pick<ChartConfig, "filterKolom" | "filterNilai">,
  tampilan: TampilanGrafik,
  gabungan: DataGabungan | null = null,
  hitungan: DataGabungan | null = null,
): ResolvedTable {
  const semuaKolom = kolomRincian(kolom, gabungan);
  const baris = gabungkan(barisRincian(rows, config), tampilan, gabungan);
  // Kolom teks/rumus dihitung lebih dulu per baris, lalu ditampilkan seperti kolom biasa.
  const kolomTabel = tampilan.tabel.kolom.map((column, index) => (column.key === "__pola" ? { ...column, key: `__isi_${index}` } : column));
  const barisTabel = baris.map((row, urut) => {
    // no_baris: nomor urut baris, mis. pola "1.{no_baris}" → 1.1, 1.2, ...
    const isi: DatasetRowData = { ...row, no_baris: urut + 1 };
    tampilan.tabel.kolom.forEach((column, index) => {
      if (column.key === "__pola") isi[`__isi_${index}`] = isiPolaRincian(column.pola ?? "", { ...row, no_baris: urut + 1 }, semuaKolom, hitungan);
    });
    return isi;
  });
  const semua = resolveTable({ ...tampilan.tabel, sumber: "dataset", kolom: kolomTabel }, barisTabel);
  // Baris yang angkanya 0 di kolom terpilih disembunyikan, mis. SDG pilihan yang tidak dijalankan kampus.
  const tampil = (cells: string[]) => tampilan.sembunyikanNol < 0 || angkaDiSel(cells[tampilan.sembunyikanNol] ?? "") !== 0;
  const tabel = { ...semua, rows: semua.rows.filter((row) => tampil(row.cells)), totalRow: null };
  if (tampilan.tabel.total === "otomatis") {
    return tampilan.sembunyikanNol < 0
      ? semua
      : resolveTable({ ...tampilan.tabel, sumber: "dataset", kolom: kolomTabel }, barisTabel.filter((_, index) => tampil(semua.rows[index].cells)));
  }
  if (tampilan.tabel.total !== "manual") return tabel;
  // Baris total "tulis sendiri": teks/rumus per kolom; @kolom dan {kolom} diambil dari baris pertama tabel.
  // {total} / {total:2} = jumlah angka di kolom ini (angka pertama tiap sel, mis. "5 artikel" → 5).
  const totalRow = tampilan.tabel.kolom.map((_, index) => {
    const pola = (tampilan.tabel.barisTotal[index] ?? "").replace(/\{total(?::(\d))?\}/g, (_, desimal: string | undefined) =>
      tulisAngka(tabel.rows.reduce((sum, row) => sum + (angkaDiSel(row.cells[index] ?? "") ?? 0), 0), desimal),
    );
    return isiPolaRincian(pola, baris[0] ?? {}, semuaKolom, hitungan);
  });
  return { ...tabel, totalRow: tabel.rows.length ? totalRow : null };
}
