-- CreateEnum
CREATE TYPE "TipeSumber" AS ENUM ('POSTGRESQL', 'MYSQL', 'SQLSERVER', 'ORACLE', 'REST_API');

-- CreateEnum
CREATE TYPE "IntervalSinkron" AS ENUM ('MENIT_5', 'JAM_1', 'HARIAN', 'MINGGUAN');

-- CreateEnum
CREATE TYPE "StatusSumber" AS ENUM ('TERHUBUNG', 'SINKRONISASI', 'NONAKTIF', 'GANGGUAN');

-- CreateTable
CREATE TABLE "SumberData" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "tipe" "TipeSumber" NOT NULL,
    "host" TEXT NOT NULL,
    "port" INTEGER NOT NULL,
    "database" TEXT NOT NULL DEFAULT '',
    "skema" TEXT NOT NULL DEFAULT '',
    "deskripsi" TEXT NOT NULL DEFAULT '',
    "username" TEXT NOT NULL DEFAULT '',
    "passwordEnc" TEXT NOT NULL DEFAULT '',
    "ssl" BOOLEAN NOT NULL DEFAULT false,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "interval" "IntervalSinkron" NOT NULL DEFAULT 'HARIAN',
    "sinkronOtomatis" BOOLEAN NOT NULL DEFAULT true,
    "notifikasiGangguan" BOOLEAN NOT NULL DEFAULT false,
    "status" "StatusSumber" NOT NULL DEFAULT 'GANGGUAN',
    "pesanStatus" TEXT NOT NULL DEFAULT '',
    "latensiMs" INTEGER,
    "terakhirSinkron" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SumberData_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SumberQuery" (
    "id" TEXT NOT NULL,
    "sumberId" TEXT NOT NULL,
    "datasetId" TEXT NOT NULL,
    "query" TEXT NOT NULL,
    "jumlahBaris" INTEGER,
    "pesanError" TEXT NOT NULL DEFAULT '',
    "terakhirSinkron" TIMESTAMP(3),

    CONSTRAINT "SumberQuery_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SumberQuery_datasetId_key" ON "SumberQuery"("datasetId");

-- CreateIndex
CREATE INDEX "SumberQuery_sumberId_idx" ON "SumberQuery"("sumberId");

-- AddForeignKey
ALTER TABLE "SumberQuery" ADD CONSTRAINT "SumberQuery_sumberId_fkey" FOREIGN KEY ("sumberId") REFERENCES "SumberData"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SumberQuery" ADD CONSTRAINT "SumberQuery_datasetId_fkey" FOREIGN KEY ("datasetId") REFERENCES "Dataset"("id") ON DELETE CASCADE ON UPDATE CASCADE;
