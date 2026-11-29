import type { Koneksi } from "@/shared/sumber-data";
import type { Rancangan } from "@/shared/rancangan";
import { prisma } from "@/lib/prisma";

export async function listKoneksi(): Promise<Koneksi[]> {
  const rows = await prisma.sumberData.findMany({
    include: { queries: { include: { dataset: { select: { nama: true } } }, orderBy: { dataset: { nama: "asc" } } } },
    orderBy: { createdAt: "asc" },
  });
  return rows.map((row) => ({
    id: row.id,
    nama: row.nama,
    tipe: row.tipe,
    host: row.host,
    port: String(row.port),
    database: row.database,
    skema: row.skema,
    deskripsi: row.deskripsi,
    username: row.username,
    adaPassword: row.passwordEnc !== "",
    ssl: row.ssl,
    aktif: row.aktif,
    status: row.status,
    pesanStatus: row.pesanStatus,
    latensiMs: row.latensiMs,
    terakhirSinkron: row.terakhirSinkron?.toISOString() ?? null,
    interval: row.interval,
    sinkronOtomatis: row.sinkronOtomatis,
    notifikasiGangguan: row.notifikasiGangguan,
    datasets: row.queries.map((query) => ({
      id: query.id,
      datasetId: query.datasetId,
      datasetNama: query.dataset.nama,
      query: query.query,
      rancangan: (query.rancangan as unknown as Rancangan | null) ?? null,
      jumlahBaris: query.jumlahBaris,
      pesanError: query.pesanError,
      terakhirSinkron: query.terakhirSinkron?.toISOString() ?? null,
    })),
  }));
}
