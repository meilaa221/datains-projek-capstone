import "server-only";
import { notFound } from "next/navigation";
import { cache } from "react";
import { apiGet } from "@/lib/api";

export type Peran = "SUPERADMIN" | "EDITOR" | "PIMPINAN";

export interface Sesi {
  /** null untuk akun superadmin cadangan dari .env backend. */
  id: string | null;
  nama: string;
  email: string;
  peran: Peran;
}

export const PERAN_LABEL: Record<Peran, string> = {
  SUPERADMIN: "Superadmin",
  EDITOR: "Editor",
  PIMPINAN: "Pimpinan",
};

/** Pengguna yang sedang login (diperiksa backend), atau null. Di-cache per request. */
export const getSesi = cache(async (): Promise<Sesi | null> => {
  try {
    return await apiGet<Sesi | null>("/auth/sesi");
  } catch {
    return null;
  }
});

/** Untuk halaman panel yang khusus superadmin: peran lain mendapat 404, sama seperti URL yang tidak ada. */
export async function halamanSuperadmin(): Promise<Sesi> {
  const sesi = await getSesi();
  if (sesi?.peran !== "SUPERADMIN") notFound();
  return sesi;
}

/** Untuk halaman penyusun dashboard (grafik, halaman, menu): Pimpinan mendapat 404 karena hanya melihat. */
export async function halamanPengelola(): Promise<Sesi> {
  const sesi = await getSesi();
  if (!sesi || sesi.peran === "PIMPINAN") notFound();
  return sesi;
}
