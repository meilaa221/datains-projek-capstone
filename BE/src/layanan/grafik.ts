import type { Prisma } from "@/generated/prisma/client";
import { catat } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { bisaGabung, kolomRincian } from "@/lib/charts/rincian";
import { butuhKategori, normalizeTampilanGrafik } from "@/lib/charts/tampilan";
import { AGREGASI, CHART_TEMPLATES, URUTAN, validateChartConfig, type ChartConfig, type DatasetColumn } from "@/lib/charts/types";

export type SaveChartResult = { error: string } | { id: string };

function sanitize(config: ChartConfig): ChartConfig {
  return {
    judul: String(config.judul ?? "").trim().slice(0, 120),
    deskripsi: String(config.deskripsi ?? "").trim().slice(0, 300),
    template: CHART_TEMPLATES.includes(config.template) ? config.template : "BAR",
    // Kartu Angka hanya memakai kategori untuk format rata-rata/tertinggi/terendah antar kategori.
    dimensi:
      config.template === "RINCIAN" || (config.template === "KPI" && !butuhKategori(normalizeTampilanGrafik(config.tampilan).format)) ? null : config.dimensi || null,
    // Tabel Rincian tidak menghitung apa pun: barisnya ditampilkan apa adanya.
    ukuran: Array.isArray(config.ukuran) && config.agregasi !== "RUMUS" && config.template !== "RINCIAN" ? config.ukuran.map(String) : [],
    agregasi: AGREGASI.includes(config.agregasi) ? config.agregasi : "SUM",
    urutan: URUTAN.includes(config.urutan) ? config.urutan : "NONE",
    batas: config.batas ? Number(config.batas) : null,
    filterKolom: config.filterKolom && config.filterNilai ? config.filterKolom : null,
    filterNilai: config.filterKolom && config.filterNilai ? String(config.filterNilai) : null,
    rumus: config.agregasi === "RUMUS" ? String(config.rumus ?? "").trim().slice(0, 1000) : "",
    tampilan: (() => {
      const tampilan = normalizeTampilanGrafik(config.tampilan);
      // Hanya Tabel Rincian & Kartu Angka yang memakai dataset gabungan.
      const dipakai = bisaGabung(config.template) ? tampilan : { ...tampilan, gabung: { datasetId: "", kunci: "", kunciGabung: "", saringKolom: "", saringNilai: "" } };
      return {
        ...dipakai,
        hitung: config.template === "RINCIAN" ? dipakai.hitung : { datasetId: "" },
        tambahan: config.template === "KPI" || config.template === "RINCIAN" ? dipakai.tambahan : { datasetId: "" },
      };
    })(),
  };
}

/** Folder tujuan yang valid, atau null (tanpa folder). */
async function folderValid(folderId: string | null | undefined) {
  if (!folderId) return null;
  return (await prisma.folderGrafik.findUnique({ where: { id: folderId }, select: { id: true } }))?.id ?? null;
}

export async function saveChart(chartId: string | null, datasetId: string, input: ChartConfig, folderId?: string | null): Promise<SaveChartResult> {
  const sesi = await requireAdmin();
  const config = sanitize(input);

  const dataset = await prisma.dataset.findUnique({ where: { id: datasetId } });
  if (!dataset) return { error: "Dataset tidak ditemukan." };
  // Tabel Rincian & Kartu Angka boleh memakai kolom dari dataset gabungan (mis. Panduan IKU), jadi ikut diperiksa.
  let kolom = dataset.kolom as unknown as DatasetColumn[];
  if (config.template === "KPI" && config.tampilan.tambahan.datasetId) {
    const tambahan = await prisma.dataset.findUnique({ where: { id: config.tampilan.tambahan.datasetId }, select: { kolom: true } });
    if (!tambahan) return { error: "Dataset yang ditumpuk tidak ditemukan." };
    kolom = kolomRincian(kolom, { nama: "", kolom: tambahan.kolom as unknown as DatasetColumn[], rows: [] });
  }
  if (bisaGabung(config.template) && config.tampilan.gabung.datasetId) {
    const gabungan = await prisma.dataset.findUnique({ where: { id: config.tampilan.gabung.datasetId }, select: { kolom: true } });
    if (!gabungan) return { error: "Dataset yang digabungkan tidak ditemukan." };
    kolom = kolomRincian(kolom, { nama: "", kolom: gabungan.kolom as unknown as DatasetColumn[], rows: [] });
  }
  const error = validateChartConfig(config, kolom);
  if (error) return { error };

  if (config.tampilan.pembandingId === chartId) return { error: "Grafik pembanding tidak boleh grafik ini sendiri." };
  const data = { ...config, tampilan: { ...config.tampilan } as unknown as Prisma.InputJsonObject, datasetId, ...(folderId === undefined ? {} : { folderId: await folderValid(folderId) }) };
  const chart = chartId
    ? await prisma.chart.update({ where: { id: chartId }, data })
    : await prisma.chart.create({ data });

  await catat(chartId ? "Mengubah grafik" : "Membuat grafik", { objek: chart.judul, jenis: "data", sesi });
  return { id: chart.id };
}

export async function deleteChart(chartId: string) {
  const sesi = await requireAdmin();
  // Blok grafik yang memakai grafik ini akan menampilkan pesan "grafik sudah dihapus".
  const chart = await prisma.chart.delete({ where: { id: chartId } });
  await catat("Menghapus grafik", { objek: chart.judul, jenis: "data", sesi });
}

// ---------------- Folder grafik ----------------

export type HasilFolder = { error: string } | { ok: true; pesan: string };

const namaFolder = (nama: string) => String(nama ?? "").trim().slice(0, 80);

export async function buatFolder(namaInput: string): Promise<HasilFolder> {
  const sesi = await requireAdmin();
  const nama = namaFolder(namaInput);
  if (!nama) return { error: "Nama folder wajib diisi." };
  if (await prisma.folderGrafik.findFirst({ where: { nama: { equals: nama, mode: "insensitive" } } })) return { error: `Folder "${nama}" sudah ada.` };
  const urutan = await prisma.folderGrafik.count();
  await prisma.folderGrafik.create({ data: { nama, urutan } });
  await catat("Membuat folder grafik", { objek: nama, jenis: "data", sesi });
  return { ok: true, pesan: `Folder "${nama}" dibuat.` };
}

export async function ubahNamaFolder(folderId: string, namaInput: string): Promise<HasilFolder> {
  const sesi = await requireAdmin();
  const nama = namaFolder(namaInput);
  if (!nama) return { error: "Nama folder wajib diisi." };
  if (await prisma.folderGrafik.findFirst({ where: { nama: { equals: nama, mode: "insensitive" }, NOT: { id: folderId } } })) return { error: `Folder "${nama}" sudah ada.` };
  const lama = await prisma.folderGrafik.update({ where: { id: folderId }, data: { nama } }).catch(() => null);
  if (!lama) return { error: "Folder tidak ditemukan." };
  await catat("Mengganti nama folder grafik", { objek: nama, jenis: "data", sesi });
  return { ok: true, pesan: "Nama folder diganti." };
}

/** Folder dihapus; grafik di dalamnya tidak ikut terhapus, melainkan kembali ke "Tanpa folder". */
export async function hapusFolder(folderId: string): Promise<HasilFolder> {
  const sesi = await requireAdmin();
  const folder = await prisma.folderGrafik.delete({ where: { id: folderId }, include: { _count: { select: { charts: true } } } }).catch(() => null);
  if (!folder) return { error: "Folder tidak ditemukan." };
  await catat("Menghapus folder grafik", { objek: folder.nama, jenis: "data", sesi });
  return { ok: true, pesan: `Folder "${folder.nama}" dihapus${folder._count.charts ? `; ${folder._count.charts} grafik dipindah ke Tanpa folder` : ""}.` };
}

export async function pindahGrafik(chartIds: string[], folderId: string | null): Promise<HasilFolder> {
  const sesi = await requireAdmin();
  const ids = [...new Set(chartIds.map(String))].slice(0, 500);
  if (!ids.length) return { error: "Tidak ada grafik yang dipilih." };
  const tujuan = await folderValid(folderId);
  if (folderId && !tujuan) return { error: "Folder tujuan tidak ditemukan." };
  const { count } = await prisma.chart.updateMany({ where: { id: { in: ids } }, data: { folderId: tujuan } });
  await catat("Memindahkan grafik ke folder", { objek: `${count} grafik`, jenis: "data", sesi });
  return { ok: true, pesan: `${count} grafik dipindahkan.` };
}

/**
 * Menyalin grafik ke folder tujuan sebagai grafik baru (konfigurasi & tampilan sama, judul diberi
 * "(salinan)"), sehingga salinan bisa diubah tanpa mengganggu aslinya.
 */
export async function salinGrafik(chartIds: string[], folderId: string | null): Promise<HasilFolder> {
  const sesi = await requireAdmin();
  const ids = [...new Set(chartIds.map(String))].slice(0, 100);
  if (!ids.length) return { error: "Tidak ada grafik yang dipilih." };
  const tujuan = await folderValid(folderId);
  if (folderId && !tujuan) return { error: "Folder tujuan tidak ditemukan." };
  const asli = await prisma.chart.findMany({ where: { id: { in: ids } } });
  await prisma.$transaction(
    asli.map((chart) =>
      prisma.chart.create({
        data: {
          judul: `${chart.judul} (salinan)`.slice(0, 120),
          deskripsi: chart.deskripsi,
          template: chart.template,
          datasetId: chart.datasetId,
          dimensi: chart.dimensi,
          ukuran: chart.ukuran,
          agregasi: chart.agregasi,
          bentuk: chart.bentuk,
          urutan: chart.urutan,
          batas: chart.batas,
          filterKolom: chart.filterKolom,
          filterNilai: chart.filterNilai,
          rumus: chart.rumus,
          tampilan: chart.tampilan ?? {},
          folderId: tujuan,
        },
      }),
    ),
  );
  await catat("Menyalin grafik", { objek: asli.map((chart) => chart.judul).join(", ").slice(0, 200), jenis: "data", sesi });
  return { ok: true, pesan: `${asli.length} grafik disalin.` };
}
