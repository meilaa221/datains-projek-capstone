import { normalizePagePath } from "@/lib/blocks/paths";
import { IKON_MENU } from "@/lib/menu";
import { catat } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

function cleanPath(input: string): { path: string | null } | { error: string } {
  if (!input.trim()) return { path: null };
  const normalized = normalizePagePath(input);
  return "error" in normalized ? normalized : { path: normalized.path };
}

/** Menu baru; label & path opsional (mis. dari tombol "Tambahkan ke menu" untuk halaman yang belum ada di menu). */
export async function createMenuItem(parentId: string | null, label = "", pathInput = ""): Promise<{ error?: string; id?: string }> {
  const sesi = await requireAdmin();
  if (parentId) {
    const parent = await prisma.menuItem.findUnique({ where: { id: parentId } });
    if (!parent || parent.parentId) return { error: "Submenu hanya bisa ditambahkan ke menu utama." };
  }
  const path = cleanPath(pathInput);
  if ("error" in path) return path;
  const title = label.trim().slice(0, 60) || (parentId ? "Submenu baru" : "Menu baru");
  const last = await prisma.menuItem.findFirst({ where: { parentId }, orderBy: { urutan: "desc" } });
  const dibuat = await prisma.menuItem.create({
    data: { label: title, ikon: parentId ? "" : "dashboard", path: path.path, parentId, urutan: (last?.urutan ?? -1) + 1 },
  });
  await catat(parentId ? "Menambah submenu" : "Menambah menu", { objek: title, jenis: "menu", sesi });
  return { id: dibuat.id };
}

export async function updateMenuItem(id: string, label: string, ikon: string, pathInput: string): Promise<{ error?: string }> {
  const sesi = await requireAdmin();
  const title = label.trim().slice(0, 60);
  if (!title) return { error: "Nama menu wajib diisi." };
  if (ikon && !(IKON_MENU as readonly string[]).includes(ikon)) return { error: "Ikon tidak dikenal." };
  const path = cleanPath(pathInput);
  if ("error" in path) return path;

  await prisma.menuItem.update({ where: { id }, data: { label: title, ikon, path: path.path } });
  await catat("Mengubah menu navigasi", { objek: title, jenis: "menu", sesi });
  return {};
}

/**
 * Pindahkan menu ke tingkat lain: `parentId` null = jadi menu utama, selain itu = jadi submenu menu tersebut.
 * Sidebar hanya dua tingkat, jadi menu yang masih punya submenu tidak bisa dijadikan submenu.
 * Menu yang dipindah ditaruh di urutan terakhir tempat barunya.
 */
export async function pindahIndukMenu(id: string, parentId: string | null): Promise<{ error?: string }> {
  const sesi = await requireAdmin();
  const item = await prisma.menuItem.findUnique({ where: { id }, include: { _count: { select: { children: true } } } });
  if (!item) return { error: "Menu tidak ditemukan." };
  if (item.parentId === parentId) return {};
  if (parentId) {
    if (parentId === id) return { error: "Menu tidak bisa menjadi submenu dirinya sendiri." };
    if (item._count.children > 0) return { error: `“${item.label}” masih punya submenu. Pindahkan atau hapus submenunya dulu.` };
    const induk = await prisma.menuItem.findUnique({ where: { id: parentId } });
    if (!induk || induk.parentId) return { error: "Submenu hanya bisa ditaruh di bawah menu utama." };
  }
  const terakhir = await prisma.menuItem.findFirst({ where: { parentId }, orderBy: { urutan: "desc" } });
  await prisma.menuItem.update({
    where: { id },
    data: {
      parentId,
      urutan: (terakhir?.urutan ?? -1) + 1,
      // Hanya menu utama yang berikon; menu yang naik jadi menu utama diberi ikon bawaan.
      ikon: parentId ? "" : item.ikon || "dashboard",
    },
  });
  await catat(parentId ? "Memindah menu menjadi submenu" : "Memindah submenu menjadi menu utama", { objek: item.label, jenis: "menu", sesi });
  return {};
}

export async function moveMenuItem(id: string, direction: "up" | "down") {
  await requireAdmin();
  const item = await prisma.menuItem.findUnique({ where: { id } });
  if (!item) return;
  const siblings = await prisma.menuItem.findMany({ where: { parentId: item.parentId }, orderBy: { urutan: "asc" } });
  const index = siblings.findIndex((sibling) => sibling.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= siblings.length) return;

  const reordered = [...siblings];
  [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
  await prisma.$transaction(reordered.map((sibling, position) => prisma.menuItem.update({ where: { id: sibling.id }, data: { urutan: position } })));
}

export async function deleteMenuItem(id: string) {
  const sesi = await requireAdmin();
  // Submenu ikut terhapus (onDelete: Cascade); halaman tujuannya tetap ada.
  const menu = await prisma.menuItem.delete({ where: { id } });
  await catat("Menghapus menu", { objek: menu.label, jenis: "menu", sesi });
}
