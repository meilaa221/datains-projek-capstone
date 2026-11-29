import readXlsxFile from "read-excel-file/node";
import { parseAngka } from "@/lib/blocks/table";
import { MAX_BARIS } from "./dataset-builder";
import type { HasilQuery, NilaiSel } from "./konektor/types";

export const MAX_UKURAN_FILE = 10 * 1024 * 1024;
export const EKSTENSI_FILE = [".csv", ".txt", ".xlsx"] as const;

export interface LembarFile {
  nama: string;
  hasil: HasilQuery & { totalBaris: number };
}

/** Delimiter CSV yang paling sering muncul di baris pertama (Excel versi Indonesia memakai ";"). */
function tebakDelimiter(text: string) {
  const barisPertama = text.split(/\r?\n/, 1)[0];
  const kandidat = [",", ";", "\t", "|"];
  return kandidat.reduce((terbaik, char) => (barisPertama.split(char).length > barisPertama.split(terbaik).length ? char : terbaik), ",");
}

/** Parser CSV standar (RFC 4180): mendukung tanda kutip, "" di dalam kutipan, dan baris baru di dalam sel. */
function parseCsv(input: string): string[][] {
  // Baris "sep=;" (petunjuk pemisah untuk Excel, dipakai file unduhan Datains) menentukan delimiter.
  const petunjuk = /^sep=(.)\r?\n/.exec(input);
  const text = petunjuk ? input.slice(petunjuk[0].length) : input;
  const delimiter = petunjuk ? petunjuk[1] : tebakDelimiter(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"' && cell === "") quoted = true;
    else if (char === delimiter) {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += char;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

// Kode seperti NIM/NIK/kode pos (berawalan 0 atau sangat panjang) tetap teks agar tidak berubah nilainya.
function nilaiTeks(value: string): NilaiSel {
  // Baris baru/spasi ganda di dalam sel (umum di file Excel) dirapikan agar kategori tidak terpecah.
  const text = value.replace(/\s+/g, " ").trim();
  if (!text) return null;
  if (/^0\d/.test(text) || /^\d{10,}$/.test(text)) return text;
  return parseAngka(text) ?? text;
}

function nilaiExcel(value: unknown): NilaiSel {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "string") return nilaiTeks(value);
  if (typeof value === "number" || typeof value === "boolean") return value;
  return String(value);
}

/** Tabel mentah → hasil seperti query: baris pertama yang terisi jadi judul kolom, baris kosong dilewati. */
function keHasil(tabel: NilaiSel[][]): LembarFile["hasil"] {
  const terisi = tabel.filter((row) => row.some((value) => value !== null && value !== ""));
  if (terisi.length === 0) return { kolom: [], rows: [], terpotong: false, totalBaris: 0 };
  const [judul, ...data] = terisi;
  const lebar = Math.max(...terisi.map((row) => row.length));
  const kolom = Array.from({ length: lebar }, (_, index) => {
    const nama = String(judul[index] ?? "").trim();
    return nama || `Kolom ${index + 1}`;
  });
  // Judul kolom kembar diberi akhiran agar nilainya tidak saling menimpa.
  const unik = kolom.map((nama, index) => (kolom.indexOf(nama) === index ? nama : `${nama} (${index + 1})`));
  const rows = data.slice(0, MAX_BARIS).map((row) => Object.fromEntries(unik.map((nama, index) => [nama, row[index] ?? null])));
  return { kolom: unik, rows, terpotong: data.length > MAX_BARIS, totalBaris: data.length };
}

export async function bacaFile(namaFile: string, buffer: Buffer): Promise<LembarFile[]> {
  const nama = namaFile.toLowerCase();
  if (nama.endsWith(".xls")) throw new Error("Format .xls (Excel lama) belum didukung. Simpan ulang sebagai .xlsx atau .csv.");
  if (nama.endsWith(".xlsx")) {
    let sheets;
    try {
      sheets = await readXlsxFile(buffer);
    } catch {
      throw new Error("File Excel tidak bisa dibaca. Pastikan file .xlsx tidak rusak atau terkunci kata sandi.");
    }
    return sheets.map((sheet) => ({ nama: sheet.sheet, hasil: keHasil(sheet.data.map((row) => row.map(nilaiExcel))) }));
  }
  if (nama.endsWith(".csv") || nama.endsWith(".txt")) {
    const text = buffer.toString("utf8").replace(/^﻿/, "");
    return [{ nama: "CSV", hasil: keHasil(parseCsv(text).map((row) => row.map(nilaiTeks))) }];
  }
  throw new Error("Format file tidak didukung. Gunakan .csv atau .xlsx.");
}

const formatAngka = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 4 });

/**
 * Baca file apa adanya sebagai teks per sel (tanpa mengubah jadi angka), untuk mengisi tabel
 * manual di halaman. Angka Excel ditulis gaya Indonesia ("1.150", "3,5") dan tanggal sebagai dd/mm/yyyy.
 */
export async function bacaLembarMentah(namaFile: string, buffer: Buffer): Promise<{ nama: string; rows: string[][] }[]> {
  const nama = namaFile.toLowerCase();
  const rapikan = (rows: string[][]) => rows.filter((row) => row.some((cell) => cell.trim() !== "")).map((row) => row.map((cell) => cell.trim()));
  if (nama.endsWith(".xls")) throw new Error("Format .xls (Excel lama) belum didukung. Simpan ulang sebagai .xlsx atau .csv.");
  if (nama.endsWith(".xlsx")) {
    let sheets;
    try {
      sheets = await readXlsxFile(buffer);
    } catch {
      throw new Error("File Excel tidak bisa dibaca. Pastikan file .xlsx tidak rusak atau terkunci kata sandi.");
    }
    const teks = (value: unknown) =>
      value === null || value === undefined
        ? ""
        : value instanceof Date
          ? value.toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit", year: "numeric" })
          : typeof value === "number"
            ? formatAngka.format(value)
            : String(value);
    return sheets.map((sheet) => ({ nama: sheet.sheet, rows: rapikan(sheet.data.map((row) => row.map(teks))) }));
  }
  if (nama.endsWith(".csv") || nama.endsWith(".txt")) {
    return [{ nama: "CSV", rows: rapikan(parseCsv(buffer.toString("utf8").replace(/^﻿/, ""))) }];
  }
  throw new Error("Format file tidak didukung. Gunakan .csv atau .xlsx.");
}
