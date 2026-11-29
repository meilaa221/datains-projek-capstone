import { loadPage, normalizeBlock } from "@/lib/blocks/load";
import type { BlockData } from "@/lib/blocks/types";
import { requireLogin, requireSesi } from "@/lib/auth";
import { getChartForEdit, listDatasets, listFolderGrafik, listKartuAngka, listRenderedCharts, toChartConfig } from "@/lib/charts/queries";
import type { DatasetColumn, DatasetRowData } from "@/lib/charts/types";
import { cariLog, toLogAktivitas } from "@/lib/log";
import { getMenuTree } from "@/lib/menu";
import { pengaturanSudahDiisi } from "@/lib/pengaturan";
import { listPengguna } from "@/lib/pengguna";
import { prisma } from "@/lib/prisma";
import { listKoneksi } from "@/lib/sumber-data/queries";
import type { FilterLog } from "@/shared/log-aktifitas";
import { tipeLabel } from "@/shared/sumber-data";

// Data yang dibutuhkan tiap halaman panel admin, dalam bentuk siap dikirim sebagai JSON.
// Hak akses per halaman sama seperti sebelumnya: Pimpinan hanya melihat beranda, data, dan bantuan;
// menu penyusun dashboard untuk Superadmin & Editor; sumber data, pengguna, pengaturan, dan log khusus Superadmin.

const pengelola = () => requireSesi(["SUPERADMIN", "EDITOR"]);
const superadmin = () => requireSesi(["SUPERADMIN"]);

/** Kartu Angka di halaman utama dashboard publik ("/"), untuk ringkasan di Beranda Pimpinan. */
async function angkaUtamaDashboard() {
  const halaman = await loadPage("/");
  if (!halaman) return [];
  const urutan = halaman.blocks.flatMap((block) => (block.tipe === "grafik" ? [(block.props as { chartId?: string }).chartId ?? ""] : []));
  return urutan
    .map((id) => halaman.charts[id])
    .filter((chart) => chart?.template === "KPI")
    .slice(0, 8);
}

/**
 * Data Beranda disesuaikan peran: Superadmin mendapat semua (termasuk alamat server & aktivitas),
 * Editor tanpa data teknis server & akun, Pimpinan mendapat ringkasan angka & daftar halaman dashboard.
 */
export async function dataBeranda() {
  const sesi = await requireLogin();
  const superadmin = sesi.peran === "SUPERADMIN";
  const pimpinan = sesi.peran === "PIMPINAN";
  const [angkaUtama, menuDashboard] = pimpinan ? await Promise.all([angkaUtamaDashboard(), getMenuTree()]) : [[], []];
  const [jumlahGrafik, jumlahHalaman, jumlahMenu, jumlahSubmenu, sumber, penggunaPerPeran, jumlahQuery, identitasDiisi, jumlahDataset, aktivitas] = await Promise.all([
    prisma.chart.count(),
    prisma.page.count(),
    prisma.menuItem.count({ where: { parentId: null } }),
    prisma.menuItem.count({ where: { NOT: { parentId: null } } }),
    prisma.sumberData.findMany({ orderBy: [{ aktif: "desc" }, { nama: "asc" }], include: { _count: { select: { queries: true } } } }),
    prisma.pengguna.groupBy({ by: ["peran"], where: { aktif: true }, _count: true }),
    prisma.sumberQuery.count(),
    pengaturanSudahDiisi(),
    prisma.dataset.count(),
    // Aktivitas terbaru hanya untuk Superadmin (sama dengan hak akses menu Log Aktivitas).
    sesi.peran === "SUPERADMIN" ? prisma.logAktivitas.findMany({ orderBy: { waktu: "desc" }, take: 6 }) : Promise.resolve([]),
  ]);
  return {
    jumlahGrafik,
    jumlahHalaman,
    jumlahMenu,
    jumlahSubmenu,
    // Password terenkripsi tidak pernah dikirim; alamat server & pesan galat teknis hanya untuk Superadmin.
    sumber: sumber.map((item) => ({
      id: item.id,
      nama: item.nama,
      tipe: item.tipe,
      host: superadmin ? item.host : "",
      port: superadmin ? item.port : 0,
      aktif: item.aktif,
      status: item.status,
      pesanStatus: superadmin ? item.pesanStatus : "",
      latensiMs: item.latensiMs,
      terakhirSinkron: item.terakhirSinkron?.toISOString() ?? null,
      _count: item._count,
    })),
    penggunaPerPeran: superadmin ? penggunaPerPeran.map((item) => ({ peran: item.peran, _count: item._count })) : [],
    jumlahQuery,
    identitasDiisi,
    jumlahDataset,
    aktivitasTerbaru: aktivitas.map(toLogAktivitas),
    angkaUtama,
    menuDashboard,
  };
}

export async function daftarDataset() {
  await requireLogin();
  const datasets = await prisma.dataset.findMany({
    orderBy: { nama: "asc" },
    include: {
      _count: { select: { rows: true, charts: true } },
      sumberQuery: { select: { terakhirSinkron: true, pesanError: true, sumber: { select: { nama: true, tipe: true } } } },
    },
  });
  return datasets.map((dataset) => ({
    id: dataset.id,
    key: dataset.key,
    nama: dataset.nama,
    deskripsi: dataset.deskripsi,
    jumlahKolom: (dataset.kolom as unknown as DatasetColumn[]).length,
    jumlahBaris: dataset._count.rows,
    jumlahGrafik: dataset._count.charts,
    updatedAt: dataset.updatedAt.toISOString(),
    asal: dataset.sumberQuery
      ? {
          jenis: "sinkron" as const,
          sumber: `${dataset.sumberQuery.sumber.nama} (${tipeLabel[dataset.sumberQuery.sumber.tipe]})`,
          waktu: dataset.sumberQuery.terakhirSinkron?.toISOString() ?? null,
          galat: dataset.sumberQuery.pesanError,
        }
      : dataset.asalFile
        ? { jenis: "file" as const, sumber: dataset.asalFile, waktu: dataset.diunggahPada?.toISOString() ?? null, galat: "" }
        : { jenis: "manual" as const, sumber: "", waktu: null, galat: "" },
  }));
}

export async function datasetUntukEdit(id: string) {
  const sesi = await requireLogin();
  const [dataset, tabelBlocks] = await Promise.all([
    prisma.dataset.findUnique({
      where: { id },
      include: {
        rows: { select: { data: true }, orderBy: { id: "asc" } },
        charts: { select: { id: true, judul: true } },
        sumberQuery: { select: { terakhirSinkron: true, pesanError: true, sumber: { select: { nama: true } } } },
      },
    }),
    prisma.block.findMany({
      where: { tipe: "tabel", props: { path: ["datasetId"], equals: id } },
      select: { page: { select: { id: true, judul: true, path: true } } },
    }),
  ]);
  if (!dataset) return null;

  const kolom = dataset.kolom as unknown as DatasetColumn[];
  const halaman = [...new Map(tabelBlocks.map((block) => [block.page.id, block.page])).values()];
  return {
    dataset: {
      id: dataset.id,
      key: dataset.key,
      nama: dataset.nama,
      deskripsi: dataset.deskripsi,
      kolom,
      rows: dataset.rows.map((row) => {
        const data = row.data as DatasetRowData;
        return Object.fromEntries(kolom.map((column) => [column.key, data[column.key] === undefined ? "" : String(data[column.key])]));
      }),
    },
    dipakai: { grafik: dataset.charts, halaman },
    mode: sesi.peran === "PIMPINAN" ? ("lihat" as const) : dataset.sumberQuery ? ("sinkron" as const) : ("penuh" as const),
    sinkron: dataset.sumberQuery
      ? {
          sumber: dataset.sumberQuery.sumber.nama,
          terakhirSinkron: dataset.sumberQuery.terakhirSinkron?.toISOString() ?? null,
          pesanError: dataset.sumberQuery.pesanError,
        }
      : undefined,
  };
}

/** Isi dataset untuk diunduh sebagai CSV; null bila tidak ada. */
export async function datasetUntukEkspor(id: string) {
  await requireLogin();
  const dataset = await prisma.dataset.findUnique({ where: { id }, include: { rows: { select: { data: true }, orderBy: { id: "asc" } } } });
  if (!dataset) return null;
  return { nama: dataset.nama, kolom: dataset.kolom as unknown as DatasetColumn[], rows: dataset.rows.map((row) => row.data as DatasetRowData) };
}

export async function daftarGrafik() {
  await pengelola();
  const [charts, folders, grafikBlocks] = await Promise.all([
    listRenderedCharts(),
    listFolderGrafik(),
    prisma.block.findMany({ where: { tipe: "grafik" }, select: { props: true, page: { select: { judul: true, path: true } } } }),
  ]);
  // Halaman yang memakai tiap grafik, dari blok bertipe "grafik".
  const pagesByChart: Record<string, { judul: string; path: string }[]> = {};
  for (const block of grafikBlocks) {
    const chartId = (block.props as { chartId?: string }).chartId;
    if (!chartId) continue;
    (pagesByChart[chartId] ??= []).push(block.page);
  }
  return { charts, folders, pagesByChart };
}

/** Bahan Pembuat Grafik; `chartId` null untuk grafik baru. null bila grafik yang diminta tidak ada. */
export async function pembuatGrafik(chartId: string | null) {
  await pengelola();
  const [chart, datasets, kartuAngka, folders] = await Promise.all([
    chartId ? getChartForEdit(chartId) : Promise.resolve(null),
    listDatasets(),
    listKartuAngka(),
    listFolderGrafik(),
  ]);
  if (chartId && !chart) return null;
  return {
    datasets,
    kartuAngka,
    folders,
    chart: chart ? { id: chart.id, judul: chart.judul, datasetId: chart.datasetId, folderId: chart.folderId, config: toChartConfig(chart) } : null,
  };
}

export async function daftarHalaman() {
  await pengelola();
  const [pages, menu] = await Promise.all([
    prisma.page.findMany({ orderBy: { path: "asc" }, include: { _count: { select: { blocks: true } } } }),
    prisma.menuItem.findMany({ where: { path: { not: null } }, select: { label: true, path: true, parent: { select: { label: true } } } }),
  ]);
  // Letak halaman di sidebar situs publik, mis. "Tata Kelola › Publikasi"; null bila belum ada di menu.
  const letak = new Map<string, string>();
  for (const item of menu) if (item.path && !letak.has(item.path)) letak.set(item.path, item.parent ? `${item.parent.label} › ${item.label}` : item.label);
  return pages.map((page) => ({
    id: page.id,
    judul: page.judul,
    path: page.path,
    jumlahBlok: page._count.blocks,
    updatedAt: page.updatedAt.toISOString(),
    letakMenu: letak.get(page.path) ?? null,
  }));
}

export async function editorHalaman(id: string) {
  await pengelola();
  const [page, semuaGrafik, datasets, folders] = await Promise.all([
    prisma.page.findUnique({ where: { id }, include: { blocks: { orderBy: { urutan: "asc" } } } }),
    // Semua grafik sudah dihitung, agar blok langsung menampilkan angkanya begitu grafik dipilih di editor.
    listRenderedCharts(),
    prisma.dataset.findMany({ select: { id: true, nama: true, kolom: true }, orderBy: { nama: "asc" } }),
    listFolderGrafik(),
  ]);
  if (!page) return null;
  // Tabel dataset yang sudah jadi, untuk merender blok di kanvas editor.
  const rendered = await loadPage(page.path);
  return {
    page: { id: page.id, judul: page.judul, path: page.path },
    blocks: page.blocks.map(normalizeBlock).filter((block): block is BlockData => block !== null),
    data: { charts: Object.fromEntries(semuaGrafik.map((chart) => [chart.id, chart])), tables: rendered?.tables ?? {} },
    context: {
      charts: semuaGrafik
        .map((chart) => ({ id: chart.id, judul: chart.judul, template: chart.template, folderId: chart.folderId }))
        .sort((a, b) => a.judul.localeCompare(b.judul, "id")),
      folders,
      datasets: datasets.map((dataset) => ({ id: dataset.id, nama: dataset.nama, kolom: dataset.kolom as unknown as DatasetColumn[] })),
    },
  };
}

export async function menuDanHalaman() {
  await pengelola();
  const [menu, pages] = await Promise.all([getMenuTree(), prisma.page.findMany({ select: { judul: true, path: true }, orderBy: { path: "asc" } })]);
  return { menu, pages };
}

export async function halamanSumberData() {
  await superadmin();
  const [koneksi, datasetManual] = await Promise.all([
    listKoneksi(),
    // Dataset hasil sinkron otomatis tidak bisa ditimpa lewat unggah file.
    prisma.dataset.findMany({ where: { sumberQuery: null }, select: { id: true, nama: true }, orderBy: { nama: "asc" } }),
  ]);
  return { koneksi, datasetManual };
}

export async function halamanPengguna() {
  const sesi = await superadmin();
  return { pengguna: await listPengguna(), sesiId: sesi.id };
}


export async function halamanLog(filter: FilterLog) {
  await superadmin();
  return cariLog(filter);
}
