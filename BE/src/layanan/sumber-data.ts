import { Prisma } from "@/generated/prisma/client";
import type { Rancangan } from "@/shared/rancangan";
import {
  INTERVAL_SINKRON,
  TIPE_DATABASE,
  TIPE_DIDUKUNG,
  type Koneksi,
  type KoneksiInput,
} from "@/shared/sumber-data";
import { deleteDataset } from "@/layanan/data";
import { uniqueDatasetKey } from "@/lib/charts/dataset-key";
import { prisma } from "@/lib/prisma";
import { catat } from "@/lib/audit";
import { requireSuperadmin } from "@/lib/require-admin";
import { decryptSecret, encryptSecret } from "@/lib/sumber-data/crypto";
import { jelajahDaftarTabel, jelajahInfoTabel, jelajahNilaiUnik, pratinjauRancangan, sqlDariRancangan } from "@/lib/sumber-data/jelajah";
import { listKoneksi } from "@/lib/sumber-data/queries";
import { pasangTemplatePddikti } from "@/lib/sumber-data/template-pddikti";
import { pratinjauQuery, sinkronSatuQuery, sinkronSumber, ujiKonfigurasi, ujiSumber, validasiQuery, type HasilUji } from "@/lib/sumber-data/sinkron";

type Hasil = { error: string } | { koneksi: Koneksi[]; pesan: string; ok: boolean };

async function selesai(pesan: string, ok = true): Promise<Hasil> {
  return { koneksi: await listKoneksi(), pesan, ok };
}

type DataSumber = Omit<KoneksiInput, "password" | "port"> & { port: number };

function bersihkanInput(input: KoneksiInput): { error: string } | { data: DataSumber } {
  const nama = String(input?.nama ?? "").trim().slice(0, 80);
  const host = String(input?.host ?? "").trim().slice(0, 255);
  const port = Number(input?.port);
  if (!nama) return { error: "Nama sistem wajib diisi." };
  if (!host || /\s/.test(host)) return { error: "Host/endpoint wajib diisi dan tidak boleh mengandung spasi." };
  if (!Number.isInteger(port) || port < 1 || port > 65535) return { error: "Port harus angka 1–65535." };
  if (!(TIPE_DATABASE as readonly string[]).includes(input.tipe)) return { error: "Tipe database tidak dikenal." };
  if (!(INTERVAL_SINKRON as readonly string[]).includes(input.interval)) return { error: "Interval sinkronisasi tidak dikenal." };
  return {
    data: {
      nama,
      tipe: input.tipe,
      host,
      port,
      database: String(input.database ?? "").trim().slice(0, 128),
      skema: String(input.skema ?? "").trim().slice(0, 128),
      deskripsi: String(input.deskripsi ?? "").trim().slice(0, 300),
      username: String(input.username ?? "").trim().slice(0, 128),
      ssl: Boolean(input.ssl),
      aktif: Boolean(input.aktif),
      interval: input.interval,
      sinkronOtomatis: Boolean(input.sinkronOtomatis),
      notifikasiGangguan: Boolean(input.notifikasiGangguan),
    },
  };
}

export async function tambahSumber(input: KoneksiInput): Promise<Hasil> {
  const sesi = await requireSuperadmin();
  const bersih = bersihkanInput(input);
  if ("error" in bersih) return bersih;
  const password = String(input.password ?? "").slice(0, 512);
  const sumber = await prisma.sumberData.create({
    data: { ...bersih.data, passwordEnc: encryptSecret(password), status: bersih.data.aktif ? "GANGGUAN" : "NONAKTIF" },
  });

  await catat("Menambah sumber data", { objek: sumber.nama, jenis: "data", sesi });

  if (!TIPE_DIDUKUNG.includes(sumber.tipe)) {
    await prisma.sumberData.update({ where: { id: sumber.id }, data: { pesanStatus: "Konektor untuk tipe ini belum tersedia." } });
    return selesai(`${sumber.nama} disimpan. Konektor ${sumber.tipe} belum tersedia, jadi belum bisa diuji.`, false);
  }
  const uji = await ujiSumber(sumber.id);
  return selesai(uji.ok ? `${sumber.nama} tersimpan dan terhubung. Tambahkan dataset untuk mulai menarik data.` : `${sumber.nama} tersimpan, tetapi uji koneksi gagal: ${uji.pesan}`, uji.ok);
}

export async function ubahSumber(id: string, input: KoneksiInput): Promise<Hasil> {
  const sesi = await requireSuperadmin();
  const bersih = bersihkanInput(input);
  if ("error" in bersih) return bersih;
  const lama = await prisma.sumberData.findUnique({ where: { id } });
  if (!lama) return { error: "Sumber data tidak ditemukan." };

  const password = String(input.password ?? "").slice(0, 512);
  const koneksiBerubah = (["tipe", "host", "port", "database", "skema", "username", "ssl"] as const).some((key) => lama[key] !== bersih.data[key]) || password !== "";
  await prisma.sumberData.update({
    where: { id },
    data: {
      ...bersih.data,
      ...(password ? { passwordEnc: encryptSecret(password) } : {}),
      ...(!bersih.data.aktif ? { status: "NONAKTIF" } : lama.status === "NONAKTIF" ? { status: "GANGGUAN" } : {}),
    },
  });

  await catat("Mengubah sumber data", { objek: bersih.data.nama, jenis: "data", sesi });

  // Status lama tidak berlaku lagi bila detail koneksi diganti, jadi langsung diuji ulang.
  if ((koneksiBerubah || (bersih.data.aktif && !lama.aktif)) && TIPE_DIDUKUNG.includes(bersih.data.tipe)) {
    const uji = await ujiSumber(id);
    return selesai(uji.ok ? "Perubahan disimpan dan koneksi berhasil diuji." : `Perubahan disimpan, tetapi uji koneksi gagal: ${uji.pesan}`, uji.ok);
  }
  return selesai("Perubahan berhasil disimpan.");
}

export async function hapusSumber(id: string): Promise<Hasil> {
  const sesi = await requireSuperadmin();
  // Dataset hasil sinkron tetap ada (jadi dataset biasa) supaya grafik yang memakainya tidak rusak.
  const dihapus = await prisma.sumberData.delete({ where: { id } }).catch(() => null);
  if (dihapus) await catat("Menghapus sumber data", { objek: dihapus.nama, jenis: "data", sesi });
  return selesai("Sumber data dihapus. Dataset yang pernah disinkronkan tetap tersimpan di menu Data.");
}

export async function ujiKoneksi(id: string): Promise<Hasil> {
  const sesi = await requireSuperadmin();
  const sumber = await prisma.sumberData.findUnique({ where: { id } });
  if (!sumber) return { error: "Sumber data tidak ditemukan." };
  const uji = await ujiSumber(id);
  await catat("Menguji koneksi sumber data", { objek: sumber.nama, jenis: "data", berhasil: uji.ok, sesi });
  return selesai(uji.pesan, uji.ok);
}

/** Uji isian form yang belum disimpan. Password kosong berarti memakai password tersimpan. */
export async function ujiDraf(input: KoneksiInput, id?: string): Promise<HasilUji> {
  await requireSuperadmin();
  const bersih = bersihkanInput(input);
  if ("error" in bersih) return { ok: false, pesan: bersih.error };
  let password = String(input.password ?? "");
  if (!password && id) {
    const sumber = await prisma.sumberData.findUnique({ where: { id }, select: { passwordEnc: true } });
    try {
      password = decryptSecret(sumber?.passwordEnc ?? "");
    } catch (error) {
      return { ok: false, pesan: (error as Error).message };
    }
  }
  return ujiKonfigurasi(bersih.data.tipe, { ...bersih.data, password });
}

export async function sinkronkanSekarang(id: string): Promise<Hasil> {
  const sesi = await requireSuperadmin();
  const sumber = await prisma.sumberData.findUnique({ where: { id } });
  if (!sumber) return { error: "Sumber data tidak ditemukan." };
  if (!TIPE_DIDUKUNG.includes(sumber.tipe)) return { error: "Konektor untuk tipe ini belum tersedia." };
  const hasil = await sinkronSumber(id);
  await catat("Sinkronisasi manual", { objek: sumber.nama, jenis: "data", berhasil: hasil.ok, sesi });
  return selesai(hasil.pesan, hasil.ok);
}

export async function pratinjau(id: string, sql: string) {
  await requireSuperadmin();
  return pratinjauQuery(id, String(sql ?? ""));
}

/**
 * Query dari rancangan (pembuat dataset tanpa SQL) dibangkitkan ulang di server dari katalog database,
 * jadi SQL dari browser tidak pernah dipercaya begitu saja.
 */
async function queryDari(
  sumberId: string,
  tipe: Parameters<typeof validasiQuery>[0],
  sqlInput: string,
  rancangan?: Rancangan | null,
): Promise<{ error: string } | { query: string; rancangan: Rancangan | null }> {
  let sql = String(sqlInput ?? "");
  let rancanganBersih: Rancangan | null = null;
  if (rancangan) {
    const hasil = await sqlDariRancangan(sumberId, rancangan);
    if ("error" in hasil) return { error: hasil.error };
    sql = hasil.sql;
    rancanganBersih = hasil.rancangan;
  }
  const valid = validasiQuery(tipe, sql);
  if ("error" in valid) return valid;
  return { query: valid.query, rancangan: rancanganBersih };
}

export async function tambahDataset(sumberId: string, namaInput: string, sqlInput: string, rancangan?: Rancangan | null): Promise<Hasil> {
  const sesi = await requireSuperadmin();
  const nama = String(namaInput ?? "").trim().slice(0, 120);
  if (!nama) return { error: "Nama dataset wajib diisi." };
  const sumber = await prisma.sumberData.findUnique({ where: { id: sumberId } });
  if (!sumber) return { error: "Sumber data tidak ditemukan." };
  const valid = await queryDari(sumberId, sumber.tipe, sqlInput, rancangan);
  if ("error" in valid) return valid;

  const dataset = await prisma.dataset.create({
    data: {
      key: await uniqueDatasetKey(nama),
      nama,
      deskripsi: `Disinkronkan dari ${sumber.nama}.`,
      kolom: [],
      sumberQuery: {
        create: { sumberId, query: valid.query, rancangan: valid.rancangan ? (valid.rancangan as unknown as Prisma.InputJsonObject) : Prisma.DbNull },
      },
    },
    include: { sumberQuery: true },
  });
  const galat = await sinkronSatuQuery(dataset.sumberQuery!.id);
  if (galat) {
    // Dataset yang belum pernah berhasil terisi tidak ada gunanya disimpan.
    await prisma.dataset.delete({ where: { id: dataset.id } });
    return { error: galat };
  }
  await catat("Menambah dataset dari sumber data", { objek: `${nama} (${sumber.nama})`, jenis: "data", sesi });
  return selesai(`Dataset "${nama}" dibuat dan terisi. Dataset ini sekarang bisa dipakai di Pembuat Grafik.`);
}

export async function ubahQueryDataset(queryId: string, sqlInput: string, rancangan?: Rancangan | null, namaInput?: string): Promise<Hasil> {
  const sesi = await requireSuperadmin();
  const lama = await prisma.sumberQuery.findUnique({ where: { id: queryId }, include: { sumber: { select: { tipe: true } }, dataset: { select: { id: true, nama: true } } } });
  if (!lama) return { error: "Dataset tidak ditemukan." };
  const nama = namaInput === undefined ? lama.dataset.nama : String(namaInput).trim().slice(0, 120);
  if (!nama) return { error: "Nama dataset wajib diisi." };
  const valid = await queryDari(lama.sumberId, lama.sumber.tipe, sqlInput, rancangan);
  if ("error" in valid) return valid;

  const rancanganJson = (r: unknown) => (r ? (r as Prisma.InputJsonObject) : Prisma.DbNull);
  await prisma.sumberQuery.update({ where: { id: queryId }, data: { query: valid.query, rancangan: rancanganJson(valid.rancangan) } });
  const galat = await sinkronSatuQuery(queryId);
  if (galat) {
    await prisma.sumberQuery.update({ where: { id: queryId }, data: { query: lama.query, rancangan: rancanganJson(lama.rancangan), pesanError: lama.pesanError } });
    return { error: `Query tidak disimpan: ${galat}` };
  }
  // Kunci dataset tetap (dipakai grafik & tautan); yang berubah hanya nama tampilannya.
  if (nama !== lama.dataset.nama) await prisma.dataset.update({ where: { id: lama.dataset.id }, data: { nama } });
  await catat("Mengubah query dataset", { objek: nama === lama.dataset.nama ? nama : `${lama.dataset.nama} → ${nama}`, jenis: "data", sesi });
  return selesai(nama === lama.dataset.nama ? "Query diperbarui dan dataset sudah disinkronkan ulang." : `Dataset diganti nama menjadi "${nama}", query diperbarui, dan data sudah disinkronkan ulang.`);
}

/**
 * Menghapus dataset hasil sinkron beserta isinya (juga hilang dari menu Data). Ditolak bila masih dipakai
 * grafik atau tabel halaman — aturannya sama dengan tombol hapus di menu Data.
 */
export async function hapusDatasetSumber(queryId: string): Promise<Hasil> {
  await requireSuperadmin();
  const query = await prisma.sumberQuery.findUnique({ where: { id: queryId }, select: { datasetId: true, dataset: { select: { nama: true } } } });
  if (!query) return selesai("Dataset sudah tidak ada.");
  const hasil = await deleteDataset(query.datasetId);
  if (hasil.error) return { error: hasil.error };
  return selesai(`Dataset "${query.dataset.nama}" dan isinya dihapus.`);
}

export async function lepasDataset(queryId: string): Promise<Hasil> {
  const sesi = await requireSuperadmin();
  const dilepas = await prisma.sumberQuery.delete({ where: { id: queryId }, include: { dataset: { select: { nama: true } } } }).catch(() => null);
  if (dilepas) await catat("Melepas dataset dari sumber data", { objek: dilepas.dataset.nama, jenis: "data", sesi });
  return selesai("Dataset dilepas dari sumber ini. Datanya tetap ada di menu Data dan tidak lagi disinkronkan.");
}

export async function pasangTemplate(sumberId: string): Promise<{ error: string } | { koneksi: Koneksi[]; path: string; dibuat: string[]; dilewati: string[] }> {
  const sesi = await requireSuperadmin();
  const hasil = await pasangTemplatePddikti(sumberId);
  if ("error" in hasil) return hasil;
  await catat("Memasang template Statistik PDDikti", { objek: hasil.path, jenis: "halaman", sesi });
  return { koneksi: await listKoneksi(), ...hasil };
}

/** Uji koneksi semua sumber aktif yang konektornya tersedia (tombol "Cek Ulang Semua" di Beranda). */
export async function ujiSemuaSumber(): Promise<{ diuji: number; gagal: number }> {
  const sesi = await requireSuperadmin();
  const sumber = await prisma.sumberData.findMany({ where: { aktif: true, tipe: { in: [...TIPE_DIDUKUNG] } }, select: { id: true } });
  const hasil = await Promise.all(sumber.map((item) => ujiSumber(item.id)));
  const gagal = hasil.filter((item) => !item.ok).length;
  await catat("Menguji ulang semua sumber data", { objek: `${sumber.length} sumber, ${gagal} gagal`, jenis: "data", berhasil: gagal === 0, sesi });
  return { diuji: sumber.length, gagal };
}

// ---------------- Penjelajah database (pembuat dataset tanpa SQL) ----------------

export async function lihatDaftarTabel(sumberId: string) {
  await requireSuperadmin();
  return jelajahDaftarTabel(String(sumberId));
}

export async function lihatIsiTabel(sumberId: string, tabel: string) {
  await requireSuperadmin();
  return jelajahInfoTabel(String(sumberId), String(tabel));
}

export async function lihatNilaiKolom(sumberId: string, tabel: string, kolom: string) {
  await requireSuperadmin();
  return jelajahNilaiUnik(String(sumberId), String(tabel), String(kolom));
}

export async function pratinjauDariRancangan(sumberId: string, rancangan: Rancangan) {
  await requireSuperadmin();
  return pratinjauRancangan(String(sumberId), rancangan);
}
