-- AlterEnum
ALTER TYPE "ChartTemplate" ADD VALUE 'PROGRES';
ALTER TYPE "ChartTemplate" ADD VALUE 'PETA';

-- AlterTable
ALTER TABLE "Chart" ADD COLUMN     "tampilan" JSONB NOT NULL DEFAULT '{}';
