-- CreateEnum
CREATE TYPE "Peran" AS ENUM ('SUPERADMIN', 'EDITOR', 'PIMPINAN');

-- CreateTable
CREATE TABLE "Pengguna" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "peran" "Peran" NOT NULL DEFAULT 'EDITOR',
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "telepon" TEXT NOT NULL DEFAULT '',
    "unit" TEXT NOT NULL DEFAULT '',
    "terakhirLogin" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pengguna_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LogAktivitas" (
    "id" TEXT NOT NULL,
    "waktu" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "penggunaId" TEXT,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL DEFAULT '',
    "peran" TEXT NOT NULL DEFAULT '',
    "aktivitas" TEXT NOT NULL,
    "objek" TEXT NOT NULL DEFAULT '',
    "jenisObjek" TEXT NOT NULL DEFAULT 'sistem',
    "berhasil" BOOLEAN NOT NULL DEFAULT true,
    "alamatIp" TEXT NOT NULL DEFAULT '',

    CONSTRAINT "LogAktivitas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pengaturan" (
    "kunci" TEXT NOT NULL,
    "nilai" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pengaturan_pkey" PRIMARY KEY ("kunci")
);

-- CreateIndex
CREATE UNIQUE INDEX "Pengguna_email_key" ON "Pengguna"("email");

-- CreateIndex
CREATE INDEX "LogAktivitas_waktu_idx" ON "LogAktivitas"("waktu");

-- AddForeignKey
ALTER TABLE "LogAktivitas" ADD CONSTRAINT "LogAktivitas_penggunaId_fkey" FOREIGN KEY ("penggunaId") REFERENCES "Pengguna"("id") ON DELETE SET NULL ON UPDATE CASCADE;
