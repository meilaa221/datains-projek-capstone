"use server";

import { revalidatePath } from "next/cache";
import { apiKirim } from "@/lib/api";
import type { PengaturanInstitusi } from "@/lib/pengaturan-shared";

export async function simpanPengaturan(input: PengaturanInstitusi): Promise<{ error?: string }> {
  const hasil = await apiKirim<{ error?: string }>("PUT", "/admin/pengaturan", input);
  // Nama & logo tampil di semua halaman.
  revalidatePath("/", "layout");
  return hasil;
}
