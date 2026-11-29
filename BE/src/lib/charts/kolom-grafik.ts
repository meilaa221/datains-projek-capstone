import { prisma } from "@/lib/prisma";
import { normalizeTampilanGrafik } from "./tampilan";
import type { ChartTemplate, DatasetColumn } from "./types";

/**
 * Kolom dari dataset lain yang ikut dipakai Kartu Angka (dataset gabungan & tumpukan, mis. aee_ideal dari
 * Referensi IKU). Dipakai saat memeriksa apakah data baru suatu dataset masih cocok dengan grafiknya,
 * supaya kolom yang memang berasal dari dataset lain tidak dianggap hilang.
 */
export async function denganKolomLain<T extends { template: ChartTemplate; tampilan: unknown }>(charts: T[]): Promise<(T & { kolomLain: DatasetColumn[] })[]> {
  const idsPerGrafik = charts.map((chart) => {
    if (chart.template !== "KPI") return [];
    const tampilan = normalizeTampilanGrafik(chart.tampilan);
    return [tampilan.gabung.datasetId, tampilan.tambahan.datasetId].filter(Boolean);
  });
  const ids = [...new Set(idsPerGrafik.flat())];
  const kolomPerDataset = new Map(
    ids.length
      ? (await prisma.dataset.findMany({ where: { id: { in: ids } }, select: { id: true, kolom: true } })).map((dataset) => [
          dataset.id,
          dataset.kolom as unknown as DatasetColumn[],
        ])
      : [],
  );
  return charts.map((chart, index) => ({ ...chart, kolomLain: idsPerGrafik[index].flatMap((id) => kolomPerDataset.get(id) ?? []) }));
}

/** Kolom dataset ditambah kolom dataset lain yang namanya belum ada. */
export function gabungKolom(kolom: DatasetColumn[], kolomLain: DatasetColumn[]): DatasetColumn[] {
  const ada = new Set(kolom.map((column) => column.key));
  return [...kolom, ...kolomLain.filter((column) => !ada.has(column.key))];
}
