-- AlterEnum
ALTER TYPE "Agregasi" ADD VALUE 'RUMUS';

-- AlterTable
ALTER TABLE "Chart" ADD COLUMN     "rumus" TEXT NOT NULL DEFAULT '';
