"use server";

import { apiKirim } from "@/lib/api";

/** Baca file CSV/Excel menjadi judul kolom + baris teks, untuk mengisi tabel manual di editor halaman. */
export async function bacaFileTabel(
  formData: FormData,
): Promise<{ error: string } | { sheets: string[]; sheet: string; header: string[]; rows: string[][] }> {
  return apiKirim("POST", "/admin/tabel/baca-file", formData);
}
