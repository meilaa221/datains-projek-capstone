import type { Rancangan } from "@/shared/rancangan";
import { prisma } from "@/lib/prisma";
import { bangunDataset } from "./dataset-builder";
import { getKonektor, pesanGalat } from "./konektor";
import { buatSqlRancangan, daftarTabel, infoTabel, sqlNilaiUnik } from "./rancangan";
import { konfigurasi } from "./sinkron";

const BARIS_PRATINJAU = 20;

async function siapkan(sumberId: string) {
  const sumber = await prisma.sumberData.findUniqueOrThrow({ where: { id: sumberId } });
  const konektor = getKonektor(sumber.tipe);
  if (!konektor.jelajah) throw new Error("Sumber ini tidak mendukung pemilihan tabel. Gunakan pengaturan dataset khusus tipe ini.");
  return { konektor, jelajah: konektor.jelajah, config: konfigurasi(sumber) };
}

/** Bungkus galat menjadi pesan yang dipahami admin. */
async function aman<T>(fn: () => Promise<T>): Promise<T | { error: string }> {
  try {
    return await fn();
  } catch (error) {
    return { error: pesanGalat(error) };
  }
}

export function jelajahDaftarTabel(sumberId: string) {
  return aman(async () => {
    const { jelajah, config } = await siapkan(sumberId);
    return { tabel: await daftarTabel(jelajah, config) };
  });
}

export function jelajahInfoTabel(sumberId: string, tabel: string) {
  return aman(async () => {
    const { konektor, jelajah, config } = await siapkan(sumberId);
    return infoTabel(jelajah, (sql, batas) => konektor.jalankan(config, sql, batas), config, tabel);
  });
}

export function jelajahNilaiUnik(sumberId: string, tabel: string, kolom: string) {
  return aman(async () => {
    const { konektor, jelajah, config } = await siapkan(sumberId);
    // Hanya kolom yang benar-benar ada di tabel yang boleh ditanyakan.
    const kolomTabel = await jelajah.kolomTabel(config, tabel);
    if (!kolomTabel.some((item) => item.nama === kolom)) return { nilai: [] as string[] };
    const hasil = await konektor.jalankan(config, sqlNilaiUnik(jelajah.dialek, tabel, kolom), 100);
    const nilai = hasil.rows.map((row) => String(Object.values(row)[0] ?? "")).filter(Boolean);
    return { nilai: [...new Set(nilai)].sort((a, b) => a.localeCompare(b, "id", { numeric: true })) };
  });
}

/** Bangkitkan SQL dari rancangan (sudah divalidasi terhadap katalog database). */
export function sqlDariRancangan(sumberId: string, rancangan: Rancangan) {
  return aman(async () => {
    const { jelajah, config } = await siapkan(sumberId);
    return buatSqlRancangan(jelajah, config, rancangan);
  });
}

export function pratinjauRancangan(sumberId: string, rancangan: Rancangan) {
  return aman(async () => {
    const { konektor, jelajah, config } = await siapkan(sumberId);
    const hasilSql = await buatSqlRancangan(jelajah, config, rancangan);
    if ("error" in hasilSql) return hasilSql;
    const hasil = await konektor.jalankan(config, hasilSql.sql, BARIS_PRATINJAU);
    const { kolom } = bangunDataset(hasil, []);
    return { kolom, rows: hasil.rows, kolomAsli: hasil.kolom, sql: hasilSql.sql };
  });
}
