import { parseAngka } from "@/lib/blocks/table";
import type { DatasetColumn, DatasetRowData } from "./types";

// Rumus grafik yang ditulis admin, mis. `lulus / total * 100` atau `COUNT(status = "Aktif") / COUNT() * 100`.
// Dihitung per kelompok baris (per kategori, atau seluruh data untuk Kartu Angka). Tidak memakai eval:
// teks diurai menjadi pohon ekspresi lalu dihitung.
//
// - Nama kolom saja        → jumlah (SUM) kolom itu pada semua baris.
// - SUM/AVG/MIN/MAX(kolom) → agregasi kolom; boleh diberi syarat: SUM(sks, status = "Aktif").
// - COUNT()                → banyak baris; COUNT(kolom) = banyak baris yang kolomnya terisi;
//                            COUNT(syarat) = banyak baris yang memenuhi syarat.
// - UNIK(kolom)            → banyak nilai berbeda.
// - Syarat: kolom = "teks" | angka, juga <> != > < >= <=, digabung dengan DAN / ATAU.
// - Kolom bernama dengan spasi ditulis dalam kurung siku: [Nama Kolom]. Awalan "=" ala Excel boleh.

export const FUNGSI_RUMUS = ["SUM", "AVG", "COUNT", "UNIK", "MIN", "MAX"] as const;
type Fungsi = (typeof FUNGSI_RUMUS)[number];

const OPERATOR_SYARAT = ["=", "<>", "!=", ">=", "<=", ">", "<"] as const;
type OperatorSyarat = (typeof OPERATOR_SYARAT)[number];

type Syarat =
  | { jenis: "banding"; kolom: string; op: OperatorSyarat; nilai: string | number }
  | { jenis: "gabung"; op: "DAN" | "ATAU"; kiri: Syarat; kanan: Syarat };

type Ekspresi =
  | { jenis: "angka"; nilai: number }
  | { jenis: "kolom"; kolom: string }
  | { jenis: "fungsi"; fungsi: Fungsi; kolom: string | null; syarat: Syarat | null }
  | { jenis: "negatif"; isi: Ekspresi }
  | { jenis: "operasi"; op: "+" | "-" | "*" | "/"; kiri: Ekspresi; kanan: Ekspresi };

type Token =
  | { t: "angka"; v: number }
  | { t: "teks"; v: string }
  | { t: "nama"; v: string }
  | { t: "op"; v: string };

class RumusError extends Error {}

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  const text = input.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (/\s/.test(c)) {
      i++;
    } else if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(text[i + 1] ?? ""))) {
      const m = text.slice(i).match(/^[0-9]*\.?[0-9]+/)!;
      tokens.push({ t: "angka", v: Number(m[0]) });
      i += m[0].length;
    } else if (c === '"' || c === "'") {
      const end = text.indexOf(c, i + 1);
      if (end < 0) throw new RumusError("Tanda kutip belum ditutup.");
      tokens.push({ t: "teks", v: text.slice(i + 1, end) });
      i = end + 1;
    } else if (c === "[") {
      const end = text.indexOf("]", i + 1);
      if (end < 0) throw new RumusError("Kurung siku [ belum ditutup.");
      tokens.push({ t: "nama", v: text.slice(i + 1, end).trim() });
      i = end + 1;
    } else if (/[A-Za-z_]/.test(c)) {
      const m = text.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*/)!;
      tokens.push({ t: "nama", v: m[0] });
      i += m[0].length;
    } else {
      const dua = text.slice(i, i + 2);
      if (["<>", "!=", ">=", "<="].includes(dua)) {
        tokens.push({ t: "op", v: dua });
        i += 2;
      } else if ("+-*/(),=<>".includes(c)) {
        tokens.push({ t: "op", v: c });
        i++;
      } else {
        throw new RumusError(`Karakter "${c}" tidak dikenali.`);
      }
    }
  }
  return tokens;
}

/** Mengurai teks rumus. `columns` dipakai untuk memastikan nama kolom ada di dataset. */
function parse(input: string, columns: DatasetColumn[]): Ekspresi {
  const isi = input.trim().replace(/^=/, "");
  if (!isi.trim()) throw new RumusError("Rumus masih kosong.");
  const tokens = tokenize(isi);
  let pos = 0;

  const lihat = () => tokens[pos];
  const kata = () => {
    const token = tokens[pos];
    return token?.t === "nama" ? token.v.toUpperCase() : "";
  };
  const isOp = (v: string) => lihat()?.t === "op" && lihat()!.v === v;
  const harus = (v: string) => {
    if (!isOp(v)) throw new RumusError(`Kurang tanda "${v}".`);
    pos++;
  };

  function kolom(nama: string): string {
    const lower = nama.toLowerCase();
    const found = columns.find((c) => c.key.toLowerCase() === lower) ?? columns.find((c) => c.label.toLowerCase() === lower);
    if (!found) throw new RumusError(`Kolom "${nama}" tidak ada di dataset ini.`);
    return found.key;
  }

  function nilaiLiteral(): string | number {
    const token = lihat();
    if (token?.t === "teks" || token?.t === "angka") {
      pos++;
      return token.v;
    }
    if (isOp("-") && tokens[pos + 1]?.t === "angka") {
      pos += 2;
      return -(tokens[pos - 1] as { v: number }).v;
    }
    throw new RumusError('Setelah tanda pembanding harus ada nilai, mis. "Aktif" atau 3.');
  }

  function syaratTunggal(): Syarat {
    if (isOp("(")) {
      pos++;
      const isiSyarat = syarat();
      harus(")");
      return isiSyarat;
    }
    const token = lihat();
    if (token?.t !== "nama") throw new RumusError("Syarat harus diawali nama kolom, mis. status = \"Aktif\".");
    pos++;
    const op = lihat();
    if (op?.t !== "op" || !(OPERATOR_SYARAT as readonly string[]).includes(op.v)) throw new RumusError(`Setelah kolom "${token.v}" harus ada =, <>, >, <, >=, atau <=.`);
    pos++;
    return { jenis: "banding", kolom: kolom(token.v), op: op.v as OperatorSyarat, nilai: nilaiLiteral() };
  }

  function syarat(): Syarat {
    let kiri = syaratTunggal();
    while (["DAN", "AND", "ATAU", "OR"].includes(kata())) {
      const op = ["DAN", "AND"].includes(kata()) ? "DAN" : "ATAU";
      pos++;
      kiri = { jenis: "gabung", op, kiri, kanan: syaratTunggal() };
    }
    return kiri;
  }

  // Argumen berupa syarat bila setelah nama kolom ada tanda pembanding.
  const argumenSyarat = () => {
    const next = tokens[pos + 1];
    return isOp("(") || (lihat()?.t === "nama" && next?.t === "op" && (OPERATOR_SYARAT as readonly string[]).includes(next.v));
  };

  function fungsi(nama: Fungsi): Ekspresi {
    harus("(");
    let namaKolom: string | null = null;
    let isiSyarat: Syarat | null = null;
    if (!isOp(")")) {
      if (nama === "COUNT" && argumenSyarat()) {
        isiSyarat = syarat();
      } else {
        const token = lihat();
        if (token?.t !== "nama") throw new RumusError(`${nama}( ) harus berisi nama kolom.`);
        pos++;
        namaKolom = kolom(token.v);
        if (isOp(",")) {
          pos++;
          isiSyarat = syarat();
        }
      }
    } else if (nama !== "COUNT") {
      throw new RumusError(`${nama}( ) harus berisi nama kolom.`);
    }
    harus(")");
    return { jenis: "fungsi", fungsi: nama, kolom: namaKolom, syarat: isiSyarat };
  }

  function faktor(): Ekspresi {
    const token = lihat();
    if (!token) throw new RumusError("Rumus belum selesai.");
    if (isOp("-")) {
      pos++;
      return { jenis: "negatif", isi: faktor() };
    }
    if (isOp("(")) {
      pos++;
      const isiKurung = ekspresi();
      harus(")");
      return isiKurung;
    }
    if (token.t === "angka") {
      pos++;
      return { jenis: "angka", nilai: token.v };
    }
    if (token.t === "nama") {
      pos++;
      const upper = token.v.toUpperCase();
      if ((FUNGSI_RUMUS as readonly string[]).includes(upper) && isOp("(")) return fungsi(upper as Fungsi);
      return { jenis: "kolom", kolom: kolom(token.v) };
    }
    if (token.t === "teks") throw new RumusError(`Teks "${token.v}" hanya boleh dipakai di syarat, mis. COUNT(status = "${token.v}").`);
    throw new RumusError(`Tanda "${token.v}" tidak pada tempatnya.`);
  }

  function suku(): Ekspresi {
    let kiri = faktor();
    while (isOp("*") || isOp("/")) {
      const op = lihat()!.v as "*" | "/";
      pos++;
      kiri = { jenis: "operasi", op, kiri, kanan: faktor() };
    }
    return kiri;
  }

  function ekspresi(): Ekspresi {
    let kiri = suku();
    while (isOp("+") || isOp("-")) {
      const op = lihat()!.v as "+" | "-";
      pos++;
      kiri = { jenis: "operasi", op, kiri, kanan: suku() };
    }
    return kiri;
  }

  const hasil = ekspresi();
  if (pos < tokens.length) {
    const sisa = tokens[pos];
    throw new RumusError(sisa.t === "op" && sisa.v === "=" ? 'Tanda "=" hanya untuk syarat di dalam fungsi, mis. COUNT(status = "Aktif").' : `Ada bagian berlebih mulai dari "${String(sisa.v)}".`);
  }
  return hasil;
}

function angka(value: string | number | undefined): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  return value === undefined ? null : parseAngka(String(value));
}

function cocok(row: DatasetRowData, syarat: Syarat): boolean {
  if (syarat.jenis === "gabung") return syarat.op === "DAN" ? cocok(row, syarat.kiri) && cocok(row, syarat.kanan) : cocok(row, syarat.kiri) || cocok(row, syarat.kanan);
  const cell = row[syarat.kolom];
  if (typeof syarat.nilai === "number") {
    const value = angka(cell);
    if (value === null) return syarat.op === "<>" || syarat.op === "!=";
    switch (syarat.op) {
      case "=": return value === syarat.nilai;
      case "<>": case "!=": return value !== syarat.nilai;
      case ">": return value > syarat.nilai;
      case "<": return value < syarat.nilai;
      case ">=": return value >= syarat.nilai;
      case "<=": return value <= syarat.nilai;
    }
  }
  const kiri = String(cell ?? "").trim().toLowerCase();
  const kanan = String(syarat.nilai).trim().toLowerCase();
  switch (syarat.op) {
    case "=": return kiri === kanan;
    case "<>": case "!=": return kiri !== kanan;
    case ">": return kiri > kanan;
    case "<": return kiri < kanan;
    case ">=": return kiri >= kanan;
    case "<=": return kiri <= kanan;
  }
}

function hitungFungsi(node: Extract<Ekspresi, { jenis: "fungsi" }>, rows: DatasetRowData[]): number {
  const baris = node.syarat ? rows.filter((row) => cocok(row, node.syarat!)) : rows;
  if (node.fungsi === "COUNT") return node.kolom ? baris.filter((row) => String(row[node.kolom!] ?? "").trim() !== "").length : baris.length;
  if (node.fungsi === "UNIK") return new Set(baris.map((row) => String(row[node.kolom!] ?? "").trim()).filter(Boolean)).size;
  const values = baris.map((row) => angka(row[node.kolom!])).filter((value): value is number => value !== null);
  if (values.length === 0) return 0;
  switch (node.fungsi) {
    case "SUM": return values.reduce((sum, value) => sum + value, 0);
    case "AVG": return values.reduce((sum, value) => sum + value, 0) / values.length;
    case "MIN": return Math.min(...values);
    case "MAX": return Math.max(...values);
  }
}

function evaluasi(node: Ekspresi, rows: DatasetRowData[]): number {
  switch (node.jenis) {
    case "angka": return node.nilai;
    case "kolom": return hitungFungsi({ jenis: "fungsi", fungsi: "SUM", kolom: node.kolom, syarat: null }, rows);
    case "fungsi": return hitungFungsi(node, rows);
    case "negatif": return -evaluasi(node.isi, rows);
    case "operasi": {
      const kiri = evaluasi(node.kiri, rows);
      const kanan = evaluasi(node.kanan, rows);
      if (node.op === "+") return kiri + kanan;
      if (node.op === "-") return kiri - kanan;
      if (node.op === "*") return kiri * kanan;
      return kanan === 0 ? Number.NaN : kiri / kanan;
    }
  }
}

/** Pesan kesalahan rumus dalam bahasa sehari-hari, atau null bila rumus benar. */
export function cekRumus(rumus: string, columns: DatasetColumn[]): string | null {
  try {
    parse(rumus, columns);
    return null;
  } catch (error) {
    if (error instanceof RumusError) return error.message;
    throw error;
  }
}

/** Membuat fungsi penghitung dari rumus yang sudah dicek; hasil tidak terhingga (mis. bagi nol) menjadi 0. */
export function siapkanRumus(rumus: string, columns: DatasetColumn[]): (rows: DatasetRowData[]) => number {
  let pohon: Ekspresi;
  try {
    pohon = parse(rumus, columns);
  } catch {
    return () => 0;
  }
  return (rows) => {
    const hasil = evaluasi(pohon, rows);
    return Number.isFinite(hasil) ? Math.round(hasil * 10000) / 10000 : 0;
  };
}

function tulisSyarat(syarat: Syarat): string {
  if (syarat.jenis === "gabung") return `${tulisSyarat(syarat.kiri)} ${syarat.op} ${tulisSyarat(syarat.kanan)}`;
  return `${syarat.kolom} ${syarat.op} ${typeof syarat.nilai === "number" ? syarat.nilai : `"${syarat.nilai}"`}`;
}

function tulis(node: Extract<Ekspresi, { jenis: "fungsi" | "kolom" }>): string {
  if (node.jenis === "kolom") return node.kolom;
  const isi = [node.kolom, node.syarat ? tulisSyarat(node.syarat) : null].filter(Boolean).join(", ");
  return `${node.fungsi}(${isi})`;
}

function artikan(node: Extract<Ekspresi, { jenis: "fungsi" | "kolom" }>, labelOf: (key: string) => string): string {
  if (node.jenis === "kolom") return `jumlah total kolom "${labelOf(node.kolom)}"`;
  const syarat = node.syarat ? ` yang ${tulisSyarat(node.syarat)}` : "";
  const kolom = node.kolom ? `"${labelOf(node.kolom)}"` : "";
  switch (node.fungsi) {
    case "COUNT": return node.kolom ? `banyak baris${syarat} yang kolom ${kolom} terisi` : `banyak baris${syarat}`;
    case "UNIK": return `banyak nilai berbeda pada kolom ${kolom}${syarat ? ` (hanya baris${syarat})` : ""}`;
    case "SUM": return `jumlah total kolom ${kolom}${syarat ? ` (hanya baris${syarat})` : ""}`;
    case "AVG": return `rata-rata kolom ${kolom}${syarat ? ` (hanya baris${syarat})` : ""}`;
    case "MIN": return `nilai terkecil kolom ${kolom}${syarat ? ` (hanya baris${syarat})` : ""}`;
    case "MAX": return `nilai terbesar kolom ${kolom}${syarat ? ` (hanya baris${syarat})` : ""}`;
  }
}

/**
 * Menguraikan rumus menjadi bagian-bagian hitungnya beserta nilainya pada `rows`, untuk penjelasan
 * "angka ini dari mana". Kosong bila rumus tidak valid.
 */
export function rincianRumus(rumus: string, columns: DatasetColumn[], rows: DatasetRowData[]): { teks: string; arti: string; nilai: number }[] {
  let pohon: Ekspresi;
  try {
    pohon = parse(rumus, columns);
  } catch {
    return [];
  }
  const labelOf = (key: string) => columns.find((column) => column.key === key)?.label ?? key;
  const bagian = new Map<string, { teks: string; arti: string; nilai: number }>();
  const kunjungi = (node: Ekspresi) => {
    if (node.jenis === "operasi") {
      kunjungi(node.kiri);
      kunjungi(node.kanan);
    } else if (node.jenis === "negatif") {
      kunjungi(node.isi);
    } else if (node.jenis === "fungsi" || node.jenis === "kolom") {
      const teks = tulis(node);
      if (!bagian.has(teks)) bagian.set(teks, { teks, arti: artikan(node, labelOf), nilai: Math.round(evaluasi(node, rows) * 10000) / 10000 });
    }
  };
  kunjungi(pohon);
  return [...bagian.values()];
}
