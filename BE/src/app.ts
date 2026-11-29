import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { secureHeaders } from "hono/secure-headers";
import { GalatAkses } from "@/lib/auth";
import { catatRequest, type KelompokBatas } from "@/lib/batas-request";
import { konteks, konteksSekarang } from "@/lib/konteks";
import { HEADER_KUNCI, kunciInternalSah } from "@/lib/kunci-internal";
import { prisma } from "@/lib/prisma";
import { admin } from "@/rute/admin";
import { auth } from "@/rute/auth";
import { cron } from "@/rute/cron";
import { publik } from "@/rute/publik";

const MULAI = Date.now();
const VERSI = process.env.npm_package_version ?? "0.1.0";
/** Unggahan Excel/CSV maks. 10 MB (+ ruang untuk multipart), logo 1 MB. */
const MAKS_BODY = 16 * 1024 * 1024;

export const app = new Hono();

// Lapisan keamanan dijalankan berurutan untuk setiap request /api/*:
//   1. header keamanan  2. log request lambat/gagal  3. batas ukuran body
//   4. kunci internal FE → BE  5. konteks (token & IP)  6. batas jumlah request per IP
// Setelah itu tiap endpoint admin masih memeriksa sesi & peran sendiri (lib/auth.ts).

app.use("*", secureHeaders({ crossOriginResourcePolicy: "same-site" }));

app.use("/api/*", async (c, next) => {
  const awal = performance.now();
  await next();
  const lama = Math.round(performance.now() - awal);
  if (c.res.status >= 500 || lama > 2000) console.warn(`[datains] ${c.req.method} ${c.req.path} → ${c.res.status} (${lama} ms)`);
});

app.use("/api/*", bodyLimit({ maxSize: MAKS_BODY, onError: (c) => c.json({ error: "Ukuran data terlalu besar (maks. 16 MB)." }, 413) }));

// /api/sehat dipakai healthcheck Docker; /api/cron punya kunci sendiri (CRON_SECRET).
app.use("/api/*", async (c, next) => {
  if (c.req.path === "/api/sehat" || c.req.path.startsWith("/api/cron/")) return next();
  if (!kunciInternalSah(c.req.header(HEADER_KUNCI))) return c.json({ error: "Tidak ditemukan." }, 404);
  return next();
});

// Token sesi dari header Authorization, dan IP pengunjung yang diteruskan server frontend lewat X-Forwarded-For.
// Header IP hanya bisa dipercaya karena request sudah lolos kunci internal di atas.
app.use("/api/*", async (c, next) => {
  const authorization = c.req.header("authorization") ?? "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() || null : null;
  const alamatIp = (c.req.header("x-forwarded-for")?.split(",")[0] ?? c.req.header("x-real-ip") ?? "").trim();
  await konteks.run({ token, alamatIp }, next);
});

const kelompokBatas = (path: string): KelompokBatas | null =>
  path === "/api/auth/login"
    ? "auth"
    : path.startsWith("/api/publik/")
      ? "publik"
      : path.startsWith("/api/admin/") || path.startsWith("/api/auth/")
        ? "admin"
        : null;

app.use("/api/*", async (c, next) => {
  const kelompok = kelompokBatas(c.req.path);
  const tunggu = kelompok ? catatRequest(kelompok, konteksSekarang().alamatIp || "tanpa-ip") : null;
  if (tunggu === null) return next();
  c.header("Retry-After", String(tunggu));
  return c.json({ error: `Terlalu banyak permintaan. Coba lagi dalam ${tunggu} detik.` }, 429);
});

/** 200 bila backend & database siap, 503 bila database tidak bisa dihubungi. */
app.get("/api/sehat", async (c) => {
  const awal = performance.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return c.json({ ok: true, database: "terhubung", latensiDbMs: Math.round(performance.now() - awal), versi: VERSI, aktifDetik: Math.round((Date.now() - MULAI) / 1000) });
  } catch (error) {
    console.error("[datains] Cek kesehatan: database tidak bisa dihubungi:", error);
    return c.json({ ok: false, database: "gagal", versi: VERSI }, 503);
  }
});

app.route("/api/publik", publik);
app.route("/api/auth", auth);
app.route("/api/admin", admin);
app.route("/api/cron", cron);

app.notFound((c) => c.json({ error: "Tidak ditemukan." }, 404));

app.onError((error, c) => {
  if (error instanceof GalatAkses) {
    // Percobaan membuka fitur di luar hak akses dicatat agar mudah diaudit.
    if (error.status === 403) console.warn(`[datains] Akses ditolak: ${c.req.method} ${c.req.path} dari ${konteksSekarang().alamatIp || "?"}`);
    return c.json({ error: error.message }, error.status);
  }
  console.error("[datains] Galat API:", error);
  return c.json({ error: "Terjadi kesalahan di server." }, 500);
});
