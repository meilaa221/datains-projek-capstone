import type { Prisma } from "@/generated/prisma/client";
import { uniqueDatasetKey } from "@/lib/charts/dataset-key";
import type { DatasetColumn, DatasetRowData } from "@/lib/charts/types";
import { DOSEN_DATASET_KEY } from "@/lib/dosen";
import { catat } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { denganKolomLain } from "@/lib/charts/kolom-grafik";
import { rencanaArsip } from "@/lib/sumber-data/arsip";
import { KOLOM_CEK_GRAFIK, MAX_BARIS, bangunDataset, cekGrafik } from "@/lib/sumber-data/dataset-builder";
import { EKSTENSI_FILE, MAX_UKURAN_FILE, bacaFile, type LembarFile } from "@/lib/sumber-data/file";

const BARIS_PRATINJAU = 20;

async function bacaForm(formData: FormData): Promise<{ error: string } | { namaFile: string; lembar: LembarFile[]; pilihan: LembarFile }> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Pilih file terlebih dahulu." };
  if (file.size > MAX_UKURAN_FILE) return { error: "Ukuran file maksimal 10 MB." };
  if (!EKSTENSI_FILE.some((ext) => file.name.toLowerCase().endsWith(ext)) && !file.name.toLowerCase().endsWith(".xls")) {
    return { error: "Format file tidak didukung. Gunakan .csv atau .xlsx." };
  }
  try {
    const lembar = await bacaFile(file.name, Buffer.from(await file.arrayBuffer()));
    if (lembar.length === 0) return { error: "File tidak berisi lembar kerja." };
    const nama = String(formData.get("sheet") ?? "");
    const pilihan = lembar.find((item) => item.nama === nama) ?? lembar[0];
    if (pilihan.hasil.kolom.length === 0) return { error: `Lembar "${pilihan.nama}" kosong.` };
    return { namaFile: file.name, lembar, pilihan };
  } catch (error) {
    return { error: (error as Error).message };
  }
}

export async function pratinjauFile(formData: FormData) {
  await requireAdmin();
  const baca = await bacaForm(formData);
  if ("error" in baca) return baca;
  const { hasil } = baca.pilihan;
  try {
    const { kolom } = bangunDataset(hasil, []);
    return {
      sheets: baca.lembar.map((item) => item.nama),
      sheet: baca.pilihan.nama,
      kolom,
      kolomAsli: hasil.kolom,
      rows: hasil.rows.slice(0, BARIS_PRATINJAU),
      totalBaris: hasil.totalBaris,
      terpotong: hasil.terpotong,
    };
  } catch (error) {
    return { error: (error as Error).message };
  }
}

/**
 * Simpan isi file sebagai dataset baru (target "baru"), atau ke dataset yang sudah ada dengan mode:
 * - "ganti": seluruh isi lama diganti isi file;
 * - "tambah": isi file ditambahkan sebagai arsip. Bila ada kolom periode (mis. tahun), baris lama dengan
 *   periode yang sama diganti agar unggahan ulang tidak dobel; periode lain tetap tersimpan.
 */
export async function imporFile(formData: FormData): Promise<{ error: string } | { pesan: string }> {
  const sesi = await requireAdmin();
  const baca = await bacaForm(formData);
  if ("error" in baca) return baca;
  const { hasil } = baca.pilihan;
  if (hasil.terpotong) return { error: `File berisi ${hasil.totalBaris.toLocaleString("id-ID")} baris; maksimal ${MAX_BARIS.toLocaleString("id-ID")}. Ringkas datanya dulu (mis. dengan PivotTable).` };

  const target = String(formData.get("target") ?? "baru");
  const deskripsi = `Diunggah dari file ${baca.namaFile} pada ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}.`.slice(0, 300);

  try {
    if (target === "baru") {
      const nama = String(formData.get("nama") ?? "").trim().slice(0, 120);
      if (!nama) return { error: "Nama dataset wajib diisi." };
      const { kolom, rows } = bangunDataset(hasil, []);
      await prisma.dataset.create({
        data: {
          key: await uniqueDatasetKey(nama),
          nama,
          deskripsi,
          asalFile: baca.namaFile.slice(0, 200),
          diunggahPada: new Date(),
          kolom: kolom as unknown as Prisma.InputJsonArray,
          rows: { createMany: { data: rows.map((data) => ({ data })) } },
        },
      });
      await catat("Mengunggah file menjadi dataset baru", { objek: `${nama} (${baca.namaFile})`, jenis: "data", sesi });
      return { pesan: `Dataset "${nama}" dibuat dari ${rows.length.toLocaleString("id-ID")} baris. Dataset ini sekarang bisa dipakai di Pembuat Grafik.` };
    }

    const dataset = await prisma.dataset.findUnique({
      where: { id: target },
      include: { sumberQuery: { select: { id: true } }, charts: { select: KOLOM_CEK_GRAFIK } },
    });
    if (!dataset) return { error: "Dataset tujuan tidak ditemukan." };
    if (dataset.sumberQuery) return { error: "Dataset ini disinkronkan otomatis dari sumber data, jadi tidak bisa diganti lewat unggah file." };

    const kolomLama = dataset.kolom as unknown as DatasetColumn[];
    if (String(formData.get("mode") ?? "ganti") === "tambah") {
      return await tambahArsip(dataset, kolomLama, hasil, baca.namaFile, String(formData.get("periode") ?? ""), sesi);
    }
    const { kolom, rows } = bangunDataset(hasil, kolomLama);
    cekGrafik(kolom, await denganKolomLain(dataset.charts));
    // Halaman profil dosen membaca kolom tertentu, jadi semua kolom lamanya wajib tetap ada.
    if (dataset.key === DOSEN_DATASET_KEY) {
      const hilang = kolomLama.filter((lama) => !kolom.some((baru) => baru.key === lama.key));
      if (hilang.length) return { error: `File harus tetap memuat kolom: ${hilang.map((item) => item.label).join(", ")}.` };
    }

    await prisma.$transaction([
      prisma.dataset.update({ where: { id: dataset.id }, data: { kolom: kolom as unknown as Prisma.InputJsonArray, deskripsi, asalFile: baca.namaFile.slice(0, 200), diunggahPada: new Date() } }),
      prisma.datasetRow.deleteMany({ where: { datasetId: dataset.id } }),
      prisma.datasetRow.createMany({ data: rows.map((data) => ({ datasetId: dataset.id, data })) }),
    ]);
    await catat("Mengganti isi dataset dari file", { objek: `${dataset.nama} (${baca.namaFile})`, jenis: "data", sesi });
    return { pesan: `Isi dataset "${dataset.nama}" diganti dengan ${rows.length.toLocaleString("id-ID")} baris dari ${baca.namaFile}.` };
  } catch (error) {
    return { error: (error as Error).message };
  }
}

/** Mode "tambah": baris file ditambahkan ke dataset, baris lama dengan periode yang sama diganti. */
async function tambahArsip(
  dataset: { id: string; nama: string; key: string },
  kolomLama: DatasetColumn[],
  hasil: Parameters<typeof bangunDataset>[0],
  namaFile: string,
  periode: string,
  sesi: Awaited<ReturnType<typeof requireAdmin>>,
): Promise<{ error: string } | { pesan: string }> {
  const { kolom, rows } = bangunDataset(hasil, kolomLama);
  const barisLama = await prisma.datasetRow.findMany({ where: { datasetId: dataset.id }, select: { id: true, data: true } });
  const rencana = rencanaArsip(
    dataset.nama,
    kolomLama,
    kolom,
    barisLama.map((row) => ({ id: row.id, data: row.data as DatasetRowData })),
    rows,
    periode,
  );
  if ("error" in rencana) return rencana;
  const { idDiganti: diganti, total } = rencana;
  if (total > MAX_BARIS) {
    return { error: `Setelah ditambah, dataset berisi ${total.toLocaleString("id-ID")} baris; maksimal ${MAX_BARIS.toLocaleString("id-ID")}. Ringkas datanya atau pisahkan per periode.` };
  }

  const deskripsi = `Arsip unggahan file; terakhir ditambah dari ${namaFile} pada ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}.`.slice(0, 300);
  await prisma.$transaction([
    prisma.datasetRow.deleteMany({ where: { id: { in: diganti } } }),
    prisma.datasetRow.createMany({ data: rows.map((data) => ({ datasetId: dataset.id, data })) }),
    prisma.dataset.update({ where: { id: dataset.id }, data: { deskripsi, asalFile: namaFile.slice(0, 200), diunggahPada: new Date() } }),
  ]);

  const labelPeriode = kolomLama.find((column) => column.key === periode)?.label ?? periode;
  const daftarPeriode = rencana.nilaiPeriode.join(", ");
  await catat("Menambah arsip dataset dari file", { objek: `${dataset.nama} (${namaFile})`, jenis: "data", sesi });
  return {
    pesan:
      `${rows.length.toLocaleString("id-ID")} baris dari ${namaFile} ditambahkan ke "${dataset.nama}"` +
      (diganti.length ? `; ${diganti.length.toLocaleString("id-ID")} baris lama dengan ${labelPeriode} ${daftarPeriode} diganti` : "") +
      `. Total sekarang ${total.toLocaleString("id-ID")} baris.`,
  };
}

