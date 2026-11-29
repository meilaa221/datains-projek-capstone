import { Hono } from "hono";
import { cariPublik } from "@/layanan/cari";
import { loadPage } from "@/lib/blocks/load";
import type { DatasetRowData } from "@/lib/charts/types";
import { DOSEN_DATASET_KEY, rowToDosen } from "@/lib/dosen";
import { getMenuTree } from "@/lib/menu";
import { getPengaturan } from "@/lib/pengaturan";
import { prisma } from "@/lib/prisma";

// API untuk dashboard publik (tanpa login): halaman, menu sidebar, identitas kampus, profil dosen.

export const publik = new Hono();

/** Halaman dashboard lengkap dengan hasil grafik & tabelnya. `path` mis. "/tridharma/mitra". */
publik.get("/halaman", async (c) => {
  const page = await loadPage(c.req.query("path") || "/");
  return page ? c.json(page) : c.json({ error: "Halaman tidak ditemukan." }, 404);
});

publik.get("/menu", async (c) => c.json(await getMenuTree()));

/** Pencarian halaman, menu, dan grafik untuk kotak "Cari" di dashboard publik. `q` minimal 2 huruf. */
publik.get("/cari", async (c) => c.json(await cariPublik(c.req.query("q") ?? "")));

publik.get("/pengaturan", async (c) => c.json(await getPengaturan()));

/** Profil dosen dari dataset "Data Dosen" (menu Data di panel admin). */
publik.get("/dosen/:nidn", async (c) => {
  const row = await prisma.datasetRow.findFirst({
    where: { dataset: { key: DOSEN_DATASET_KEY }, data: { path: ["nidn"], equals: c.req.param("nidn") } },
  });
  return row ? c.json(rowToDosen(row.data as DatasetRowData)) : c.json({ error: "Dosen tidak ditemukan." }, 404);
});
