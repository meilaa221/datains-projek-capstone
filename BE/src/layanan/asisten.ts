import { CONTOH_PERTANYAAN, bangunJawaban } from "@/lib/asisten/bangun";
import { lupakanKatalog, muatKatalog } from "@/lib/asisten/katalog";
import { aiAktif, namaModel, rencanaDariAi } from "@/lib/asisten/llm";
import { rencanaDariAturan } from "@/lib/asisten/rencana";
import type { ChartConfig } from "@/lib/charts/types";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireSuperadmin } from "@/lib/require-admin";
import { pratinjauQuery } from "@/lib/sumber-data/sinkron";
import { MAKS_PERTANYAAN, type DatasetBaruDraf, type HasilTerapkan, type HasilUjiSql, type InfoAsisten, type JawabanAsisten } from "@/shared/asisten";
import { createDataset, deleteDataset, saveDataset } from "./data";
import { saveChart } from "./grafik";

// Asisten Datains: mengubah permintaan admin dalam bahasa sehari-hari menjadi grafik, query SQL, dan
// hasil pemeriksaan data. Tidak mengubah apa pun sampai admin menekan Simpan (terapkan).

export async function info(): Promise<InfoAsisten> {
  const sesi = await requireAdmin();
  return { mesin: aiAktif() ? "ai" : "aturan", model: namaModel(), bisaUjiSql: sesi.peran === "SUPERADMIN", contoh: CONTOH_PERTANYAAN };
}

export async function tanya(pertanyaanInput: string): Promise<JawabanAsisten | { error: string }> {
  await requireAdmin();
  const pertanyaan = String(pertanyaanInput ?? "").trim().slice(0, MAKS_PERTANYAAN);
  if (!pertanyaan) return { error: "Tulis dulu pertanyaannya." };

  const katalog = await muatKatalog();
  let mesin: JawabanAsisten["mesin"] = "aturan";
  let catatanMesin = "";
  let rencana = null;
  if (aiAktif()) {
    try {
      rencana = await rencanaDariAi(pertanyaan, katalog);
      mesin = "ai";
    } catch (error) {
      console.warn("[datains] Asisten AI gagal, memakai aturan bawaan:", (error as Error).message);
      catatanMesin = `Model AI tidak bisa dipakai (${(error as Error).message}), jadi jawaban memakai aturan bawaan.`;
    }
  }
  rencana ??= rencanaDariAturan(pertanyaan, katalog);
  return { mesin, catatanMesin, ...bangunJawaban(rencana) };
}

/** Simpan draf dari asisten: dataset gabungan (bila ada) lalu grafiknya. Semua divalidasi ulang oleh layanan biasa. */
export async function terapkan(input: { config?: ChartConfig; datasetId?: string | null; datasetBaru?: DatasetBaruDraf | null; folderId?: string | null }): Promise<HasilTerapkan> {
  await requireAdmin();
  if (!input.config || typeof input.config !== "object") return { error: "Draf grafik tidak valid." };

  let datasetId = typeof input.datasetId === "string" ? input.datasetId : "";
  const baru = input.datasetBaru ?? null;
  if (baru) {
    const dibuat = await createDataset(String(baru.nama ?? ""));
    if ("error" in dibuat) return dibuat;
    datasetId = dibuat.id;
    const disimpan = await saveDataset(datasetId, { nama: baru.nama, deskripsi: baru.deskripsi, kolom: baru.kolom, rows: baru.rows });
    if (disimpan.error) {
      await deleteDataset(datasetId);
      return { error: disimpan.error };
    }
  }
  if (!datasetId) return { error: "Dataset grafik tidak diketahui." };

  const grafik = await saveChart(null, datasetId, input.config, input.folderId ?? null);
  if ("error" in grafik) {
    if (baru) await deleteDataset(datasetId);
    return grafik;
  }
  lupakanKatalog();
  return { chartId: grafik.id, datasetId, datasetBaru: Boolean(baru) };
}

/** Jalankan query saran asisten di sistem sumber (hanya baca, dibatasi seperti pratinjau Sumber Data). */
export async function ujiSql(sumberId: string, sql: string): Promise<HasilUjiSql> {
  await requireSuperadmin();
  const sumber = await prisma.sumberData.findUnique({ where: { id: String(sumberId ?? "") }, select: { id: true } });
  if (!sumber) return { error: "Sumber data tidak ditemukan." };
  const hasil = await pratinjauQuery(sumber.id, String(sql ?? ""));
  if ("error" in hasil) return { error: hasil.error ?? "Query gagal dijalankan." };
  return { kolom: hasil.kolomAsli, rows: hasil.rows.slice(0, 20), jumlah: hasil.rows.length };
}
