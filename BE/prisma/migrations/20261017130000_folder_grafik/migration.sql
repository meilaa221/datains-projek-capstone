-- CreateTable
CREATE TABLE "FolderGrafik" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FolderGrafik_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "Chart" ADD COLUMN     "folderId" TEXT;

-- CreateIndex
CREATE INDEX "Chart_folderId_idx" ON "Chart"("folderId");

-- AddForeignKey
ALTER TABLE "Chart" ADD CONSTRAINT "Chart_folderId_fkey" FOREIGN KEY ("folderId") REFERENCES "FolderGrafik"("id") ON DELETE SET NULL ON UPDATE CASCADE;
