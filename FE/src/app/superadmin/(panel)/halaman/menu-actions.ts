"use server";

// Mengatur menu sidebar situs publik dari menu Halaman & Menu.

import { revalidatePath } from "next/cache";
import { apiKirim, seg } from "@/lib/api";

function refresh() {
  revalidatePath("/superadmin/halaman", "layout");
  // Menu tampil di semua halaman dashboard.
  revalidatePath("/", "layout");
}

export async function createMenuItem(parentId: string | null, label = "", path = ""): Promise<{ error?: string; id?: string }> {
  const hasil = await apiKirim<{ error?: string; id?: string }>("POST", "/admin/menu", { parentId, label, path });
  refresh();
  return hasil;
}

export async function updateMenuItem(id: string, label: string, ikon: string, path: string): Promise<{ error?: string }> {
  const hasil = await apiKirim<{ error?: string }>("PUT", `/admin/menu/${seg(id)}`, { label, ikon, path });
  refresh();
  return hasil;
}

/** `parentId` null = jadikan menu utama; selain itu jadikan submenu menu tersebut. */
export async function pindahIndukMenu(id: string, parentId: string | null): Promise<{ error?: string }> {
  const hasil = await apiKirim<{ error?: string }>("POST", `/admin/menu/${seg(id)}/induk`, { parentId });
  refresh();
  return hasil;
}

export async function moveMenuItem(id: string, direction: "up" | "down") {
  await apiKirim("POST", `/admin/menu/${seg(id)}/pindah`, { arah: direction });
  refresh();
}

export async function deleteMenuItem(id: string) {
  await apiKirim("DELETE", `/admin/menu/${seg(id)}`);
  refresh();
}
