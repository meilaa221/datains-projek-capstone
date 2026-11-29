"use server";

import { revalidatePath } from "next/cache";
import { apiKirim, seg } from "@/lib/api";

// Halaman publik selalu dirender saat request, jadi cukup segarkan cache router panel.
function refresh() {
  revalidatePath("/superadmin/halaman", "layout");
  revalidatePath("/", "layout");
}

export async function createPage(judul: string, path: string): Promise<{ error: string } | { id: string }> {
  const hasil = await apiKirim<{ error: string } | { id: string }>("POST", "/admin/halaman", { judul, path });
  refresh();
  return hasil;
}

export async function updatePage(pageId: string, judul: string, path: string): Promise<{ error?: string }> {
  const hasil = await apiKirim<{ error?: string }>("PUT", `/admin/halaman/${seg(pageId)}`, { judul, path });
  refresh();
  return hasil;
}

export async function deletePage(pageId: string) {
  await apiKirim("DELETE", `/admin/halaman/${seg(pageId)}`);
  refresh();
}

export async function addBlock(
  pageId: string,
  tipe: string,
  options: { props?: unknown; lebar?: string; tampilan?: unknown; index?: number } = {},
): Promise<{ error: string } | { id: string }> {
  const hasil = await apiKirim<{ error: string } | { id: string }>("POST", `/admin/halaman/${seg(pageId)}/blok`, { tipe, options });
  refresh();
  return hasil;
}

export async function updateBlock(blockId: string, lebar: string, props: unknown, tampilan?: unknown): Promise<{ error?: string }> {
  const hasil = await apiKirim<{ error?: string }>("PUT", `/admin/blok/${seg(blockId)}`, { lebar, props, tampilan });
  refresh();
  return hasil;
}

/** Simpan urutan baru hasil seret-lepas. `ids` harus berisi tepat semua blok halaman ini. */
export async function reorderBlocks(pageId: string, ids: string[]): Promise<{ error?: string }> {
  const hasil = await apiKirim<{ error?: string }>("PUT", `/admin/halaman/${seg(pageId)}/urutan`, { ids });
  refresh();
  return hasil;
}

export async function moveBlock(blockId: string, direction: "up" | "down") {
  await apiKirim("POST", `/admin/blok/${seg(blockId)}/pindah`, { arah: direction });
  refresh();
}

export async function duplicateBlock(blockId: string) {
  await apiKirim("POST", `/admin/blok/${seg(blockId)}/duplikat`);
  refresh();
}

export async function deleteBlock(blockId: string) {
  await apiKirim("DELETE", `/admin/blok/${seg(blockId)}`);
  refresh();
}
