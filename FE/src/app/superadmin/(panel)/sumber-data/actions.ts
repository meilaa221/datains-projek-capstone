"use server";

import { revalidatePath } from "next/cache";
import type { Koneksi, KoneksiInput } from "@/components/superadmin/sumber-data/data";
import type { KolomJelajah, Rancangan, RelasiJelajah } from "@/components/superadmin/sumber-data/rancangan-shared";
import { apiGet, apiKirim, seg } from "@/lib/api";
import type { DatasetColumn } from "@/lib/charts/types";

type Hasil = { error: string } | { koneksi: Koneksi[]; pesan: string; ok: boolean };

/** Nilai sel hasil query sumber data. */
export type NilaiSel = string | number | boolean | null;
export interface HasilUji {
  ok: boolean;
  pesan: string;
  latensiMs?: number;
}
export type HasilPratinjau = { error: string } | { kolom: DatasetColumn[]; rows: Record<string, NilaiSel>[]; kolomAsli: string[] };
export interface TabelInfo {
  nama: string;
  jenis: "tabel" | "view";
  /** Perkiraan jumlah baris dari statistik database (bisa null/kurang tepat). */
  perkiraanBaris: number | null;
}

function refresh() {
  revalidatePath("/superadmin/sumber-data");
  revalidatePath("/superadmin/data", "layout");
  revalidatePath("/superadmin/grafik", "layout");
  // Grafik & tabel di halaman publik membaca dataset yang baru disinkronkan.
  revalidatePath("/", "layout");
}

async function kirim<T>(method: "POST" | "PUT" | "DELETE", path: string, body?: unknown): Promise<T> {
  const hasil = await apiKirim<T>(method, path, body);
  refresh();
  return hasil;
}

export async function tambahSumber(input: KoneksiInput): Promise<Hasil> {
  return kirim("POST", "/admin/sumber-data", input);
}

export async function ubahSumber(id: string, input: KoneksiInput): Promise<Hasil> {
  return kirim("PUT", `/admin/sumber-data/${seg(id)}`, input);
}

export async function hapusSumber(id: string): Promise<Hasil> {
  return kirim("DELETE", `/admin/sumber-data/${seg(id)}`);
}

export async function ujiKoneksi(id: string): Promise<Hasil> {
  return kirim("POST", `/admin/sumber-data/${seg(id)}/uji`);
}

/** Uji isian form yang belum disimpan. Password kosong berarti memakai password tersimpan. */
export async function ujiDraf(input: KoneksiInput, id?: string): Promise<HasilUji> {
  return apiKirim("POST", "/admin/sumber-data/uji-draf", { input, id });
}

export async function sinkronkanSekarang(id: string): Promise<Hasil> {
  return kirim("POST", `/admin/sumber-data/${seg(id)}/sinkron`);
}

export async function pratinjau(id: string, sql: string): Promise<HasilPratinjau> {
  return apiKirim("POST", `/admin/sumber-data/${seg(id)}/pratinjau`, { sql });
}

/** Query dari rancangan (pembuat dataset tanpa SQL) dibangkitkan ulang di backend dari katalog database. */
export async function tambahDataset(sumberId: string, nama: string, sql: string, rancangan?: Rancangan | null): Promise<Hasil> {
  return kirim("POST", `/admin/sumber-data/${seg(sumberId)}/dataset`, { nama, sql, rancangan: rancangan ?? null });
}

export async function ubahQueryDataset(queryId: string, sql: string, rancangan?: Rancangan | null, nama?: string): Promise<Hasil> {
  return kirim("PUT", `/admin/query/${seg(queryId)}`, { sql, rancangan: rancangan ?? null, nama });
}

/** Menghapus dataset hasil sinkron beserta isinya. Ditolak bila masih dipakai grafik atau tabel halaman. */
export async function hapusDatasetSumber(queryId: string): Promise<Hasil> {
  return kirim("DELETE", `/admin/query/${seg(queryId)}`);
}

export async function lepasDataset(queryId: string): Promise<Hasil> {
  return kirim("POST", `/admin/query/${seg(queryId)}/lepas`);
}

export async function pasangTemplate(sumberId: string): Promise<{ error: string } | { koneksi: Koneksi[]; path: string; dibuat: string[]; dilewati: string[] }> {
  const hasil = await kirim<{ error: string } | { koneksi: Koneksi[]; path: string; dibuat: string[]; dilewati: string[] }>(
    "POST",
    `/admin/sumber-data/${seg(sumberId)}/template-pddikti`,
  );
  revalidatePath("/superadmin/halaman", "layout");
  return hasil;
}

/** Uji koneksi semua sumber aktif yang konektornya tersedia (tombol "Cek Ulang Semua" di Beranda). */
export async function ujiSemuaSumber(): Promise<{ diuji: number; gagal: number }> {
  const hasil = await kirim<{ diuji: number; gagal: number }>("POST", "/admin/sumber-data/uji-semua");
  revalidatePath("/superadmin/beranda");
  return hasil;
}

// ---------------- Penjelajah database (pembuat dataset tanpa SQL) ----------------

export async function lihatDaftarTabel(sumberId: string): Promise<{ error: string } | { tabel: TabelInfo[] }> {
  return apiGet(`/admin/sumber-data/${seg(sumberId)}/tabel`);
}

export async function lihatIsiTabel(
  sumberId: string,
  tabel: string,
): Promise<{ error: string } | { kolom: KolomJelajah[]; contoh: { kolom: string[]; rows: Record<string, NilaiSel>[] }; relasi: RelasiJelajah[] }> {
  return apiGet(`/admin/sumber-data/${seg(sumberId)}/tabel/isi?tabel=${seg(tabel)}`);
}

export async function lihatNilaiKolom(sumberId: string, tabel: string, kolom: string): Promise<{ error: string } | { nilai: string[] }> {
  return apiGet(`/admin/sumber-data/${seg(sumberId)}/tabel/nilai?tabel=${seg(tabel)}&kolom=${seg(kolom)}`);
}

export async function pratinjauDariRancangan(
  sumberId: string,
  rancangan: Rancangan,
): Promise<{ error: string } | { kolom: DatasetColumn[]; rows: Record<string, NilaiSel>[]; kolomAsli: string[]; sql: string }> {
  return apiKirim("POST", `/admin/sumber-data/${seg(sumberId)}/pratinjau-rancangan`, { rancangan });
}
