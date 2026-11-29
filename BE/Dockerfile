# Image produksi backend Datains (REST API + sinkronisasi ETL). Dipakai docker-compose.prod.yml.

FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
COPY prisma ./prisma
COPY prisma.config.ts ./
# prisma.config.ts membaca DATABASE_URL; nilai sementara cukup untuk `prisma generate` saat build.
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build
RUN npm ci

FROM deps AS builder
COPY . .
RUN npx prisma generate && npm run build

# Tahap ini juga dipakai layanan "migrate" untuk menjalankan migrasi & seed (butuh Prisma CLI).
FROM builder AS migrator
# Setelah migrasi, dataset bawaan (Referensi IKU) dipasang/diperbarui bila versinya berubah.
CMD ["sh", "-c", "npx prisma migrate deploy && npx tsx scripts/pasang-referensi.ts"]

FROM builder AS prune
RUN npm prune --omit=dev --ignore-scripts

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PORT=4000 \
    HOST=0.0.0.0
COPY --from=prune /app/package.json ./package.json
COPY --from=prune /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
USER node
EXPOSE 4000
CMD ["node", "--enable-source-maps", "dist/index.js"]
