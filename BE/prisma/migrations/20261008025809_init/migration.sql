-- CreateEnum
CREATE TYPE "ChartTemplate" AS ENUM ('BAR', 'LINE', 'DONUT', 'KPI', 'TABLE');

-- CreateEnum
CREATE TYPE "Agregasi" AS ENUM ('SUM', 'AVG', 'COUNT', 'MIN', 'MAX');

-- CreateEnum
CREATE TYPE "Urutan" AS ENUM ('NONE', 'ASC', 'DESC');

-- CreateTable
CREATE TABLE "Dataset" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL DEFAULT '',
    "kolom" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Dataset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DatasetRow" (
    "id" TEXT NOT NULL,
    "datasetId" TEXT NOT NULL,
    "data" JSONB NOT NULL,

    CONSTRAINT "DatasetRow_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Chart" (
    "id" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL DEFAULT '',
    "template" "ChartTemplate" NOT NULL,
    "datasetId" TEXT NOT NULL,
    "dimensi" TEXT,
    "ukuran" TEXT[],
    "agregasi" "Agregasi" NOT NULL DEFAULT 'SUM',
    "urutan" "Urutan" NOT NULL DEFAULT 'NONE',
    "batas" INTEGER,
    "filterKolom" TEXT,
    "filterNilai" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Chart_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MenuPlacement" (
    "id" TEXT NOT NULL,
    "chartId" TEXT NOT NULL,
    "menuPath" TEXT NOT NULL,
    "urutan" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "MenuPlacement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Dataset_key_key" ON "Dataset"("key");

-- CreateIndex
CREATE INDEX "DatasetRow_datasetId_idx" ON "DatasetRow"("datasetId");

-- CreateIndex
CREATE INDEX "MenuPlacement_menuPath_idx" ON "MenuPlacement"("menuPath");

-- CreateIndex
CREATE UNIQUE INDEX "MenuPlacement_chartId_menuPath_key" ON "MenuPlacement"("chartId", "menuPath");

-- AddForeignKey
ALTER TABLE "DatasetRow" ADD CONSTRAINT "DatasetRow_datasetId_fkey" FOREIGN KEY ("datasetId") REFERENCES "Dataset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Chart" ADD CONSTRAINT "Chart_datasetId_fkey" FOREIGN KEY ("datasetId") REFERENCES "Dataset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MenuPlacement" ADD CONSTRAINT "MenuPlacement_chartId_fkey" FOREIGN KEY ("chartId") REFERENCES "Chart"("id") ON DELETE CASCADE ON UPDATE CASCADE;
