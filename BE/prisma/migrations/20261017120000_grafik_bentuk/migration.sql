-- CreateEnum
CREATE TYPE "BentukData" AS ENUM ('KELOMPOK', 'KOLOM', 'BARIS');

-- AlterTable
ALTER TABLE "Chart" ADD COLUMN     "bentuk" "BentukData" NOT NULL DEFAULT 'KELOMPOK';
