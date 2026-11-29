// Memasang/memperbarui dataset bawaan (Referensi IKU). Dijalankan layanan "migrate" setiap Datains diperbarui,
// dan bisa dijalankan manual: npx tsx scripts/pasang-referensi.ts
import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { pasangReferensiIku } from "../src/lib/referensi-iku";

config({ path: ".env.local", quiet: true });

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

pasangReferensiIku(prisma)
  .then((hasil) => console.log(`Referensi IKU: ${hasil}.`))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
