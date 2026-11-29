import "server-only";
import { cache } from "react";
import { apiGet } from "@/lib/api";
import { PENGATURAN_AWAL, type PengaturanInstitusi } from "@/lib/pengaturan-shared";

/** Pengaturan institusi dari backend; di-cache per request. */
export const getPengaturan = cache(async (): Promise<PengaturanInstitusi> => {
  try {
    return { ...PENGATURAN_AWAL, ...(await apiGet<Partial<PengaturanInstitusi>>("/publik/pengaturan")) };
  } catch (error) {
    // Situs tetap tampil dengan identitas bawaan walau backend sedang tidak bisa dihubungi.
    console.error("Gagal memuat pengaturan:", error);
    return PENGATURAN_AWAL;
  }
});
