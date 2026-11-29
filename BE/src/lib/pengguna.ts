import type { Pengguna } from "@/shared/pengguna";
import { prisma } from "@/lib/prisma";

export async function listPengguna(): Promise<Pengguna[]> {
  const rows = await prisma.pengguna.findMany({ orderBy: [{ aktif: "desc" }, { nama: "asc" }] });
  return rows.map((row) => ({
    id: row.id,
    nama: row.nama,
    email: row.email,
    telepon: row.telepon,
    unit: row.unit,
    peran: row.peran,
    aktif: row.aktif,
    terakhirLogin: row.terakhirLogin?.toISOString() ?? null,
  }));
}
