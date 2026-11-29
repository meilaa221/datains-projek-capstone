import { parseAngka } from "@/lib/blocks/table";
import { siapkanRumus } from "./rumus";
import { SERI_BARIS, SERI_RUMUS, type Agregasi, type ChartConfig, type ChartResult, type DatasetColumn, type DatasetRowData } from "./types";

export function aggregate(values: number[], agregasi: Exclude<Agregasi, "UNIK" | "RUMUS">): number {
  if (agregasi === "COUNT") return values.length;
  if (values.length === 0) return 0;
  switch (agregasi) {
    case "SUM":
      return values.reduce((sum, value) => sum + value, 0);
    case "AVG":
      return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 100) / 100;
    case "MIN":
      return Math.min(...values);
    case "MAX":
      return Math.max(...values);
  }
}

/** Angka dari sel dataset ("1.150", "3,5", 12); null bila bukan angka sehingga dilewati. */
function toNumber(value: string | number | undefined): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  return value === undefined ? null : parseAngka(String(value));
}

/**
 * Nilai satu seri untuk sekelompok baris. UNIK menghitung nilai berbeda, COUNT menghitung baris
 * (atau baris yang kolomnya terisi), SUM/AVG/MIN/MAX melewati isi yang bukan angka.
 */
function hitungMentah(rows: DatasetRowData[], key: string, agregasi: Exclude<Agregasi, "RUMUS">): number {
  if (agregasi === "UNIK") return new Set(rows.map((row) => String(row[key] ?? "").trim()).filter(Boolean)).size;
  if (key === SERI_BARIS) return rows.length;
  if (agregasi === "COUNT") return rows.filter((row) => String(row[key] ?? "").trim() !== "").length;
  return aggregate(rows.map((row) => toNumber(row[key])).filter((value): value is number => value !== null), agregasi);
}

// Dibulatkan agar sisa pecahan floating point (mis. 6154.450000000003) tidak terbawa ke tampilan.
const hitung = (rows: DatasetRowData[], key: string, agregasi: Exclude<Agregasi, "RUMUS">) =>
  Math.round(hitungMentah(rows, key, agregasi) * 10000) / 10000;

/**
 * Kolom dianggap berisi angka bila sebagian besar isinya (≥ 80% sel terisi) terbaca sebagai angka.
 * Kolom kategori yang angkanya tersimpan sebagai teks (NIM, NIDN, kode) dianggap teks karena
 * menjumlahkannya tidak bermakna. Dipakai builder agar Jumlah/Rata-rata/Min/Maks tidak dipasangkan
 * dengan kolom teks (hasilnya selalu 0).
 */
export function kolomBerisiAngka(rows: DatasetRowData[], column: DatasetColumn) {
  const terisi = rows.filter((row) => String(row[column.key] ?? "").trim() !== "");
  if (terisi.length === 0) return false;
  if (column.tipe === "dimensi" && !terisi.some((row) => typeof row[column.key] === "number")) return false;
  return terisi.filter((row) => toNumber(row[column.key]) !== null).length >= terisi.length * 0.8;
}

/**
 * Mengubah baris dataset menjadi data siap gambar: dikelompokkan per dimensi,
 * diagregasi per kolom nilai, lalu diurutkan dan dibatasi sesuai konfigurasi.
 */
export function buildChartResult(rows: DatasetRowData[], columns: DatasetColumn[], config: ChartConfig): ChartResult {
  const filtered =
    config.filterKolom && config.filterNilai
      ? rows.filter((row) => String(row[config.filterKolom!] ?? "").trim() === config.filterNilai!.trim())
      : rows;

  const labelOf = (key: string) =>
    key === SERI_BARIS ? "Jumlah data" : key === SERI_RUMUS ? config.judul || "Hasil rumus" : (columns.find((column) => column.key === key)?.label ?? key);
  const rumus = config.agregasi === "RUMUS" ? siapkanRumus(config.rumus, columns) : null;
  const ukuran = rumus ? [SERI_RUMUS] : config.agregasi === "COUNT" && config.ukuran.length === 0 ? [SERI_BARIS] : config.ukuran;
  const nilai = (groupRows: DatasetRowData[], key: string) =>
    rumus ? rumus(groupRows) : hitung(groupRows, key, config.agregasi as Exclude<Agregasi, "RUMUS">);

  if (!config.dimensi) {
    return {
      categories: ["Total"],
      series: ukuran.map((key) => ({
        key,
        label: labelOf(key),
        values: [nilai(filtered, key)],
      })),
    };
  }

  const groups = new Map<string, DatasetRowData[]>();
  for (const row of filtered) {
    const category = String(row[config.dimensi] ?? "—");
    const group = groups.get(category);
    if (group) group.push(row);
    else groups.set(category, [row]);
  }

  let entries = [...groups.entries()].map(([category, groupRows]) => ({
    category,
    values: ukuran.map((key) => nilai(groupRows, key)),
  }));

  if (config.urutan !== "NONE") {
    const direction = config.urutan === "ASC" ? 1 : -1;
    entries = entries.sort((a, b) => (a.values[0] - b.values[0]) * direction);
  }
  if (config.batas) entries = entries.slice(0, config.batas);

  return {
    categories: entries.map((entry) => entry.category),
    series: ukuran.map((key, index) => ({
      key,
      label: labelOf(key),
      values: entries.map((entry) => entry.values[index]),
    })),
  };
}

/** Nilai unik sebuah kolom dimensi, untuk pilihan filter di builder. */
export function distinctValues(rows: DatasetRowData[], key: string) {
  return [...new Set(rows.map((row) => String(row[key] ?? "")))].filter(Boolean);
}
