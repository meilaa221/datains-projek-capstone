import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import { CHARTS, DATASETS } from "./seed-data/datasets";
import { MENU, PAGES } from "./seed-data/pages";
import { pasangReferensiIku } from "../src/lib/referensi-iku";

config({ path: ".env.local", quiet: true });

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

// Seed hanya membuat yang belum ada, supaya isi yang sudah diubah lewat panel admin tidak tertimpa.
// Jalankan `npm run db:seed:reset` untuk mengembalikan SEMUA isi bawaan (perubahan admin hilang).
const RESET = process.argv.includes("--reset");

async function seedDatasets() {
  let dibuat = 0;
  for (const dataset of DATASETS) {
    const kolom = dataset.kolom as unknown as Prisma.InputJsonArray;
    const existing = await prisma.dataset.findUnique({ where: { key: dataset.key } });
    if (existing && !RESET) continue;

    const saved = existing
      ? await prisma.dataset.update({ where: { id: existing.id }, data: { nama: dataset.nama, deskripsi: dataset.deskripsi, kolom } })
      : await prisma.dataset.create({ data: { key: dataset.key, nama: dataset.nama, deskripsi: dataset.deskripsi, kolom } });
    await prisma.datasetRow.deleteMany({ where: { datasetId: saved.id } });
    await prisma.datasetRow.createMany({ data: dataset.rows.map((data) => ({ datasetId: saved.id, data })) });
    dibuat++;
  }
  return dibuat;
}

async function seedCharts(datasetIds: Map<string, string>) {
  let dibuat = 0;
  for (const chart of CHARTS) {
    const datasetId = datasetIds.get(chart.dataset);
    if (!datasetId) throw new Error(`Dataset "${chart.dataset}" untuk grafik "${chart.kunci}" tidak ditemukan.`);
    const data = {
      judul: chart.judul,
      deskripsi: chart.deskripsi,
      template: chart.template,
      datasetId,
      dimensi: chart.dimensi,
      ukuran: chart.ukuran,
      agregasi: "SUM" as const,
      urutan: chart.urutan ?? "NONE",
      batas: null,
      filterKolom: chart.filterKolom ?? null,
      filterNilai: chart.filterNilai ?? null,
    };
    const existing = await prisma.chart.findUnique({ where: { kunci: chart.kunci } });
    if (existing && !RESET) continue;
    if (existing) await prisma.chart.update({ where: { id: existing.id }, data });
    else await prisma.chart.create({ data: { kunci: chart.kunci, ...data } });
    dibuat++;
  }
  return dibuat;
}

async function seedPages(datasetIds: Map<string, string>) {
  const chartIds = new Map(
    (await prisma.chart.findMany({ where: { kunci: { not: null } }, select: { id: true, kunci: true } })).map((chart) => [chart.kunci!, chart.id]),
  );

  let dibuat = 0;
  for (const page of PAGES) {
    const existing = await prisma.page.findUnique({ where: { path: page.path } });
    if (existing && !RESET) continue;

    const blocks = page.blocks.map((block, urutan) => {
      const props = { ...block.props };
      if (block.chartKunci) props.chartId = chartIds.get(block.chartKunci) ?? "";
      if (block.datasetKunci) props.datasetId = datasetIds.get(block.datasetKunci) ?? "";
      return { tipe: block.tipe, lebar: block.lebar, urutan, props: props as Prisma.InputJsonObject };
    });

    if (existing) {
      await prisma.$transaction([
        prisma.block.deleteMany({ where: { pageId: existing.id } }),
        prisma.page.update({ where: { id: existing.id }, data: { judul: page.judul, blocks: { create: blocks } } }),
      ]);
    } else {
      await prisma.page.create({ data: { path: page.path, judul: page.judul, blocks: { create: blocks } } });
    }
    dibuat++;
  }
  return dibuat;
}

async function seedMenu() {
  if (RESET) await prisma.menuItem.deleteMany();
  else if ((await prisma.menuItem.count()) > 0) return false;

  for (const [urutan, item] of MENU.entries()) {
    await prisma.menuItem.create({
      data: {
        label: item.label,
        ikon: item.ikon,
        path: item.path,
        urutan,
        children: { create: (item.children ?? []).map((child, index) => ({ label: child.label, path: child.path, urutan: index })) },
      },
    });
  }
  return true;
}

async function main() {
  const dataset = await seedDatasets();
  const datasetIds = new Map((await prisma.dataset.findMany({ select: { id: true, key: true } })).map((item) => [item.key, item.id]));
  const grafik = await seedCharts(datasetIds);
  const halaman = await seedPages(datasetIds);
  const menu = await seedMenu();
  console.log(`Referensi IKU: ${await pasangReferensiIku(prisma)}.`);

  const ringkasan = `${dataset} dataset, ${grafik} grafik, ${halaman} halaman${menu ? ", menu sidebar" : ""}`;
  console.log(RESET ? `Seed reset selesai: ${ringkasan} dikembalikan ke isi bawaan.` : `Seed selesai: ${ringkasan} baru dibuat (yang sudah ada tidak diubah).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
