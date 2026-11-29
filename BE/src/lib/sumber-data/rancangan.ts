import {
  FUNGSI_HITUNG,
  OPERATOR_SARING,
  fungsiTipe,
  type KolomJelajah,
  type Rancangan,
  type RelasiJelajah,
} from "@/shared/rancangan";
import type { Dialek, Jelajah, KolomInfo, KonfigurasiKoneksi, NilaiSel } from "./konektor/types";

/**
 * Pembuat dataset tanpa SQL: menjelajah tabel sumber dan mengubah Rancangan menjadi query SELECT.
 * Semua nama tabel/kolom divalidasi terhadap katalog database sebelum dipakai, dan nilai saringan
 * di-escape, sehingga rancangan dari browser tidak bisa menyisipkan SQL.
 */

const MAX_KOLOM = 8;
const MAX_HITUNG = 6;
const MAX_SARING = 10;

export function kutip(dialek: Dialek, nama: string) {
  if (dialek === "mysql") return `\`${nama.replace(/`/g, "``")}\``;
  if (dialek === "mssql") return nama.split(".").map((bagian) => `[${bagian.replace(/]/g, "]]")}]`).join(".");
  return `"${nama.replace(/"/g, '""')}"`;
}

function teks(dialek: Dialek, nilai: string) {
  return `${dialek === "mssql" ? "N" : ""}'${nilai.replace(/'/g, "''")}'`;
}

/** Nama alias kolom hasil: huruf kecil, angka, garis bawah. */
function aliasAman(nama: string) {
  return (
    nama
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 40) || "kolom"
  );
}

const DASAR_KODE = /^(?:kode|id|kd)_(.+)$|^(.+?)_(?:kode|id|kd)$/i;
const NAMA_LABEL = /^(nama|name|judul|keterangan|nm)(_|$)/i;

function kolomLabel(kolom: KolomInfo[]) {
  const teksKolom = kolom.filter((item) => item.tipe === "teks" && !item.kunciUtama);
  return (teksKolom.find((item) => NAMA_LABEL.test(item.nama)) ?? teksKolom[0])?.nama ?? null;
}

/**
 * Kolom berisi kode yang bisa diganti nama: dari foreign key di database, atau dari pola nama
 * (prodi_kode / id_prodi → tabel "prodi") karena banyak database kampus tidak memakai foreign key.
 */
async function cariRelasi(jelajah: Jelajah, config: KonfigurasiKoneksi, tabel: string, kolom: KolomInfo[], semuaTabel: string[]) {
  const kandidat = new Map<string, { tabel: string; kolomTujuan?: string }>();
  for (const fk of await jelajah.relasiTabel(config, tabel).catch(() => [])) kandidat.set(fk.kolom, { tabel: fk.tabel, kolomTujuan: fk.kolomTujuan });
  for (const item of kolom) {
    if (kandidat.has(item.nama) || item.kunciUtama) continue;
    const dasar = DASAR_KODE.exec(item.nama);
    const nama = (dasar?.[1] ?? dasar?.[2] ?? "").toLowerCase();
    const cocok = nama && semuaTabel.find((t) => t.toLowerCase() === nama || t.toLowerCase().endsWith(`.${nama}`));
    if (cocok && cocok !== tabel) kandidat.set(item.nama, { tabel: cocok });
  }

  const hasil: RelasiJelajah[] = [];
  for (const [nama, target] of kandidat) {
    const kolomTarget = await jelajah.kolomTabel(config, target.tabel).catch(() => []);
    const kunci =
      target.kolomTujuan ??
      (kolomTarget.find((item) => item.kunciUtama) ?? kolomTarget.find((item) => /^(kode|id|kd)$/i.test(item.nama)))?.nama;
    const label = kolomLabel(kolomTarget);
    if (kunci && label) hasil.push({ kolom: nama, tabel: target.tabel, kolomKunci: kunci, kolomNama: label });
  }
  return hasil;
}

export async function daftarTabel(jelajah: Jelajah, config: KonfigurasiKoneksi) {
  return jelajah.daftarTabel(config);
}

export async function infoTabel(
  jelajah: Jelajah,
  jalankan: (sql: string, batas: number) => Promise<{ kolom: string[]; rows: Record<string, NilaiSel>[] }>,
  config: KonfigurasiKoneksi,
  tabel: string,
) {
  const [kolom, semua] = await Promise.all([jelajah.kolomTabel(config, tabel), jelajah.daftarTabel(config)]);
  if (kolom.length === 0) throw new Error(`Tabel "${tabel}" tidak ditemukan atau tidak bisa dibaca oleh akun ini.`);
  const [contoh, relasi] = await Promise.all([
    jalankan(`SELECT * FROM ${kutip(jelajah.dialek, tabel)}`, 10),
    cariRelasi(jelajah, config, tabel, kolom, semua.map((item) => item.nama)),
  ]);
  const kolomJelajah: KolomJelajah[] = kolom.map((item) => ({ nama: item.nama, tipe: item.tipe, tipeAsli: item.tipeAsli, kunciUtama: item.kunciUtama }));
  return { kolom: kolomJelajah, contoh, relasi };
}

/** Nilai berbeda sebuah kolom (maks. 100), untuk pilihan pada saringan. */
export function sqlNilaiUnik(dialek: Dialek, tabel: string, kolom: string) {
  return `SELECT DISTINCT ${kutip(dialek, kolom)} AS nilai FROM ${kutip(dialek, tabel)} WHERE ${kutip(dialek, kolom)} IS NOT NULL`;
}

/** Periksa rancangan terhadap katalog database, lalu bangkitkan SQL-nya. */
export async function buatSqlRancangan(jelajah: Jelajah, config: KonfigurasiKoneksi, input: Rancangan): Promise<{ error: string } | { sql: string; rancangan: Rancangan }> {
  const dialek = jelajah.dialek;
  const tabel = String(input?.tabel ?? "");
  if (!tabel) return { error: "Pilih tabel terlebih dahulu." };
  const kolomTabel = await jelajah.kolomTabel(config, tabel);
  if (kolomTabel.length === 0) return { error: `Tabel "${tabel}" tidak ditemukan.` };
  const infoKolom = new Map(kolomTabel.map((item) => [item.nama, item]));
  const mode = input.mode === "rinci" ? "rinci" : "ringkas";

  const pilihan = Array.isArray(input.kolom) ? input.kolom.slice(0, MAX_KOLOM) : [];
  const hitung = mode === "ringkas" && Array.isArray(input.hitung) ? input.hitung.slice(0, MAX_HITUNG) : [];
  const saring = Array.isArray(input.saring) ? input.saring.slice(0, MAX_SARING) : [];
  if (mode === "rinci" && pilihan.length === 0) return { error: "Pilih minimal satu kolom yang ditampilkan." };

  const t = "t";
  const pakai = new Set<string>();
  const alias = (dasar: string) => {
    let nama = aliasAman(dasar);
    for (let i = 2; pakai.has(nama); i++) nama = `${aliasAman(dasar)}_${i}`;
    pakai.add(nama);
    return kutip(dialek, nama);
  };

  const pilih: string[] = [];
  const kelompok: string[] = [];
  const join: string[] = [];
  const bersihKolom: Rancangan["kolom"] = [];
  for (const [index, item] of pilihan.entries()) {
    if (!infoKolom.has(item.kolom)) return { error: `Kolom "${item.kolom}" tidak ada di tabel ${tabel}.` };
    let ekspresi = `${t}.${kutip(dialek, item.kolom)}`;
    let namaAlias = item.kolom;
    if (item.label) {
      const kolomRujukan = await jelajah.kolomTabel(config, item.label.tabel);
      const ada = (nama: string) => kolomRujukan.some((kolom) => kolom.nama === nama);
      if (!ada(item.label.kolomKunci) || !ada(item.label.kolomNama)) return { error: `Tabel rujukan ${item.label.tabel} tidak cocok.` };
      const j = `r${index + 1}`;
      join.push(
        `LEFT JOIN ${kutip(dialek, item.label.tabel)} ${j} ON ${j}.${kutip(dialek, item.label.kolomKunci)} = ${t}.${kutip(dialek, item.kolom)}`,
      );
      ekspresi = `${j}.${kutip(dialek, item.label.kolomNama)}`;
      namaAlias = item.label.tabel.split(".").pop() ?? item.label.tabel;
    }
    pilih.push(`${ekspresi} AS ${alias(namaAlias)}`);
    kelompok.push(ekspresi);
    bersihKolom.push(item.label ? { kolom: item.kolom, label: { ...item.label } } : { kolom: item.kolom });
  }

  const bersihHitung: Rancangan["hitung"] = [];
  if (mode === "ringkas") {
    const daftar = hitung.length ? hitung : [{ fungsi: "JUMLAH_BARIS" as const }];
    for (const item of daftar) {
      if (!(FUNGSI_HITUNG as readonly string[]).includes(item.fungsi)) return { error: "Jenis hitungan tidak dikenal." };
      if (item.fungsi === "JUMLAH_BARIS") {
        pilih.push(`COUNT(*) AS ${alias("jumlah")}`);
        bersihHitung.push({ fungsi: "JUMLAH_BARIS" });
        continue;
      }
      const info = item.kolom ? infoKolom.get(item.kolom) : undefined;
      if (!info) return { error: "Pilih kolom untuk setiap hitungan." };
      if (!fungsiTipe[item.fungsi]?.includes(info.tipe)) return { error: `Kolom "${info.nama}" bukan angka, jadi tidak bisa dijumlah/dirata-rata.` };
      const k = `${t}.${kutip(dialek, info.nama)}`;
      const [ekspresi, dasar] =
        item.fungsi === "SUM"
          ? [`SUM(${k})`, `total_${info.nama}`]
          : item.fungsi === "AVG"
            ? [`ROUND(AVG(${k}), 2)`, `rata_rata_${info.nama}`]
            : item.fungsi === "MAX"
              ? [`MAX(${k})`, `terbesar_${info.nama}`]
              : item.fungsi === "MIN"
                ? [`MIN(${k})`, `terkecil_${info.nama}`]
                : [`COUNT(DISTINCT ${k})`, `jumlah_${info.nama}_berbeda`];
      pilih.push(`${ekspresi} AS ${alias(dasar)}`);
      bersihHitung.push({ fungsi: item.fungsi, kolom: info.nama });
    }
  }

  const where: string[] = [];
  const bersihSaring: Rancangan["saring"] = [];
  for (const item of saring) {
    const info = infoKolom.get(item.kolom);
    if (!info) return { error: `Kolom saringan "${item.kolom}" tidak ada di tabel ${tabel}.` };
    if (!(OPERATOR_SARING as readonly string[]).includes(item.operator)) return { error: "Jenis saringan tidak dikenal." };
    const k = `${t}.${kutip(dialek, info.nama)}`;
    const nilai = String(item.nilai ?? "").trim().slice(0, 200);
    if (item.operator === "kosong") where.push(`${k} IS NULL`);
    else if (item.operator === "tidak_kosong") where.push(`${k} IS NOT NULL`);
    else {
      if (!nilai) return { error: `Isi nilai saringan untuk kolom "${info.nama}".` };
      if (item.operator === "berisi") where.push(`UPPER(${k}) LIKE UPPER(${teks(dialek, `%${nilai}%`)})`);
      else {
        const angka = Number(nilai.replace(",", "."));
        const pakaiAngka = info.tipe === "angka" && nilai !== "" && Number.isFinite(angka);
        if (info.tipe === "angka" && !pakaiAngka) return { error: `Nilai saringan untuk "${info.nama}" harus angka.` };
        where.push(`${k} ${item.operator === "!=" ? "<>" : item.operator} ${pakaiAngka ? String(angka) : teks(dialek, nilai)}`);
      }
    }
    bersihSaring.push({ kolom: info.nama, operator: item.operator, nilai });
  }

  const sql = [
    `SELECT ${pilih.join(", ")}`,
    `FROM ${kutip(dialek, tabel)} ${t}`,
    ...join,
    where.length ? `WHERE ${where.join(" AND ")}` : "",
    mode === "ringkas" && kelompok.length ? `GROUP BY ${kelompok.join(", ")}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return { sql, rancangan: { tabel, mode, kolom: bersihKolom, hitung: bersihHitung, saring: bersihSaring } };
}
