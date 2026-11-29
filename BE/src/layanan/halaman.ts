import type { Prisma } from "@/generated/prisma/client";
import { normalizeBlock } from "@/lib/blocks/load";
import { normalizePagePath } from "@/lib/blocks/paths";
import { BLOCK_DEFAULTS, BLOCK_INFO, LEBAR_BLOK, isBlockTipe, normalizeTampilan, type BlockTipe } from "@/lib/blocks/types";
import { catat } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

const MAX_PROPS_BYTES = 200_000;

export async function createPage(judul: string, pathInput: string): Promise<{ error: string } | { id: string }> {
  const sesi = await requireAdmin();
  const title = judul.trim().slice(0, 120);
  if (!title) return { error: "Judul halaman wajib diisi." };
  const normalized = normalizePagePath(pathInput);
  if ("error" in normalized) return normalized;
  if (await prisma.page.findUnique({ where: { path: normalized.path } })) return { error: "Alamat tersebut sudah dipakai halaman lain." };

  const page = await prisma.page.create({
    data: {
      judul: title,
      path: normalized.path,
      blocks: { create: { tipe: "hero", urutan: 0, lebar: "penuh", props: { ...BLOCK_DEFAULTS.hero(), judul: title } } },
    },
  });
  await catat("Membuat halaman", { objek: page.path, jenis: "halaman", sesi });
  return { id: page.id };
}

export async function updatePage(pageId: string, judul: string, pathInput: string): Promise<{ error?: string }> {
  const sesi = await requireAdmin();
  const title = judul.trim().slice(0, 120);
  if (!title) return { error: "Judul halaman wajib diisi." };
  const normalized = normalizePagePath(pathInput);
  if ("error" in normalized) return normalized;
  const clash = await prisma.page.findUnique({ where: { path: normalized.path } });
  if (clash && clash.id !== pageId) return { error: "Alamat tersebut sudah dipakai halaman lain." };
  const lama = await prisma.page.findUnique({ where: { id: pageId } });
  if (!lama) return { error: "Halaman tidak ditemukan." };

  // Menu sidebar yang menunjuk alamat lama ikut pindah ke alamat baru, agar tautannya tidak putus.
  await prisma.$transaction([
    prisma.page.update({ where: { id: pageId }, data: { judul: title, path: normalized.path } }),
    prisma.menuItem.updateMany({ where: { path: lama.path }, data: { path: normalized.path } }),
  ]);
  await catat(lama.path === normalized.path ? "Mengubah judul halaman" : `Mengubah alamat halaman dari ${lama.path}`, { objek: normalized.path, jenis: "halaman", sesi });
  return {};
}

/**
 * Hapus halaman beserta bloknya. Menu sidebar yang menunjuk halaman ini ikut dibersihkan: menu tanpa isi dihapus,
 * menu utama yang masih berisi halaman lain tetap ada sebagai grup (tanpa halaman sendiri).
 */
export async function deletePage(pageId: string) {
  const sesi = await requireAdmin();
  const page = await prisma.page.findUnique({ where: { id: pageId } });
  if (!page) return;
  const menu = await prisma.menuItem.findMany({ where: { path: page.path }, include: { _count: { select: { children: true } } } });
  await prisma.$transaction([
    prisma.menuItem.deleteMany({ where: { id: { in: menu.filter((item) => item._count.children === 0).map((item) => item.id) } } }),
    prisma.menuItem.updateMany({ where: { id: { in: menu.filter((item) => item._count.children > 0).map((item) => item.id) } }, data: { path: null } }),
    prisma.page.delete({ where: { id: pageId } }),
  ]);
  await catat("Menghapus halaman", { objek: page.path, jenis: "halaman", sesi });
}

/** Tandai halaman berubah (kolom updatedAt) setiap kali bloknya diubah. */
async function touch(pageId: string) {
  await prisma.page.update({ where: { id: pageId }, data: { updatedAt: new Date() } });
}

/** Hanya simpan field yang dikenal jenis blok ini (dilengkapi nilai bawaan), plus tampilan kotaknya. */
function sanitizeProps(tipe: BlockTipe, lebar: string, props: unknown, tampilan: unknown): { error: string } | { props: Prisma.InputJsonObject } {
  if (!props || typeof props !== "object" || Array.isArray(props)) return { error: "Isi blok tidak valid." };
  if (JSON.stringify(props).length > MAX_PROPS_BYTES) return { error: "Isi blok terlalu besar." };
  const normalized = normalizeBlock({ id: "", tipe, lebar, props });
  if (!normalized) return { error: "Jenis blok tidak dikenal." };
  const allowedKeys = Object.keys(BLOCK_DEFAULTS[normalized.tipe]());
  const cleanProps = Object.fromEntries(Object.entries(normalized.props).filter(([key]) => allowedKeys.includes(key)));
  return { props: { ...cleanProps, tampilan: { ...normalizeTampilan(tampilan) } } as Prisma.InputJsonObject };
}

export async function addBlock(
  pageId: string,
  tipe: string,
  options: { props?: unknown; lebar?: string; tampilan?: unknown; index?: number } = {},
): Promise<{ error: string } | { id: string }> {
  await requireAdmin();
  if (!isBlockTipe(tipe)) return { error: "Jenis blok tidak dikenal." };
  const lebar = options.lebar && (LEBAR_BLOK as readonly string[]).includes(options.lebar) ? options.lebar : BLOCK_INFO[tipe].lebarAwal;
  const clean = sanitizeProps(tipe, lebar, options.props ?? BLOCK_DEFAULTS[tipe](), options.tampilan);
  if ("error" in clean) return clean;

  const siblings = await prisma.block.findMany({ where: { pageId }, orderBy: { urutan: "asc" }, select: { id: true } });
  const index = Math.min(Math.max(Math.trunc(options.index ?? siblings.length), 0), siblings.length);
  const results = await prisma.$transaction([
    // Geser blok setelah posisi sisip; urutan dinormalkan ulang 0..n agar selalu rapat.
    ...siblings.map((item, position) =>
      prisma.block.update({ where: { id: item.id }, data: { urutan: position < index ? position : position + 1 } }),
    ),
    prisma.block.create({ data: { pageId, tipe, urutan: index, lebar, props: clean.props } }),
  ]);
  const block = results[results.length - 1];
  await touch(pageId);
  return { id: block.id };
}

export async function updateBlock(blockId: string, lebar: string, props: unknown, tampilan?: unknown): Promise<{ error?: string }> {
  await requireAdmin();
  const existing = await prisma.block.findUnique({ where: { id: blockId } });
  if (!existing) return { error: "Blok tidak ditemukan." };
  if (!(LEBAR_BLOK as readonly string[]).includes(lebar)) return { error: "Lebar blok tidak valid." };
  if (!isBlockTipe(existing.tipe)) return { error: "Jenis blok tidak dikenal." };
  const storedTampilan = (existing.props as Record<string, unknown> | null)?.tampilan;
  const clean = sanitizeProps(existing.tipe, lebar, props, tampilan === undefined ? storedTampilan : tampilan);
  if ("error" in clean) return clean;

  await prisma.block.update({ where: { id: blockId }, data: { lebar, props: clean.props } });
  await touch(existing.pageId);
  return {};
}

/** Simpan urutan baru hasil seret-lepas. `ids` harus berisi tepat semua blok halaman ini. */
export async function reorderBlocks(pageId: string, ids: string[]): Promise<{ error?: string }> {
  await requireAdmin();
  const siblings = await prisma.block.findMany({ where: { pageId }, select: { id: true } });
  const known = new Set(siblings.map((item) => item.id));
  if (ids.length !== known.size || new Set(ids).size !== ids.length || !ids.every((id) => known.has(id))) {
    return { error: "Urutan blok sudah berubah. Muat ulang halaman lalu coba lagi." };
  }
  await prisma.$transaction(ids.map((id, position) => prisma.block.update({ where: { id }, data: { urutan: position } })));
  await touch(pageId);
  return {};
}

export async function moveBlock(blockId: string, direction: "up" | "down") {
  await requireAdmin();
  const block = await prisma.block.findUnique({ where: { id: blockId } });
  if (!block) return;
  const siblings = await prisma.block.findMany({ where: { pageId: block.pageId }, orderBy: { urutan: "asc" } });
  const index = siblings.findIndex((item) => item.id === blockId);
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= siblings.length) return;

  const reordered = [...siblings];
  [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
  await prisma.$transaction(reordered.map((item, position) => prisma.block.update({ where: { id: item.id }, data: { urutan: position } })));
  await touch(block.pageId);
}

export async function duplicateBlock(blockId: string) {
  await requireAdmin();
  const block = await prisma.block.findUnique({ where: { id: blockId } });
  if (!block) return;
  const siblings = await prisma.block.findMany({ where: { pageId: block.pageId }, orderBy: { urutan: "asc" } });
  const index = siblings.findIndex((item) => item.id === blockId);
  await prisma.$transaction([
    ...siblings.slice(index + 1).map((item, offset) => prisma.block.update({ where: { id: item.id }, data: { urutan: index + 2 + offset } })),
    prisma.block.create({
      data: { pageId: block.pageId, tipe: block.tipe, lebar: block.lebar, urutan: index + 1, props: block.props as Prisma.InputJsonValue },
    }),
  ]);
  await touch(block.pageId);
}

export async function deleteBlock(blockId: string) {
  await requireAdmin();
  const block = await prisma.block.delete({ where: { id: blockId } });
  await touch(block.pageId);
}
