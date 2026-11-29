import { prisma } from "@/lib/prisma";
import { PENGATURAN_AWAL, type PengaturanInstitusi } from "@/lib/pengaturan-shared";

const KUNCI = "institusi";

/** Pengaturan institusi tersimpan, dilengkapi nilai bawaan untuk field yang belum pernah diisi. */
export async function getPengaturan(): Promise<PengaturanInstitusi> {
  try {
    const row = await prisma.pengaturan.findUnique({ where: { kunci: KUNCI } });
    const tersimpan = row?.nilai && typeof row.nilai === "object" && !Array.isArray(row.nilai) ? row.nilai : {};
    return { ...PENGATURAN_AWAL, ...(tersimpan as Partial<PengaturanInstitusi>) };
  } catch (error) {
    // Situs tetap tampil dengan identitas bawaan walau database sedang tidak bisa dihubungi.
    console.error("Gagal memuat pengaturan:", error);
    return PENGATURAN_AWAL;
  }
}

export async function simpanPengaturanDb(nilai: PengaturanInstitusi) {
  const json = { ...nilai };
  await prisma.pengaturan.upsert({ where: { kunci: KUNCI }, create: { kunci: KUNCI, nilai: json }, update: { nilai: json } });
}

/** true bila admin sudah pernah menyimpan pengaturan (dipakai checklist Panduan Memulai). */
export async function pengaturanSudahDiisi() {
  return (await prisma.pengaturan.count({ where: { kunci: KUNCI } })) > 0;
}
