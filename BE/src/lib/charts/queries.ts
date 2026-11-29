import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { buildChartResult } from "./aggregate";
import { angkaGrafik, isiDaftarKartu } from "./kartu";
import type { ResolvedTable } from "@/lib/blocks/table";
import { jelaskanGrafik, langkahPembanding, type Penjelasan } from "./penjelasan";
import { bisaGabung, kunciTanpaPasangan, sumberKartu, tabelRincian, tumpukHitungan, type DataGabungan } from "./rincian";
import { normalizeTampilanGrafik, type TampilanGrafik } from "./tampilan";
import type { ChartConfig, ChartResult, ChartTemplate, DatasetColumn, DatasetRowData } from "./types";

export interface DatasetWithRows {
  id: string;
  key: string;
  nama: string;
  deskripsi: string;
  kolom: DatasetColumn[];
  rows: DatasetRowData[];
}

export interface RenderedChart {
  id: string;
  judul: string;
  deskripsi: string;
  template: ChartTemplate;
  dimensiLabel: string;
  result: ChartResult;
  tampilan: TampilanGrafik;
  /** Angka grafik pembanding (Kartu Angka format persen/rasio); null bila tidak ada. */
  pembanding: number | null;
  /** Cara angka dihitung, untuk ikon ⓘ. */
  penjelasan: Penjelasan;
  /** Isi Tabel Rincian (template RINCIAN); null untuk template lain. */
  tabel: ResolvedTable | null;
}

const chartWithDataset = { dataset: { include: { rows: { select: { data: true }, orderBy: { id: "asc" } } } } } satisfies Prisma.ChartInclude;
type ChartWithDataset = Prisma.ChartGetPayload<{ include: typeof chartWithDataset }>;

export function toChartConfig(chart: Omit<ChartConfig, "tampilan"> & { tampilan: unknown }): ChartConfig {
  return {
    judul: chart.judul,
    deskripsi: chart.deskripsi,
    template: chart.template,
    dimensi: chart.dimensi,
    ukuran: chart.ukuran,
    agregasi: chart.agregasi,
    urutan: chart.urutan,
    batas: chart.batas,
    filterKolom: chart.filterKolom,
    filterNilai: chart.filterNilai,
    rumus: chart.rumus,
    tampilan: normalizeTampilanGrafik(chart.tampilan),
  };
}

/** Dataset gabungan Tabel Rincian/Kartu Angka (mis. Panduan IKU), diambil sekali untuk semua grafik yang dirender. */
async function muatGabungan(charts: ChartWithDataset[]): Promise<Map<string, DataGabungan>> {
  const ids = [
    ...new Set(
      charts
        .filter((chart) => bisaGabung(chart.template))
        .flatMap((chart) => {
          const tampilan = normalizeTampilanGrafik(chart.tampilan);
          return [tampilan.gabung.datasetId, tampilan.tambahan.datasetId, chart.template === "RINCIAN" ? tampilan.hitung.datasetId : ""];
        })
        .filter(Boolean),
    ),
  ];
  if (!ids.length) return new Map();
  const datasets = await prisma.dataset.findMany({ where: { id: { in: ids } }, include: { rows: { select: { data: true }, orderBy: { id: "asc" } } } });
  return new Map(
    datasets.map((dataset) => [
      dataset.id,
      { nama: dataset.nama, kolom: dataset.kolom as unknown as DatasetColumn[], rows: dataset.rows.map((row) => row.data as DatasetRowData) },
    ]),
  );
}

function render(chart: ChartWithDataset, gabunganMap: Map<string, DataGabungan> = new Map()): RenderedChart {
  const kolom = chart.dataset.kolom as unknown as DatasetColumn[];
  const rows = chart.dataset.rows.map((row) => row.data as DatasetRowData);
  const config = toChartConfig(chart);
  const gabungan = bisaGabung(chart.template) ? (gabunganMap.get(config.tampilan.gabung.datasetId) ?? null) : null;
  // Kartu Angka menghitung dari baris yang sudah dilengkapi dataset gabungan; Tabel Rincian menggabung sendiri.
  const kartu = chart.template === "KPI" ? sumberKartu(rows, kolom, config.tampilan, gabungan, gabunganMap.get(config.tampilan.tambahan.datasetId) ?? null) : null;
  const kolomHitung = kartu?.kolom ?? kolom;
  const barisHitung = kartu?.rows ?? rows;
  return {
    id: chart.id,
    judul: chart.judul,
    deskripsi: chart.deskripsi,
    template: chart.template,
    dimensiLabel: kolomHitung.find((column) => column.key === chart.dimensi)?.label ?? "Kategori",
    result: buildChartResult(barisHitung, kolomHitung, config),
    tampilan: chart.template === "KPI" ? isiDaftarKartu(config.tampilan, barisHitung, config) : config.tampilan,
    pembanding: null,
    penjelasan: jelaskanGrafik(config, kolomHitung, chart.dataset.nama, barisHitung, gabungan?.nama ?? null, kunciTanpaPasangan(rows, config.tampilan, gabungan)),
    tabel:
      chart.template === "RINCIAN"
        ? tabelRincian(
            rows,
            kolom,
            config,
            config.tampilan,
            gabungan,
            tumpukHitungan(gabunganMap.get(config.tampilan.hitung.datasetId) ?? null, gabunganMap.get(config.tampilan.tambahan.datasetId) ?? null),
          )
        : null,
  };
}

/** Mengisi `pembanding` tiap Kartu Angka dari grafik lain; grafik yang belum termuat diambil dulu. */
async function lengkapiPembanding<T extends RenderedChart>(charts: T[]): Promise<T[]> {
  const byId = new Map<string, RenderedChart>(charts.map((chart) => [chart.id, chart]));
  const kurang = [...new Set(charts.map((chart) => chart.tampilan.pembandingId).filter((id) => id && !byId.has(id)))];
  if (kurang.length) {
    for (const chart of await prisma.chart.findMany({ where: { id: { in: kurang } }, include: chartWithDataset })) byId.set(chart.id, render(chart));
  }
  for (const chart of charts) {
    // Format angka juga boleh punya pembanding, untuk {selisih}/{persen} di badge & keterangan.
    const pembanding = byId.get(chart.tampilan.pembandingId);
    chart.pembanding = pembanding ? angkaGrafik(pembanding.result) : null;
    if (chart.template !== "KPI") continue;
    const langkah = langkahPembanding(chart.tampilan.format, pembanding ? { judul: pembanding.judul, nilai: chart.pembanding } : null, angkaGrafik(chart.result), chart.result);
    if (langkah) chart.penjelasan = { ...chart.penjelasan, langkah: [...chart.penjelasan.langkah, langkah] };
  }
  return charts;
}

export async function listDatasets(): Promise<DatasetWithRows[]> {
  const datasets = await prisma.dataset.findMany({ include: { rows: { select: { data: true }, orderBy: { id: "asc" } } }, orderBy: { nama: "asc" } });
  return datasets.map((dataset) => ({
    id: dataset.id,
    key: dataset.key,
    nama: dataset.nama,
    deskripsi: dataset.deskripsi,
    kolom: dataset.kolom as unknown as DatasetColumn[],
    rows: dataset.rows.map((row) => row.data as DatasetRowData),
  }));
}

export async function listRenderedCharts() {
  const charts = await prisma.chart.findMany({ include: chartWithDataset, orderBy: { updatedAt: "desc" } });
  const gabungan = await muatGabungan(charts);
  return lengkapiPembanding(
    charts.map((chart) => ({ ...render(chart, gabungan), datasetNama: chart.dataset.nama, updatedAt: chart.updatedAt, folderId: chart.folderId })),
  );
}

/** Folder grafik berurutan, untuk panel folder & pilihan folder. */
export async function listFolderGrafik() {
  return prisma.folderGrafik.findMany({ select: { id: true, nama: true }, orderBy: [{ urutan: "asc" }, { createdAt: "asc" }] });
}

/** Kartu Angka beserta angkanya, untuk pilihan grafik pembanding di Pembuat Grafik. */
export async function listKartuAngka() {
  const charts = await prisma.chart.findMany({ where: { template: "KPI" }, include: chartWithDataset, orderBy: { judul: "asc" } });
  return charts.map((chart) => {
    const rendered = render(chart);
    return { id: chart.id, judul: chart.judul, nilai: angkaGrafik(rendered.result) };
  });
}

export async function getChartForEdit(id: string) {
  return prisma.chart.findUnique({ where: { id } });
}

/** Grafik yang dipakai blok halaman, dikembalikan sebagai peta id → hasil render. */
export async function getRenderedCharts(ids: string[]): Promise<Record<string, RenderedChart>> {
  if (!ids.length) return {};
  const charts = await prisma.chart.findMany({ where: { id: { in: ids } }, include: chartWithDataset });
  const gabungan = await muatGabungan(charts);
  const rendered = await lengkapiPembanding(charts.map((chart) => render(chart, gabungan)));
  return Object.fromEntries(rendered.map((chart) => [chart.id, chart]));
}
