import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Satu instance per proses; di mode dev, hot reload tidak membuat koneksi baru terus-menerus.
// Bertipe unknown karena instance yang tersimpan bisa berasal dari kelas PrismaClient versi sebelumnya.
const globalForPrisma = globalThis as unknown as { prisma?: unknown };

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL belum diatur di .env.local");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

// Setelah `prisma generate` (mis. ada kolom baru), modul client dimuat ulang dengan kelas PrismaClient baru,
// tetapi instance lama masih tersimpan di globalThis dan tidak mengenal kolom baru. Instance dari kelas
// lama itu diganti agar server dev tidak perlu di-restart setiap kali skema berubah.
const tersimpan = globalForPrisma.prisma;
if (tersimpan && !(tersimpan instanceof PrismaClient)) {
  void (tersimpan as { $disconnect?: () => Promise<void> }).$disconnect?.().catch(() => {});
  globalForPrisma.prisma = undefined;
}

export const prisma: PrismaClient = (globalForPrisma.prisma as PrismaClient | undefined) ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
