-- DropForeignKey
ALTER TABLE "MenuPlacement" DROP CONSTRAINT "MenuPlacement_chartId_fkey";

-- AlterTable
ALTER TABLE "Chart" ADD COLUMN     "kunci" TEXT;

-- DropTable
DROP TABLE "MenuPlacement";

-- CreateTable
CREATE TABLE "Page" (
    "id" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Page_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Block" (
    "id" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "tipe" TEXT NOT NULL,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "lebar" TEXT NOT NULL DEFAULT 'penuh',
    "props" JSONB NOT NULL,

    CONSTRAINT "Block_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MenuItem" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "ikon" TEXT NOT NULL DEFAULT '',
    "path" TEXT,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "parentId" TEXT,

    CONSTRAINT "MenuItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Page_path_key" ON "Page"("path");

-- CreateIndex
CREATE INDEX "Block_pageId_urutan_idx" ON "Block"("pageId", "urutan");

-- CreateIndex
CREATE INDEX "MenuItem_parentId_urutan_idx" ON "MenuItem"("parentId", "urutan");

-- CreateIndex
CREATE UNIQUE INDEX "Chart_kunci_key" ON "Chart"("kunci");

-- AddForeignKey
ALTER TABLE "Block" ADD CONSTRAINT "Block_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "Page"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MenuItem" ADD CONSTRAINT "MenuItem_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "MenuItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

