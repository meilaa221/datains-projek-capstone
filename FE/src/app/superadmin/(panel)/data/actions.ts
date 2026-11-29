"use server";

import { revalidatePath } from "next/cache";
import { apiKirim, seg } from "@/lib/api";
import type { DatasetColumn } from "@/lib/charts/types";

export interface DatasetInput {
  nama: string;
  deskripsi: string;
  kolom: DatasetColumn[];
  /** Nilai sel apa adanya dari formulir; kolom ukuran diubah menjadi angka di backend. */
  rows: Record<string, string>[];
}

function refresh() {
  revalidatePath("/superadmin/data", "layout");
  revalidatePath("/superadmin/grafik", "layout");
  revalidatePath("/superadmin/halaman", "layout");
}

export async function createDataset(nama: string): Promise<{ error: string } | { id: string }> {
  const hasil = await apiKirim<{ error: string } | { id: string }>("POST", "/admin/data", { nama });
  refresh();
  return hasil;
}

export async function saveDataset(datasetId: string, input: DatasetInput): Promise<{ error?: string }> {
  const hasil = await apiKirim<{ error?: string }>("PUT", `/admin/data/${seg(datasetId)}`, input);
  refresh();
  return hasil;
}

export async function deleteDataset(datasetId: string): Promise<{ error?: string }> {
  const hasil = await apiKirim<{ error?: string }>("DELETE", `/admin/data/${seg(datasetId)}`);
  refresh();
  return hasil;
}
