import type { Prisma } from "@/generated/prisma/client";
import { parseAngka } from "@/lib/blocks/table";
import { uniqueDatasetKey } from "@/lib/charts/dataset-key";
import { masalahKolom, type DatasetColumn, type DatasetRowData } from "@/lib/charts/types";
import { KOLOM_CEK_GRAFIK } from "@/lib/sumber-data/dataset-builder";
import { denganKolomLain, gabungKolom } from "@/lib/charts/kolom-grafik";
import { DOSEN_DATASET_KEY } from "@/lib/dosen";
import { catat } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

const MAX_KOLOM = 40;
const MAX_BARIS = 5000;
const MAX_SEL = 5000;
const KEY_PATTERN = /^[a-z][a-z0-9_]{0,39}$/;

export interface DatasetInput {
  nama: string;
  deskripsi: string;
  kolom: DatasetColumn[];
  /** Nilai sel apa adanya dari formulir; kolom ukuran diubah menjadi angka di server. */
  rows: Record<string, string>[];
}

export async function createDataset(namaInput: string): Promise<{ error: string } | { id: string }> {
  const sesi = await requireAdmin();
  const nama = namaInput.trim().slice(0, 120);
  if (!nama) return { error: "Nama dataset wajib diisi." };

  const key = await uniqueDatasetKey(nama);
  const kolom: DatasetColumn[] = [
    { key: "kategori", label: "Kategori", tipe: "dimensi" },
    { key: "nilai", label: "Nilai", tipe: "ukuran" },
  ];
  const dataset = await prisma.dataset.create({
    data: { key, nama, kolom: kolom as unknown as Prisma.InputJsonArray, rows: { create: [{ data: { kategori: "Contoh", nilai: 0 } }] } },
  });
  await catat("Membuat dataset", { objek: nama, jenis: "data", sesi });
  return { id: dataset.id };
}

export async function saveDataset(datasetId: string, input: DatasetInput): Promise<{ error?: string }> {
  const sesi = await requireAdmin();
  const dataset = await prisma.dataset.findUnique({
    where: { id: datasetId },
    include: {
      charts: { select: KOLOM_CEK_GRAFIK },
      sumberQuery: { select: { sumber: { select: { nama: true } } } },
    },
  });
  if (!dataset) return { error: "Dataset tidak ditemukan." };

  const nama = String(input.nama ?? "").trim().slice(0, 120);
  if (!nama) return { error: "Nama dataset wajib diisi." };
  const deskripsi = String(input.deskripsi ?? "").trim().slice(0, 300);

  if (!Array.isArray(input.kolom) || input.kolom.length === 0) return { error: "Dataset minimal punya satu kolom." };
  if (input.kolom.length > MAX_KOLOM) return { error: `Maksimal ${MAX_KOLOM} kolom.` };
  const kolom: DatasetColumn[] = [];
  for (const column of input.kolom) {
    const key = String(column?.key ?? "");
    const label = String(column?.label ?? "").trim().slice(0, 80);
    if (!KEY_PATTERN.test(key)) return { error: `Kode kolom "${key}" tidak valid.` };
    if (!label) return { error: `Nama kolom untuk kode "${key}" wajib diisi.` };
    if (kolom.some((item) => item.key === key)) return { error: `Kode kolom "${key}" dipakai lebih dari sekali.` };
    kolom.push({ key, label, tipe: column.tipe === "ukuran" ? "ukuran" : "dimensi" });
  }

  // Grafik menyimpan kode kolom, jadi kolom yang masih dipakai grafik (termasuk di rumus) tidak boleh dihapus.
  for (const chart of await denganKolomLain(dataset.charts)) {
    const masalah = masalahKolom(chart, gabungKolom(kolom, chart.kolomLain));
    if (masalah) return { error: `Grafik "${chart.judul}" masih memakai kolom ini: ${masalah}. Ubah grafik tersebut dulu di Pembuat Grafik.` };
  }

  // Dataset hasil sinkron: isi baris selalu dari sumbernya. Yang boleh diubah hanya nama, deskripsi,
  // serta label & tipe kolom (dipertahankan pada sinkronisasi berikutnya); kolomnya sendiri tetap.
  if (dataset.sumberQuery) {
    const kodeLama = (dataset.kolom as unknown as DatasetColumn[]).map((item) => item.key).sort().join(",");
    if (kolom.map((item) => item.key).sort().join(",") !== kodeLama) {
      return { error: `Kolom dataset ini mengikuti hasil query dari "${dataset.sumberQuery.sumber.nama}". Ubah query-nya di menu Sumber Data untuk menambah/menghapus kolom.` };
    }
    await prisma.dataset.update({ where: { id: datasetId }, data: { nama, deskripsi, kolom: kolom as unknown as Prisma.InputJsonArray } });
    await catat("Mengubah label kolom dataset sinkron", { objek: nama, jenis: "data", sesi });
    return {};
  }

  if (!Array.isArray(input.rows)) return { error: "Data baris tidak valid." };
  if (input.rows.length > MAX_BARIS) return { error: `Maksimal ${MAX_BARIS} baris.` };
  const rows: DatasetRowData[] = [];
  for (const [index, raw] of input.rows.entries()) {
    const row: DatasetRowData = {};
    for (const column of kolom) {
      const value = String(raw?.[column.key] ?? "").slice(0, MAX_SEL);
      if (column.tipe === "ukuran") {
        if (value.trim() === "") {
          row[column.key] = 0;
          continue;
        }
        const number = parseAngka(value);
        if (number === null) return { error: `Baris ${index + 1}, kolom "${column.label}": "${value}" bukan angka.` };
        row[column.key] = number;
      } else {
        row[column.key] = value.trim();
      }
    }
    rows.push(row);
  }

  await prisma.$transaction([
    prisma.dataset.update({ where: { id: datasetId }, data: { nama, deskripsi, kolom: kolom as unknown as Prisma.InputJsonArray } }),
    prisma.datasetRow.deleteMany({ where: { datasetId } }),
    prisma.datasetRow.createMany({ data: rows.map((data) => ({ datasetId, data })) }),
  ]);
  await catat("Mengubah isi dataset", { objek: nama, jenis: "data", sesi });
  return {};
}

export async function deleteDataset(datasetId: string): Promise<{ error?: string }> {
  const sesi = await requireAdmin();
  const dataset = await prisma.dataset.findUnique({ where: { id: datasetId }, include: { charts: { select: { judul: true } } } });
  if (!dataset) return {};
  if (dataset.key === DOSEN_DATASET_KEY) return { error: "Dataset Data Dosen dipakai halaman profil dosen dan tidak bisa dihapus." };
  if (dataset.charts.length) {
    return { error: `Dataset masih dipakai grafik: ${dataset.charts.map((chart) => chart.judul).join(", ")}. Hapus atau ganti grafik tersebut dulu.` };
  }
  const tabel = await prisma.block.findFirst({
    where: { tipe: "tabel", props: { path: ["datasetId"], equals: datasetId } },
    select: { page: { select: { judul: true } } },
  });
  if (tabel) return { error: `Dataset masih dipakai blok tabel di halaman "${tabel.page.judul}".` };

  await prisma.dataset.delete({ where: { id: datasetId } });
  await catat("Menghapus dataset", { objek: dataset.nama, jenis: "data", sesi });
  return {};
}
