import type { FilterLog, JenisObjek, LogAktivitas, StatistikLog } from "@/shared/log-aktifitas";
import { LOG_PAGE_SIZE } from "@/shared/log-aktifitas";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const HARI_MS = 24 * 60 * 60 * 1000;
const AKTIVITAS_SESI = ["Login berhasil", "Logout", "Percobaan login gagal"];

function awalPeriode(periode: FilterLog["periode"]) {
  const sekarang = new Date();
  if (periode === "Hari Ini") return new Date(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate());
  if (periode === "7 Hari Terakhir") return new Date(sekarang.getTime() - 7 * HARI_MS);
  if (periode === "30 Hari Terakhir") return new Date(sekarang.getTime() - 30 * HARI_MS);
  return null;
}

export function whereLog(filter: Pick<FilterLog, "periode" | "peran" | "status">): Prisma.LogAktivitasWhereInput {
  const awal = awalPeriode(filter.periode);
  return {
    ...(awal ? { waktu: { gte: awal } } : {}),
    ...(filter.peran ? { peran: filter.peran } : {}),
    ...(filter.status ? { berhasil: filter.status === "Berhasil" } : {}),
  };
}

export function toLogAktivitas(row: Prisma.LogAktivitasGetPayload<object>): LogAktivitas {
  return {
    id: row.id,
    waktu: row.waktu.toISOString(),
    nama: row.nama,
    email: row.email,
    peran: row.peran,
    aktivitas: row.aktivitas,
    objek: row.objek,
    jenisObjek: row.jenisObjek as JenisObjek,
    berhasil: row.berhasil,
    alamatIp: row.alamatIp,
  };
}

export async function cariLog(filter: FilterLog) {
  const where = whereLog(filter);
  const wherePeriode = whereLog({ periode: filter.periode, peran: "", status: "" });
  const [rows, jumlah, total, gagal, perubahan, login] = await Promise.all([
    prisma.logAktivitas.findMany({ where, orderBy: { waktu: "desc" }, skip: (filter.page - 1) * LOG_PAGE_SIZE, take: LOG_PAGE_SIZE }),
    prisma.logAktivitas.count({ where }),
    prisma.logAktivitas.count({ where: wherePeriode }),
    prisma.logAktivitas.count({ where: { ...wherePeriode, berhasil: false } }),
    prisma.logAktivitas.count({ where: { ...wherePeriode, berhasil: true, aktivitas: { notIn: AKTIVITAS_SESI } } }),
    prisma.logAktivitas.groupBy({ by: ["nama"], where: { ...wherePeriode, aktivitas: "Login berhasil" } }),
  ]);
  const statistik: StatistikLog = { total, gagal, perubahan, penggunaLogin: login.length };
  return { rows: rows.map(toLogAktivitas), jumlah, statistik };
}
