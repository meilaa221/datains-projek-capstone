import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

// Prisma CLI tidak membaca .env.local seperti Next.js, jadi dimuat manual di sini.
config({ path: ".env.local", quiet: true });
config({ quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
