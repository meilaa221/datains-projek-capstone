import { getRenderedCharts, type RenderedChart } from "@/lib/charts/queries";
import type { DatasetRowData } from "@/lib/charts/types";
import { prisma } from "@/lib/prisma";
import { resolveTable, type ResolvedTable } from "./table";
import { BLOCK_DEFAULTS, LEBAR_BLOK, isBlockTipe, normalizeTampilan, type BlockData, type BlockPropsMap, type LebarBlok } from "./types";

/** Melengkapi props tersimpan dengan nilai bawaan, agar blok lama tetap aman bila ada field baru. */
export function normalizeBlock(block: { id: string; tipe: string; lebar: string; props: unknown }): BlockData | null {
  if (!isBlockTipe(block.tipe)) return null;
  const { tampilan, ...stored } = (block.props && typeof block.props === "object" ? block.props : {}) as Record<string, unknown>;
  return {
    id: block.id,
    tipe: block.tipe,
    lebar: (LEBAR_BLOK as readonly string[]).includes(block.lebar) ? (block.lebar as LebarBlok) : "penuh",
    props: { ...BLOCK_DEFAULTS[block.tipe](), ...stored } as BlockPropsMap[typeof block.tipe],
    tampilan: normalizeTampilan(tampilan),
  };
}

export interface LoadedPage {
  judul: string;
  blocks: BlockData[];
  charts: Record<string, RenderedChart>;
  tables: Record<string, ResolvedTable>;
}

export async function muatGrafikAman(ids: string[], path: string): Promise<Record<string, RenderedChart>> {
  if (!ids.length) return {};
  try {
    return await getRenderedCharts(ids);
  } catch (error) {
    console.error(`[datains] Gagal merender kumpulan grafik di halaman ${path}, mencoba satu per satu:`, error);
    const hasil: Record<string, RenderedChart> = {};
    for (const id of ids) {
      try {
        Object.assign(hasil, await getRenderedCharts([id]));
      } catch (galatGrafik) {
        console.error(`[datains] Grafik ${id} dilewati karena gagal dirender di halaman ${path}:`, galatGrafik);
      }
    }
    return hasil;
  }
}

async function muatDatasetAman(ids: string[], path: string): Promise<Map<string, DatasetRowData[]>> {
  if (!ids.length) return new Map();
  try {
    const datasets = await prisma.dataset.findMany({
      where: { id: { in: ids } },
      include: { rows: { select: { data: true }, orderBy: { id: "asc" } } },
    });
    return new Map(datasets.map((dataset) => [dataset.id, dataset.rows.map((row) => row.data as DatasetRowData)]));
  } catch (error) {
    console.error(`[datains] Gagal memuat kumpulan dataset tabel di halaman ${path}, mencoba satu per satu:`, error);
    const peta = new Map<string, DatasetRowData[]>();
    for (const id of ids) {
      try {
        const dataset = await prisma.dataset.findUnique({
          where: { id },
          include: { rows: { select: { data: true }, orderBy: { id: "asc" } } },
        });
        if (dataset) peta.set(dataset.id, dataset.rows.map((row) => row.data as DatasetRowData));
      } catch (galatDataset) {
        console.error(`[datains] Dataset ${id} dilewati karena gagal dimuat di halaman ${path}:`, galatDataset);
      }
    }
    return peta;
  }
}

export async function loadPage(path: string): Promise<LoadedPage | null> {
  const page = await prisma.page.findUnique({ where: { path }, include: { blocks: { orderBy: { urutan: "asc" } } } });
  if (!page) return null;

  const blocks: BlockData[] = [];
  for (const rawBlock of page.blocks) {
    try {
      const normalized = normalizeBlock(rawBlock);
      if (normalized) blocks.push(normalized);
    } catch (error) {
      console.error(`[datains] Blok ${rawBlock.id} dilewati karena gagal dinormalisasi di halaman ${path}:`, error);
    }
  }

  const chartIds = [...new Set(blocks.flatMap((block) => (block.tipe === "grafik" ? [(block.props as BlockPropsMap["grafik"]).chartId] : [])).filter(Boolean))];
  const datasetIds = [
    ...new Set(
      blocks.flatMap((block) => {
        const props = block.props as BlockPropsMap["tabel"];
        return block.tipe === "tabel" && props.sumber === "dataset" && props.datasetId ? [props.datasetId] : [];
      }),
    ),
  ];

  const [charts, rowsByDataset] = await Promise.all([
    muatGrafikAman(chartIds, path),
    muatDatasetAman(datasetIds, path),
  ]);

  const tables: Record<string, ResolvedTable> = {};
  for (const block of blocks) {
    if (block.tipe !== "tabel") continue;
    const props = block.props as BlockPropsMap["tabel"];
    try {
      tables[block.id] = resolveTable(props, props.sumber === "dataset" ? rowsByDataset.get(props.datasetId) ?? [] : null);
    } catch (error) {
      console.error(`[datains] Tabel pada blok ${block.id} gagal diresolusi di halaman ${path}:`, error);
      tables[block.id] = { kolom: Array.isArray(props.kolom) ? props.kolom : [], rows: [], totalRow: null };
    }
  }

  return { judul: page.judul, blocks, charts, tables };
}
