"use server";

import { revalidatePath } from "next/cache";
import { apiKirim } from "@/lib/api";
import type { DrafGrafik, HasilTerapkan, HasilUjiSql, JawabanAsisten } from "@/lib/asisten-shared";

// Asisten Datains: semua pemahaman, perhitungan, dan penyimpanan dikerjakan backend (/api/admin/asisten/*).

const pesanGalat = (error: unknown) => (error instanceof Error ? error.message : "Terjadi kesalahan.");

export async function tanyaAsisten(pertanyaan: string): Promise<JawabanAsisten | { error: string }> {
  try {
    return await apiKirim<JawabanAsisten | { error: string }>("POST", "/admin/asisten/tanya", { pertanyaan });
  } catch (error) {
    return { error: pesanGalat(error) };
  }
}

/** Simpan grafik dari draf asisten (beserta dataset gabungannya bila ada). */
export async function simpanDrafAsisten(draf: DrafGrafik): Promise<HasilTerapkan> {
  try {
    const hasil = await apiKirim<HasilTerapkan>("POST", "/admin/asisten/terapkan", {
      config: draf.config,
      datasetId: draf.datasetId,
      datasetBaru: draf.datasetBaru,
    });
    if (!("error" in hasil)) {
      revalidatePath("/superadmin/grafik", "layout");
      revalidatePath("/superadmin/data", "layout");
    }
    return hasil;
  } catch (error) {
    return { error: pesanGalat(error) };
  }
}

export async function ujiSqlAsisten(sumberId: string, sql: string): Promise<HasilUjiSql> {
  try {
    return await apiKirim<HasilUjiSql>("POST", "/admin/asisten/uji-sql", { sumberId, sql });
  } catch (error) {
    return { error: pesanGalat(error) };
  }
}
