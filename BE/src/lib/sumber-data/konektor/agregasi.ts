import type { HasilQuery, NilaiSel } from "./types";

/**
 * Untuk konektor non-SQL (web service): hitung jumlah baris per kombinasi kolom `kelompok`,
 * atau kembalikan data per baris bila tanpa pengelompokan.
 */
export function kelompokkan(
  mentah: Record<string, unknown>[],
  kelompok: string[],
  batasBaris: number,
  nilai: (value: unknown) => NilaiSel,
  sumber: string,
): HasilQuery {
  if (kelompok.length) {
    const hilang = kelompok.filter((key) => mentah.length > 0 && !(key in mentah[0]));
    if (hilang.length) throw new Error(`Kolom pengelompokan tidak ada di data ${sumber}: ${hilang.join(", ")}.`);
    const grup = new Map<string, { nilai: NilaiSel[]; jumlah: number }>();
    for (const row of mentah) {
      const isi = kelompok.map((key) => nilai(row[key]));
      const kunci = JSON.stringify(isi);
      const entry = grup.get(kunci);
      if (entry) entry.jumlah++;
      else grup.set(kunci, { nilai: isi, jumlah: 1 });
    }
    const rows = [...grup.values()].map(({ nilai: isi, jumlah }) =>
      Object.fromEntries<NilaiSel>([...kelompok.map((key, index) => [key, isi[index]] as const), ["jumlah", jumlah]]),
    );
    return { kolom: [...kelompok, "jumlah"], rows: rows.slice(0, batasBaris), terpotong: rows.length > batasBaris };
  }

  const kolom = [...new Set(mentah.slice(0, 50).flatMap((row) => Object.keys(row)))];
  const rows = mentah.slice(0, batasBaris).map((row) => Object.fromEntries(kolom.map((key) => [key, nilai(row[key])])));
  return { kolom, rows, terpotong: mentah.length > batasBaris };
}
