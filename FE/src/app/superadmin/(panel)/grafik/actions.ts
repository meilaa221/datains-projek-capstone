"use server";

import { revalidatePath } from "next/cache";
import { apiKirim, seg } from "@/lib/api";
import type { ChartConfig } from "@/lib/charts/types";

export type SaveChartResult = { error: string } | { id: string };
export type HasilFolder = { error: string } | { ok: true; pesan: string };

function refresh() {
  revalidatePath("/superadmin/grafik", "layout");
}

export async function saveChart(chartId: string | null, datasetId: string, config: ChartConfig, folderId?: string | null): Promise<SaveChartResult> {
  const hasil = await apiKirim<SaveChartResult>("POST", "/admin/grafik", { chartId, datasetId, config, folderId });
  refresh();
  return hasil;
}

export async function deleteChart(chartId: string) {
  await apiKirim("DELETE", `/admin/grafik/${seg(chartId)}`);
  refresh();
}

// ---------------- Folder grafik ----------------

export async function buatFolder(nama: string): Promise<HasilFolder> {
  const hasil = await apiKirim<HasilFolder>("POST", "/admin/folder", { nama });
  refresh();
  return hasil;
}

export async function ubahNamaFolder(folderId: string, nama: string): Promise<HasilFolder> {
  const hasil = await apiKirim<HasilFolder>("PATCH", `/admin/folder/${seg(folderId)}`, { nama });
  refresh();
  return hasil;
}

/** Folder dihapus; grafik di dalamnya tidak ikut terhapus, melainkan kembali ke "Tanpa folder". */
export async function hapusFolder(folderId: string): Promise<HasilFolder> {
  const hasil = await apiKirim<HasilFolder>("DELETE", `/admin/folder/${seg(folderId)}`);
  refresh();
  return hasil;
}

export async function pindahGrafik(chartIds: string[], folderId: string | null): Promise<HasilFolder> {
  const hasil = await apiKirim<HasilFolder>("POST", "/admin/grafik/pindah", { chartIds, folderId });
  refresh();
  return hasil;
}

/** Menyalin grafik ke folder tujuan sebagai grafik baru, sehingga salinan bisa diubah tanpa mengganggu aslinya. */
export async function salinGrafik(chartIds: string[], folderId: string | null): Promise<HasilFolder> {
  const hasil = await apiKirim<HasilFolder>("POST", "/admin/grafik/salin", { chartIds, folderId });
  refresh();
  return hasil;
}
