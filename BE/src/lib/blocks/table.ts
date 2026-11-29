import type { DatasetRowData } from "@/lib/charts/types";
import type { BlockPropsMap, TabelKolom } from "./types";

export interface ResolvedTable {
  kolom: TabelKolom[];
  rows: { cells: string[]; href: string | null }[];
  totalRow: string[] | null;
}

const NUMBER_PATTERN = /^-?\d{1,3}(\.\d{3})*(,\d+)?$|^-?\d+(,\d+)?$|^-?\d+\.\d+$/;

/** Membaca angka gaya Indonesia ("1.150", "21,00") maupun biasa ("12.5"); null bila bukan angka. */
export function parseAngka(value: string): number | null {
  const text = value.trim().replace(/%$/, "");
  if (!text || !NUMBER_PATTERN.test(text)) return null;
  if (/^-?\d+\.\d+$/.test(text) && !/^-?\d{1,3}\.\d{3}$/.test(text)) return Number(text);
  return Number(text.replace(/\./g, "").replace(",", "."));
}

const formatId = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });

function cellToText(value: unknown, kolom: TabelKolom) {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return kolom.format === "angka" ? formatId.format(value) : String(value);
  return String(value);
}

/** Kolom tabel yang isinya teks bebas dengan isian {kolom} dari dataset. */
export const KOLOM_POLA = "__pola";

/** Mengisi {nama_kolom} di teks kolom dengan nilai baris dataset (angka gaya Indonesia). */
function isiPola(pola: string, row: DatasetRowData) {
  return pola.replace(/\{([^}]+)\}/g, (cocok, key: string) => {
    const value = row[key.trim()];
    if (value === undefined) return cocok;
    return typeof value === "number" ? formatId.format(value) : String(value);
  });
}

/** Mengganti {key} (dataset) atau {0} (indeks kolom manual) di pola tautan. */
function fillPattern(pattern: string, lookup: (key: string) => string) {
  return pattern.replace(/\{([^}]+)\}/g, (_, key: string) => encodeURIComponent(lookup(key.trim())));
}

export function resolveTable(props: BlockPropsMap["tabel"], datasetRows: DatasetRowData[] | null): ResolvedTable {
  const kolom = props.kolom;
  let rows: ResolvedTable["rows"];

  if (props.sumber === "dataset") {
    rows = (datasetRows ?? []).map((row) => ({
      cells: kolom.map((column) => (column.key === KOLOM_POLA ? isiPola(column.pola ?? "", row) : cellToText(row[column.key], column))),
      href: props.tautanPola ? fillPattern(props.tautanPola, (key) => String(row[key] ?? "")) : null,
    }));
  } else {
    rows = props.baris.map((cells) => {
      const normalized = kolom.map((_, index) => cells[index] ?? "");
      return {
        cells: normalized,
        href: props.tautanPola ? fillPattern(props.tautanPola, (key) => normalized[Number(key)] ?? "") : null,
      };
    });
  }

  let totalRow: string[] | null = null;
  if (props.total === "manual") {
    totalRow = kolom.map((_, index) => props.barisTotal[index] ?? "");
  } else if (props.total === "otomatis" && rows.length) {
    totalRow = kolom.map((column, index) => {
      if (index === 0) return "Total";
      const numbers = rows.map((row) => parseAngka(row.cells[index]));
      if (column.format === "progres" || numbers.some((value) => value === null)) return "";
      return formatId.format(numbers.reduce<number>((sum, value) => sum + (value ?? 0), 0));
    });
  }

  return { kolom, rows, totalRow };
}
