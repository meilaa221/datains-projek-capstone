import { prisma } from "@/lib/prisma";
import type { HasilCari } from "@/shared/cari";

// Pencarian situs publik (kotak "Cari" di bilah atas dashboard): judul/alamat halaman, nama menu,
// dan judul grafik. Grafik diarahkan ke halaman tempat grafik itu dipasang. Tanpa login.

const MAKS_HASIL = 12;

const normal = (teks: string) =>
  teks
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

/** Skor sederhana: cocok di awal kata lebih tinggi dari cocok di tengah. */
function skor(teks: string, kata: string[]): number {
  const isi = normal(teks);
  let total = 0;
  for (const bagian of kata) {
    const posisi = isi.indexOf(bagian);
    if (posisi < 0) return 0;
    total += posisi === 0 ? 3 : /\s/.test(isi[posisi - 1] ?? "") ? 2 : 1;
  }
  return total;
}

export async function cariPublik(q: string): Promise<HasilCari[]> {
  const kata = normal(q.trim().slice(0, 80))
    .split(/\s+/)
    .filter((bagian) => bagian.length >= 2);
  if (!kata.length) return [];

  const [pages, menu, charts, blocks] = await Promise.all([
    prisma.page.findMany({ select: { path: true, judul: true } }),
    prisma.menuItem.findMany({ where: { path: { not: null } }, select: { label: true, path: true, parent: { select: { label: true } } } }),
    prisma.chart.findMany({ select: { id: true, judul: true, deskripsi: true } }),
    prisma.block.findMany({ where: { tipe: "grafik" }, select: { props: true, page: { select: { path: true, judul: true } } } }),
  ]);

  const judulHalaman = new Map(pages.map((page) => [page.path, page.judul]));
  const hasil = new Map<string, HasilCari & { skor: number }>();
  const tambah = (item: HasilCari, nilai: number) => {
    if (nilai <= 0 || !judulHalaman.has(item.path)) return;
    // Halaman & menu yang menuju alamat sama digabung jadi satu hasil (yang skornya tertinggi).
    const kunci = item.jenis === "grafik" ? `g|${item.path}|${item.judul}` : `p|${item.path}`;
    const lama = hasil.get(kunci);
    if (!lama || lama.skor < nilai) hasil.set(kunci, { ...item, skor: nilai });
  };

  // Cocok di judul bernilai dua kali lipat dibanding hanya cocok di alamat.
  for (const page of pages) {
    const nilai = skor(page.judul, kata) * 2 || skor(page.path.replace(/[/-]/g, " "), kata);
    tambah({ jenis: "halaman", judul: page.judul, path: page.path, konteks: page.path }, nilai ? nilai + 1 : 0);
  }
  for (const item of menu) {
    if (!item.path) continue;
    const nilai = skor(item.label, kata) * 2;
    tambah({ jenis: "menu", judul: item.label, path: item.path, konteks: item.parent ? `Menu ${item.parent.label}` : "Menu utama" }, nilai);
  }

  // Grafik → halaman tempat grafik dipasang (blok "grafik" menyimpan chartId di props).
  const halamanGrafik = new Map<string, { path: string; judul: string }[]>();
  for (const block of blocks) {
    const chartId = (block.props as { chartId?: unknown } | null)?.chartId;
    if (typeof chartId !== "string") continue;
    const daftar = halamanGrafik.get(chartId) ?? [];
    daftar.push(block.page);
    halamanGrafik.set(chartId, daftar);
  }
  for (const chart of charts) {
    const nilai = skor(`${chart.judul} ${chart.deskripsi}`, kata);
    for (const page of halamanGrafik.get(chart.id) ?? []) tambah({ jenis: "grafik", judul: chart.judul, path: page.path, konteks: `di halaman ${page.judul}` }, nilai);
  }

  return [...hasil.values()]
    .sort((a, b) => b.skor - a.skor || a.judul.localeCompare(b.judul, "id"))
    .slice(0, MAKS_HASIL)
    .map(({ skor: _skor, ...item }) => item);
}
