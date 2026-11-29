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

export async function loadPage(path: string): Promise<LoadedPage | null> {
  const page = await prisma.page.findUnique({ where: { path }, include: { blocks: { orderBy: { urutan: "asc" } } } });
  if (!page) return null;

  const blocks = page.blocks.map(normalizeBlock).filter((block): block is BlockData => block !== null);

  const chartIds = blocks.flatMap((block) => (block.tipe === "grafik" ? [(block.props as BlockPropsMap["grafik"]).chartId] : []));
  const datasetIds = blocks.flatMap((block) => {
    const props = block.props as BlockPropsMap["tabel"];
    return block.tipe === "tabel" && props.sumber === "dataset" && props.datasetId ? [props.datasetId] : [];
  });

  const [charts, datasets] = await Promise.all([
    getRenderedCharts([...new Set(chartIds.filter(Boolean))]),
    datasetIds.length
      ? prisma.dataset.findMany({ where: { id: { in: datasetIds } }, include: { rows: { select: { data: true }, orderBy: { id: "asc" } } } })
      : Promise.resolve([]),
  ]);
  const rowsByDataset = new Map(datasets.map((dataset) => [dataset.id, dataset.rows.map((row) => row.data as DatasetRowData)]));

  const tables: Record<string, ResolvedTable> = {};
  for (const block of blocks) {
    if (block.tipe !== "tabel") continue;
    const props = block.props as BlockPropsMap["tabel"];
    tables[block.id] = resolveTable(props, props.sumber === "dataset" ? rowsByDataset.get(props.datasetId) ?? [] : null);
  }

  return { judul: page.judul, blocks, charts, tables };
}
