import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { requireSesi } from "@/lib/auth";
import { buatCsvExcel, namaFileCsv } from "@/lib/csv";
import { toLogAktivitas, whereLog } from "@/lib/log";
import { prisma } from "@/lib/prisma";
import { parseFilterLog } from "@/shared/log-aktifitas";
import * as asisten from "@/layanan/asisten";
import * as data from "@/layanan/data";
import * as grafik from "@/layanan/grafik";
import * as halaman from "@/layanan/halaman";
import * as impor from "@/layanan/impor";
import * as menu from "@/layanan/menu";
import * as panel from "@/layanan/panel";
import * as pengaturan from "@/layanan/pengaturan";
import * as pengguna from "@/layanan/pengguna";
import * as sumber from "@/layanan/sumber-data";
import { bacaFileTabel } from "@/layanan/tabel";

// API panel admin. Semua rute butuh token sesi (header Authorization: Bearer <token>); hak akses
// per peran diperiksa di setiap fungsi layanan, sama seperti server action sebelumnya.
// Fungsi layanan yang tidak mengembalikan apa pun dibalas `null`.

type Body = Record<string, unknown>;
const json = async (c: { req: { json: () => Promise<unknown> } }) => ((await c.req.json().catch(() => ({}))) ?? {}) as Body;
const teks = (value: unknown) => (typeof value === "string" ? value : value == null ? "" : String(value));
const teksAtauNull = (value: unknown) => (typeof value === "string" && value ? value : null);
const daftar = (value: unknown) => (Array.isArray(value) ? value.map(String) : []);
const arah = (value: unknown): "up" | "down" => (value === "up" ? "up" : "down");

// Unggahan CSV/Excel maks. 10 MB + overhead multipart (sama dengan batas server action sebelumnya).
const batasUnggah = bodyLimit({ maxSize: 11 * 1024 * 1024, onError: (c) => c.json({ error: "Ukuran file maksimal 10 MB." }, 413) });

export const admin = new Hono();

// ---------------- Data untuk halaman panel ----------------

admin.get("/beranda", async (c) => c.json(await panel.dataBeranda()));

admin.get("/data", async (c) => c.json(await panel.daftarDataset()));
admin.get("/data/:id", async (c) => {
  const hasil = await panel.datasetUntukEdit(c.req.param("id"));
  return hasil ? c.json(hasil) : c.json({ error: "Dataset tidak ditemukan." }, 404);
});
admin.get("/data/:id/ekspor", async (c) => {
  const dataset = await panel.datasetUntukEkspor(c.req.param("id"));
  if (!dataset) return c.json({ error: "Dataset tidak ditemukan." }, 404);
  // Angka ditulis gaya Indonesia agar Excel berbahasa Indonesia membacanya sebagai angka.
  const format = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 6, useGrouping: false });
  const csv = buatCsvExcel([
    dataset.kolom.map((column) => column.label),
    ...dataset.rows.map((row) => dataset.kolom.map((column) => (typeof row[column.key] === "number" ? format.format(row[column.key] as number) : row[column.key]))),
  ]);
  return c.body(csv, 200, {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="${namaFileCsv(dataset.nama, "dataset")}"`,
    "Cache-Control": "no-store",
  });
});
admin.post("/data", async (c) => c.json(await data.createDataset(teks((await json(c)).nama))));
admin.put("/data/:id", async (c) => c.json(await data.saveDataset(c.req.param("id"), (await json(c)) as unknown as data.DatasetInput)));
admin.delete("/data/:id", async (c) => c.json(await data.deleteDataset(c.req.param("id"))));

admin.post("/impor/pratinjau", batasUnggah, async (c) => c.json(await impor.pratinjauFile(await c.req.formData())));
admin.post("/impor", batasUnggah, async (c) => c.json(await impor.imporFile(await c.req.formData())));

// ---------------- Grafik & folder grafik ----------------

admin.get("/grafik", async (c) => c.json(await panel.daftarGrafik()));
admin.get("/grafik/pembuat", async (c) => {
  const hasil = await panel.pembuatGrafik(c.req.query("id") || null);
  return hasil ? c.json(hasil) : c.json({ error: "Grafik tidak ditemukan." }, 404);
});
admin.post("/grafik", async (c) => {
  const body = await json(c);
  return c.json(await grafik.saveChart(teksAtauNull(body.chartId), teks(body.datasetId), body.config as never, body.folderId === undefined ? undefined : teksAtauNull(body.folderId)));
});
admin.delete("/grafik/:id", async (c) => c.json((await grafik.deleteChart(c.req.param("id"))) ?? null));
admin.post("/grafik/pindah", async (c) => {
  const body = await json(c);
  return c.json(await grafik.pindahGrafik(daftar(body.chartIds), teksAtauNull(body.folderId)));
});
admin.post("/grafik/salin", async (c) => {
  const body = await json(c);
  return c.json(await grafik.salinGrafik(daftar(body.chartIds), teksAtauNull(body.folderId)));
});
admin.post("/folder", async (c) => c.json(await grafik.buatFolder(teks((await json(c)).nama))));
admin.patch("/folder/:id", async (c) => c.json(await grafik.ubahNamaFolder(c.req.param("id"), teks((await json(c)).nama))));
admin.delete("/folder/:id", async (c) => c.json(await grafik.hapusFolder(c.req.param("id"))));

// ---------------- Halaman dashboard & blok ----------------

admin.get("/halaman", async (c) => c.json(await panel.daftarHalaman()));
admin.get("/halaman/:id", async (c) => {
  const hasil = await panel.editorHalaman(c.req.param("id"));
  return hasil ? c.json(hasil) : c.json({ error: "Halaman tidak ditemukan." }, 404);
});
admin.post("/halaman", async (c) => {
  const body = await json(c);
  return c.json(await halaman.createPage(teks(body.judul), teks(body.path)));
});
admin.put("/halaman/:id", async (c) => {
  const body = await json(c);
  return c.json(await halaman.updatePage(c.req.param("id"), teks(body.judul), teks(body.path)));
});
admin.delete("/halaman/:id", async (c) => c.json((await halaman.deletePage(c.req.param("id"))) ?? null));
admin.post("/halaman/:id/blok", async (c) => {
  const body = await json(c);
  return c.json(await halaman.addBlock(c.req.param("id"), teks(body.tipe), (body.options ?? {}) as Parameters<typeof halaman.addBlock>[2]));
});
admin.put("/halaman/:id/urutan", async (c) => c.json(await halaman.reorderBlocks(c.req.param("id"), daftar((await json(c)).ids))));
admin.put("/blok/:id", async (c) => {
  const body = await json(c);
  return c.json(await halaman.updateBlock(c.req.param("id"), teks(body.lebar), body.props, body.tampilan));
});
admin.post("/blok/:id/pindah", async (c) => c.json((await halaman.moveBlock(c.req.param("id"), arah((await json(c)).arah))) ?? null));
admin.post("/blok/:id/duplikat", async (c) => c.json((await halaman.duplicateBlock(c.req.param("id"))) ?? null));
admin.delete("/blok/:id", async (c) => c.json((await halaman.deleteBlock(c.req.param("id"))) ?? null));
admin.post("/tabel/baca-file", batasUnggah, async (c) => c.json(await bacaFileTabel(await c.req.formData())));

// ---------------- Menu navigasi (sidebar situs publik) ----------------

admin.get("/menu", async (c) => c.json(await panel.menuDanHalaman()));
admin.post("/menu", async (c) => {
  const body = await json(c);
  return c.json(await menu.createMenuItem(teksAtauNull(body.parentId), teks(body.label), teks(body.path)));
});
admin.put("/menu/:id", async (c) => {
  const body = await json(c);
  return c.json(await menu.updateMenuItem(c.req.param("id"), teks(body.label), teks(body.ikon), teks(body.path)));
});
admin.post("/menu/:id/pindah", async (c) => c.json((await menu.moveMenuItem(c.req.param("id"), arah((await json(c)).arah))) ?? null));
admin.post("/menu/:id/induk", async (c) => c.json(await menu.pindahIndukMenu(c.req.param("id"), teksAtauNull((await json(c)).parentId))));
admin.delete("/menu/:id", async (c) => c.json((await menu.deleteMenuItem(c.req.param("id"))) ?? null));

// ---------------- Pengaturan, pengguna, log ----------------

admin.put("/pengaturan", async (c) => c.json(await pengaturan.simpanPengaturan((await json(c)) as never)));

admin.get("/pengguna", async (c) => c.json(await panel.halamanPengguna()));
admin.post("/pengguna", async (c) => c.json(await pengguna.tambahPengguna((await json(c)) as never)));
admin.put("/pengguna/:id", async (c) => c.json(await pengguna.ubahPengguna(c.req.param("id"), (await json(c)) as never)));
admin.delete("/pengguna/:id", async (c) => c.json(await pengguna.hapusPengguna(c.req.param("id"))));

admin.get("/log", async (c) => c.json(await panel.halamanLog(parseFilterLog(c.req.query()))));
admin.get("/log/ekspor", async (c) => {
  await requireSesi(["SUPERADMIN"]);
  const filter = parseFilterLog(c.req.query());
  const rows = await prisma.logAktivitas.findMany({ where: whereLog(filter), orderBy: { waktu: "desc" }, take: 50_000 });
  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const header = ["Waktu", "Nama", "Email", "Peran", "Aktivitas", "Objek", "Jenis", "Status", "Alamat IP"];
  const lines = rows
    .map(toLogAktivitas)
    .map((row) => [row.waktu, row.nama, row.email, row.peran, row.aktivitas, row.objek, row.jenisObjek, row.berhasil ? "Berhasil" : "Gagal", row.alamatIp]);
  // BOM agar Excel membaca karakter UTF-8 dengan benar.
  const csv = "﻿" + [header, ...lines].map((line) => line.map(escape).join(",")).join("\r\n");
  return c.body(csv, 200, {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="log-aktifitas-${new Date().toISOString().slice(0, 10)}.csv"`,
    "Cache-Control": "no-store",
  });
});

// ---------------- Sumber data ----------------

admin.get("/sumber-data", async (c) => c.json(await panel.halamanSumberData()));
admin.post("/sumber-data", async (c) => c.json(await sumber.tambahSumber((await json(c)) as never)));
admin.post("/sumber-data/uji-draf", async (c) => {
  const body = await json(c);
  return c.json(await sumber.ujiDraf(body.input as never, teksAtauNull(body.id) ?? undefined));
});
admin.post("/sumber-data/uji-semua", async (c) => c.json(await sumber.ujiSemuaSumber()));
admin.put("/sumber-data/:id", async (c) => c.json(await sumber.ubahSumber(c.req.param("id"), (await json(c)) as never)));
admin.delete("/sumber-data/:id", async (c) => c.json(await sumber.hapusSumber(c.req.param("id"))));
admin.post("/sumber-data/:id/uji", async (c) => c.json(await sumber.ujiKoneksi(c.req.param("id"))));
admin.post("/sumber-data/:id/sinkron", async (c) => c.json(await sumber.sinkronkanSekarang(c.req.param("id"))));
admin.post("/sumber-data/:id/pratinjau", async (c) => c.json(await sumber.pratinjau(c.req.param("id"), teks((await json(c)).sql))));
admin.post("/sumber-data/:id/template-pddikti", async (c) => c.json(await sumber.pasangTemplate(c.req.param("id"))));
admin.post("/sumber-data/:id/dataset", async (c) => {
  const body = await json(c);
  return c.json(await sumber.tambahDataset(c.req.param("id"), teks(body.nama), teks(body.sql), (body.rancangan ?? null) as never));
});
admin.get("/sumber-data/:id/tabel", async (c) => c.json(await sumber.lihatDaftarTabel(c.req.param("id"))));
admin.get("/sumber-data/:id/tabel/isi", async (c) => c.json(await sumber.lihatIsiTabel(c.req.param("id"), c.req.query("tabel") ?? "")));
admin.get("/sumber-data/:id/tabel/nilai", async (c) =>
  c.json(await sumber.lihatNilaiKolom(c.req.param("id"), c.req.query("tabel") ?? "", c.req.query("kolom") ?? "")),
);
admin.post("/sumber-data/:id/pratinjau-rancangan", async (c) => c.json(await sumber.pratinjauDariRancangan(c.req.param("id"), (await json(c)).rancangan as never)));
admin.put("/query/:id", async (c) => {
  const body = await json(c);
  return c.json(await sumber.ubahQueryDataset(c.req.param("id"), teks(body.sql), (body.rancangan ?? null) as never, body.nama === undefined ? undefined : teks(body.nama)));
});
admin.delete("/query/:id", async (c) => c.json(await sumber.hapusDatasetSumber(c.req.param("id"))));
admin.post("/query/:id/lepas", async (c) => c.json(await sumber.lepasDataset(c.req.param("id"))));

// ---------------- Asisten Datains ----------------

admin.get("/asisten", async (c) => c.json(await asisten.info()));
admin.post("/asisten/tanya", async (c) => c.json(await asisten.tanya(teks((await json(c)).pertanyaan))));
admin.post("/asisten/terapkan", async (c) => c.json(await asisten.terapkan((await json(c)) as never)));
admin.post("/asisten/uji-sql", async (c) => {
  const body = await json(c);
  return c.json(await asisten.ujiSql(teks(body.sumberId), teks(body.sql)));
});
