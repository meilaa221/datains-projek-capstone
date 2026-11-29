"use server";

import { revalidatePath } from "next/cache";
import type { Pengguna, PenggunaInput } from "@/components/superadmin/pengguna/data";
import { apiKirim, seg } from "@/lib/api";

type Hasil = { error: string } | { pengguna: Pengguna[]; pesan: string };

function refresh() {
  revalidatePath("/superadmin/pengguna");
  revalidatePath("/superadmin/beranda");
}

export async function tambahPengguna(input: PenggunaInput): Promise<Hasil> {
  const hasil = await apiKirim<Hasil>("POST", "/admin/pengguna", input);
  refresh();
  return hasil;
}

export async function ubahPengguna(id: string, input: PenggunaInput): Promise<Hasil> {
  const hasil = await apiKirim<Hasil>("PUT", `/admin/pengguna/${seg(id)}`, input);
  refresh();
  return hasil;
}

export async function hapusPengguna(id: string): Promise<Hasil> {
  const hasil = await apiKirim<Hasil>("DELETE", `/admin/pengguna/${seg(id)}`);
  refresh();
  return hasil;
}
