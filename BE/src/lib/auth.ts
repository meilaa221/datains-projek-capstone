import type { Peran } from "@/generated/prisma/client";
import { ENV_ADMIN_ID, parseAdminSession, sidikSandi } from "@/lib/admin-session";
import { konteksSekarang } from "@/lib/konteks";
import { prisma } from "@/lib/prisma";
import { tokenDicabut } from "@/lib/sesi-dicabut";

export interface Sesi {
  /** null untuk akun superadmin cadangan dari .env. */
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

/** Galat hak akses; API membalasnya dengan status 401/403. */
export class GalatAkses extends Error {
  constructor(
    pesan: string,
    readonly status: 401 | 403,
  ) {
    super(pesan);
  }
}

/** Token sah bila: tanda tangan benar, belum kedaluwarsa, belum dicabut (logout), kata sandi belum diganti, dan akun aktif. */
async function cariSesi(token: string | null): Promise<Sesi | null> {
  const isi = parseAdminSession(token ?? undefined);
  if (!isi || tokenDicabut(isi.jti)) return null;
  if (isi.uid === ENV_ADMIN_ID) {
    const username = process.env.ADMIN_USERNAME;
    if (!username || isi.ver !== sidikSandi(process.env.ADMIN_PASSWORD_HASH ?? "")) return null;
    return { id: null, nama: username, email: username, peran: "SUPERADMIN" };
  }
  const pengguna = await prisma.pengguna.findUnique({ where: { id: isi.uid } });
  if (!pengguna || !pengguna.aktif || isi.ver !== sidikSandi(pengguna.passwordHash)) return null;
  return { id: pengguna.id, nama: pengguna.nama, email: pengguna.email, peran: pengguna.peran };
}

/** Pengguna pemilik token request ini, atau null. Akun yang dinonaktifkan langsung kehilangan sesinya. */
export function getSesi(): Promise<Sesi | null> {
  const ctx = konteksSekarang();
  ctx.sesi ??= cariSesi(ctx.token);
  return ctx.sesi;
}

/** Lempar galat bila belum login atau perannya tidak termasuk `peran`. */
export async function requireSesi(peran: Peran[]): Promise<Sesi> {
  const sesi = await getSesi();
  if (!sesi) throw new GalatAkses("Tidak diizinkan: sesi tidak valid. Silakan login ulang.", 401);
  if (!peran.includes(sesi.peran)) throw new GalatAkses(`Tidak diizinkan: fitur ini hanya untuk ${peran.map((item) => PERAN_LABEL[item]).join(" / ")}.`, 403);
  return sesi;
}

/** Semua pengguna panel yang login, termasuk Pimpinan (hanya melihat). */
export async function requireLogin() {
  return requireSesi(["SUPERADMIN", "EDITOR", "PIMPINAN"]);
}
