import type { IntervalSinkron, Prisma, SumberData } from "@/generated/prisma/client";
import type { DatasetColumn } from "@/lib/charts/types";
import { TIPE_DIDUKUNG } from "@/shared/sumber-data";
import { prisma } from "@/lib/prisma";
import { denganKolomLain } from "@/lib/charts/kolom-grafik";
import { decryptSecret } from "./crypto";
import { KOLOM_CEK_GRAFIK, MAX_BARIS, bangunDataset, cekGrafik } from "./dataset-builder";
import { getKonektor, pesanGalat } from "./konektor";
import type { KonfigurasiKoneksi } from "./konektor/types";

const BARIS_PRATINJAU = 20;

export const INTERVAL_MS: Record<IntervalSinkron, number> = {
  MENIT_5: 5 * 60_000,
  JAM_1: 60 * 60_000,
  HARIAN: 24 * 60 * 60_000,
  MINGGUAN: 7 * 24 * 60 * 60_000,
};

/** Sinkronisasi yang "macet" lebih lama dari ini (mis. server mati di tengah jalan) boleh dijalankan ulang. */
const BATAS_MACET_MS = 15 * 60_000;

export function konfigurasi(sumber: SumberData): KonfigurasiKoneksi {
  return {
    host: sumber.host,
    port: sumber.port,
    database: sumber.database,
    skema: sumber.skema,
    username: sumber.username,
    password: decryptSecret(sumber.passwordEnc),
    ssl: sumber.ssl,
  };
}

/** Validasi query sesuai jenis konektor sumbernya. */
export function validasiQuery(tipe: SumberData["tipe"], input: string): { query: string } | { error: string } {
  try {
    return getKonektor(tipe).validasi(input);
  } catch (error) {
    return { error: pesanGalat(error) };
  }
}

export interface HasilUji {
  ok: boolean;
  pesan: string;
  latensiMs?: number;
}

/** Uji konfigurasi apa adanya tanpa menyimpan apa pun (dipakai form sebelum disimpan). */
export async function ujiKonfigurasi(tipe: SumberData["tipe"], config: KonfigurasiKoneksi): Promise<HasilUji> {
  const mulai = performance.now();
  try {
    await getKonektor(tipe).uji(config);
    const latensiMs = Math.round(performance.now() - mulai);
    return { ok: true, pesan: `Koneksi berhasil (${latensiMs} ms).`, latensiMs };
  } catch (error) {
    return { ok: false, pesan: pesanGalat(error) };
  }
}

export async function ujiSumber(sumberId: string): Promise<HasilUji> {
  const sumber = await prisma.sumberData.findUniqueOrThrow({ where: { id: sumberId } });
  let hasil: HasilUji;
  try {
    hasil = await ujiKonfigurasi(sumber.tipe, konfigurasi(sumber));
  } catch (error) {
    hasil = { ok: false, pesan: pesanGalat(error) };
  }
  await prisma.sumberData.update({
    where: { id: sumberId },
    data: {
      status: !sumber.aktif ? "NONAKTIF" : hasil.ok ? "TERHUBUNG" : "GANGGUAN",
      pesanStatus: hasil.pesan,
      latensiMs: hasil.latensiMs ?? null,
    },
  });
  return hasil;
}

/** Jalankan query tanpa menyimpan apa pun, untuk pratinjau di form. */
export async function pratinjauQuery(sumberId: string, queryInput: string) {
  const sumber = await prisma.sumberData.findUniqueOrThrow({ where: { id: sumberId } });
  try {
    const konektor = getKonektor(sumber.tipe);
    const valid = konektor.validasi(queryInput);
    if ("error" in valid) return { error: valid.error };
    const hasil = await konektor.jalankan(konfigurasi(sumber), valid.query, BARIS_PRATINJAU);
    const { kolom } = bangunDataset(hasil, []);
    return { kolom, rows: hasil.rows, kolomAsli: hasil.kolom };
  } catch (error) {
    return { error: pesanGalat(error) };
  }
}

async function sinkronQuery(sumber: SumberData, queryId: string) {
  const query = await prisma.sumberQuery.findUniqueOrThrow({
    where: { id: queryId },
    include: { dataset: { select: { kolom: true, charts: { select: KOLOM_CEK_GRAFIK } } } },
  });
  try {
    const hasil = await getKonektor(sumber.tipe).jalankan(konfigurasi(sumber), query.query, MAX_BARIS);
    if (hasil.terpotong) throw new Error(`Hasil query lebih dari ${MAX_BARIS} baris. Agregasikan data di query (mis. GROUP BY).`);
    const { kolom, rows } = bangunDataset(hasil, query.dataset.kolom as unknown as DatasetColumn[]);
    cekGrafik(kolom, await denganKolomLain(query.dataset.charts));

    const sekarang = new Date();
    await prisma.$transaction([
      prisma.dataset.update({ where: { id: query.datasetId }, data: { kolom: kolom as unknown as Prisma.InputJsonArray } }),
      prisma.datasetRow.deleteMany({ where: { datasetId: query.datasetId } }),
      prisma.datasetRow.createMany({ data: rows.map((data) => ({ datasetId: query.datasetId, data })) }),
      prisma.sumberQuery.update({ where: { id: query.id }, data: { jumlahBaris: rows.length, pesanError: "", terakhirSinkron: sekarang } }),
    ]);
    return null;
  } catch (error) {
    const pesan = pesanGalat(error);
    await prisma.sumberQuery.update({ where: { id: query.id }, data: { pesanError: pesan } });
    return pesan;
  }
}

/** Sinkronkan satu dataset saja (saat dataset baru dibuat/diubah); status sumber tidak disentuh. */
export async function sinkronSatuQuery(queryId: string): Promise<string | null> {
  const query = await prisma.sumberQuery.findUniqueOrThrow({ where: { id: queryId }, include: { sumber: true } });
  return sinkronQuery(query.sumber, queryId);
}

export interface HasilSinkron {
  ok: boolean;
  pesan: string;
}

/**
 * Tarik ulang semua query sebuah sumber. Bila satu query gagal, dataset lain tetap diperbarui
 * dan dataset yang gagal tetap memakai data lamanya.
 */
export async function sinkronSumber(sumberId: string): Promise<HasilSinkron> {
  const sumber = await prisma.sumberData.findUniqueOrThrow({ where: { id: sumberId }, include: { queries: { select: { id: true } } } });
  const queryIds = sumber.queries.map((query) => query.id);

  await prisma.sumberData.update({ where: { id: sumberId }, data: { status: "SINKRONISASI" } });

  const mulai = performance.now();
  let galatKoneksi: string | null = null;
  try {
    await getKonektor(sumber.tipe).uji(konfigurasi(sumber));
  } catch (error) {
    galatKoneksi = pesanGalat(error);
  }
  const latensiMs = galatKoneksi ? null : Math.round(performance.now() - mulai);

  const galat: string[] = [];
  if (!galatKoneksi) {
    for (const id of queryIds) {
      const pesan = await sinkronQuery(sumber, id);
      if (pesan) galat.push(pesan);
    }
  }

  const ok = !galatKoneksi && galat.length === 0;
  const pesan = galatKoneksi
    ? galatKoneksi
    : queryIds.length === 0
      ? "Koneksi berhasil, tetapi belum ada dataset yang diatur untuk sumber ini."
      : galat.length === 0
        ? `${queryIds.length} dataset berhasil diperbarui.`
        : `${queryIds.length - galat.length} dari ${queryIds.length} dataset berhasil. Galat: ${galat[0]}`;

  await prisma.sumberData.update({
    where: { id: sumberId },
    data: {
      status: !sumber.aktif ? "NONAKTIF" : ok ? "TERHUBUNG" : "GANGGUAN",
      pesanStatus: pesan,
      latensiMs,
      terakhirSinkron: galatKoneksi ? sumber.terakhirSinkron : new Date(),
    },
  });
  if (!ok && sumber.notifikasiGangguan) console.warn(`[datains] Sinkronisasi "${sumber.nama}" bermasalah: ${pesan}`);
  return { ok, pesan };
}

let sedangBerjalan = false;

/** Dipanggil penjadwal: sinkronkan semua sumber aktif yang sudah jatuh tempo sesuai intervalnya. */
export async function sinkronTerjadwal() {
  if (sedangBerjalan) return { dijalankan: 0 };
  sedangBerjalan = true;
  try {
    const sekarang = Date.now();
    const kandidat = await prisma.sumberData.findMany({
      where: { aktif: true, sinkronOtomatis: true, tipe: { in: [...TIPE_DIDUKUNG] } },
      select: { id: true, interval: true, status: true, terakhirSinkron: true, updatedAt: true },
    });
    const jatuhTempo = kandidat.filter((sumber) => {
      if (sumber.status === "SINKRONISASI" && sekarang - sumber.updatedAt.getTime() < BATAS_MACET_MS) return false;
      // Sumber yang gagal terhubung dicoba lagi paling cepat sesuai interval sejak percobaan terakhir.
      const acuan = Math.max(sumber.terakhirSinkron?.getTime() ?? 0, sumber.status === "GANGGUAN" ? sumber.updatedAt.getTime() : 0);
      return sekarang - acuan >= INTERVAL_MS[sumber.interval];
    });
    for (const sumber of jatuhTempo) {
      try {
        await sinkronSumber(sumber.id);
      } catch (error) {
        console.error(`[datains] Sinkronisasi terjadwal gagal untuk ${sumber.id}:`, error);
      }
    }
    return { dijalankan: jatuhTempo.length };
  } finally {
    sedangBerjalan = false;
  }
}
