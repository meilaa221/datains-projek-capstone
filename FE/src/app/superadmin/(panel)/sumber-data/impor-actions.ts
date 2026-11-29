"use server";

import { revalidatePath } from "next/cache";
import { apiKirim } from "@/lib/api";
import type { DatasetColumn } from "@/lib/charts/types";
import type { NilaiSel } from "./actions";

export type HasilPratinjauFile =
  | { error: string }
  | { sheets: string[]; sheet: string; kolom: DatasetColumn[]; kolomAsli: string[]; rows: Record<string, NilaiSel>[]; totalBaris: number; terpotong: boolean };

function refresh() {
  revalidatePath("/superadmin/data", "layout");
  revalidatePath("/superadmin/grafik", "layout");
  revalidatePath("/superadmin/halaman", "layout");
  revalidatePath("/", "layout");
}

/** Baca file CSV/Excel di backend dan tampilkan 20 baris pertama beserta kolom hasil deteksi. */
export async function pratinjauFile(formData: FormData): Promise<HasilPratinjauFile> {
  return apiKirim("POST", "/admin/impor/pratinjau", formData);
}

/**
 * Simpan isi file sebagai dataset baru (target "baru"), atau ke dataset yang sudah ada dengan mode
 * "ganti" (isi lama diganti) atau "tambah" (arsip; baris lama dengan periode yang sama diganti).
 */
export async function imporFile(formData: FormData): Promise<{ error: string } | { pesan: string }> {
  const hasil = await apiKirim<{ error: string } | { pesan: string }>("POST", "/admin/impor", formData);
  refresh();
  return hasil;
}
