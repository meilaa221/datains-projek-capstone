import { getSesi, PERAN_LABEL, type Sesi } from "@/lib/auth";
import { konteksSekarang } from "@/lib/konteks";
import { prisma } from "@/lib/prisma";

export const JENIS_OBJEK = ["sistem", "data", "halaman", "menu", "pengguna"] as const;
export type JenisObjek = (typeof JENIS_OBJEK)[number];

function alamatIp() {
  return konteksSekarang().alamatIp.trim().slice(0, 64);
}

/**
 * Catat satu aktivitas ke log audit. Tidak pernah melempar galat: kegagalan mencatat log
 * tidak boleh menggagalkan aksi admin yang sebenarnya.
 */
export async function catat(
  aktivitas: string,
  opsi: { objek?: string; jenis?: JenisObjek; berhasil?: boolean; sesi?: Sesi | null; namaTamu?: string } = {},
) {
  try {
    const sesi = opsi.sesi === undefined ? await getSesi() : opsi.sesi;
    await prisma.logAktivitas.create({
      data: {
        penggunaId: sesi?.id ?? null,
        nama: sesi?.nama ?? opsi.namaTamu ?? "Tidak dikenal",
        email: sesi?.email ?? "",
        peran: sesi ? PERAN_LABEL[sesi.peran] : "",
        aktivitas: aktivitas.slice(0, 200),
        objek: (opsi.objek ?? "").slice(0, 200),
        jenisObjek: opsi.jenis ?? "sistem",
        berhasil: opsi.berhasil ?? true,
        alamatIp: alamatIp(),
      },
    });
  } catch (error) {
    console.error("[datains] Gagal mencatat log aktivitas:", error);
  }
}
