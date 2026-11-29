// Menyalin isi database Datains (grafik, halaman, menu, dataset, pengguna, log) ke file atau ke database lain,
// mis. untuk pindah ke Postgres cloud (Neon/Supabase) atau berbagi isi dengan laptop teman.
//
//   npm run db:ekspor                      → simpan database DATABASE_URL ke cadangan/datains-<waktu>-pg<versi>.dump
//   npm run db:impor                       → timpa database DATABASE_URL dengan file terbaru di cadangan/
//   npm run db:impor -- <file.dump> [--ya] → timpa dengan file tertentu (--ya: tanpa konfirmasi)
//
// pg_dump/pg_restore dijalankan di container Docker sementara (postgres:<versi server>-alpine), jadi tidak perlu
// memasang PostgreSQL di laptop; cukup Docker Desktop menyala. URL database dikirim lewat variabel lingkungan,
// bukan argumen, agar password tidak tampil di daftar proses.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { config } from "dotenv";
import pg from "pg";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const FOLDER = path.resolve("cadangan");
const [perintah, ...argumen] = process.argv.slice(2);

function gagal(pesan) {
  console.error(`\n✖ ${pesan}`);
  process.exit(1);
}

const url = process.env.DATABASE_URL;
if (!url) gagal("DATABASE_URL belum diatur di .env.local.");

/** Alamat database tanpa password, untuk ditampilkan. */
function alamat(u) {
  const x = new URL(u);
  return `${x.hostname}:${x.port || 5432}${x.pathname}`;
}

/** Dari dalam container, "localhost" berarti container itu sendiri; database di laptop dicapai lewat host.docker.internal. */
function urlUntukContainer(u) {
  const x = new URL(u);
  if (["localhost", "127.0.0.1", "[::1]", "::1"].includes(x.hostname)) x.hostname = "host.docker.internal";
  return x.toString();
}

async function infoServer(u) {
  const client = new pg.Client({ connectionString: u, connectionTimeoutMillis: 15_000 });
  try {
    await client.connect();
  } catch (error) {
    gagal(`Database ${alamat(u)} tidak bisa dihubungi: ${error.message}`);
  }
  try {
    const versi = await client.query("SELECT current_setting('server_version_num')::int AS v");
    const tabel = await client.query(
      `SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`,
    );
    return { major: Math.floor(versi.rows[0].v / 10_000), jumlahTabel: tabel.rows[0].n };
  } finally {
    await client.end();
  }
}

function docker(args, env) {
  return new Promise((resolve) => {
    const proses = spawn("docker", args, { stdio: "inherit", env: { ...process.env, ...env } });
    proses.on("error", () => gagal("Perintah docker tidak ditemukan. Pastikan Docker Desktop terpasang dan menyala."));
    proses.on("close", (code) => resolve(code ?? 1));
  });
}

/** Menjalankan perintah pg di container sementara; folder `folder` dipasang di /cadangan. */
function jalankanPg(major, folder, skrip, dbUrl) {
  return docker(
    [
      "run", "--rm",
      "--add-host=host.docker.internal:host-gateway",
      "-e", "DB_URL",
      "-v", `${folder}:/cadangan`,
      `postgres:${major}-alpine`,
      "sh", "-c", skrip,
    ],
    { DB_URL: urlUntukContainer(dbUrl) },
  );
}

async function ekspor() {
  const { major, jumlahTabel } = await infoServer(url);
  if (jumlahTabel === 0) gagal(`Database ${alamat(url)} masih kosong, tidak ada yang bisa diekspor.`);
  mkdirSync(FOLDER, { recursive: true });
  const waktu = new Date().toISOString().slice(0, 16).replace(/[-:]/g, "").replace("T", "-");
  const nama = `datains-${waktu}-pg${major}.dump`;

  console.log(`Mengekspor ${alamat(url)} (PostgreSQL ${major}, ${jumlahTabel} tabel) ...`);
  const code = await jalankanPg(major, FOLDER, `pg_dump --format=custom --no-owner --no-acl --file="/cadangan/${nama}" "$DB_URL"`, url);
  if (code !== 0) gagal("pg_dump gagal (lihat pesan di atas).");

  const ukuran = (statSync(path.join(FOLDER, nama)).size / 1024 / 1024).toFixed(2);
  console.log(`\n✔ Tersimpan: cadangan/${nama} (${ukuran} MB)`);
  console.log("  File ini berisi data pribadi dan hash password: bagikan hanya ke anggota tim, jangan di-commit.");
}

function fileTerbaru() {
  if (!existsSync(FOLDER)) return null;
  const files = readdirSync(FOLDER)
    .filter((f) => f.endsWith(".dump"))
    .map((f) => ({ f, t: statSync(path.join(FOLDER, f)).mtimeMs }))
    .sort((a, b) => b.t - a.t);
  return files[0] ? path.join(FOLDER, files[0].f) : null;
}

async function impor() {
  const ya = argumen.includes("--ya");
  const pilihan = argumen.find((a) => !a.startsWith("--"));
  const file = pilihan ? path.resolve(pilihan) : fileTerbaru();
  if (!file) gagal("Belum ada file .dump. Jalankan npm run db:ekspor dulu, atau sebutkan file: npm run db:impor -- <file.dump>");
  if (!existsSync(file)) gagal(`File tidak ditemukan: ${file}`);

  const { major, jumlahTabel } = await infoServer(url);
  // pg_restore harus sama atau lebih baru dari pg_dump pembuat file (versinya ada di nama file, mis. -pg16).
  const majorFile = Number(/-pg(\d+)\.dump$/.exec(file)?.[1] ?? 0);
  const majorAlat = Math.max(major, majorFile);

  console.log(`File   : ${path.relative(process.cwd(), file)}`);
  console.log(`Tujuan : ${alamat(url)} (PostgreSQL ${major}, ${jumlahTabel} tabel saat ini)`);
  if (jumlahTabel > 0) console.log("\n⚠ Isi database tujuan akan DIGANTI seluruhnya dengan isi file ini.");
  if (!ya) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    const jawab = (await rl.question("Lanjutkan? (ketik ya) ")).trim().toLowerCase();
    rl.close();
    if (jawab !== "ya") gagal("Dibatalkan.");
  }

  // Satu transaksi: bila ada galat, database tujuan tidak berubah sama sekali. Tidak dipakai saat memulihkan
  // file dari versi lebih baru ke server lebih lama, karena perintah SET khusus versi baru akan gagal (tidak fatal).
  const transaksi = majorAlat === major ? "--single-transaction" : "";
  if (!transaksi) console.log(`\n⚠ File dibuat dari PostgreSQL ${majorFile}, tujuan versi ${major}: galat kecil tentang SET bisa diabaikan.`);

  console.log("\nMemulihkan ...");
  const code = await jalankanPg(
    majorAlat,
    path.dirname(file),
    `pg_restore --clean --if-exists --no-owner --no-acl ${transaksi} --dbname="$DB_URL" "/cadangan/${path.basename(file)}"`,
    url,
  );
  if (code !== 0 && transaksi) gagal("pg_restore gagal; database tujuan tidak diubah (lihat pesan di atas).");
  if (code !== 0) console.log("\n⚠ pg_restore melaporkan galat (lihat di atas); periksa hasilnya di panel admin.");

  console.log("\nMenerapkan migrasi yang lebih baru (bila ada) ...");
  const migrasi = await new Promise((resolve) => {
    const p = spawn("npx", ["prisma", "migrate", "deploy"], { stdio: "inherit", shell: true });
    p.on("close", (c) => resolve(c ?? 1));
  });
  if (migrasi !== 0) gagal("prisma migrate deploy gagal (lihat pesan di atas).");

  console.log(`\n✔ Selesai. ${alamat(url)} sekarang berisi data dari ${path.basename(file)}.`);
  console.log("  Pastikan SUMBER_DATA_SECRET di .env.local sama dengan laptop asal file, agar password sumber data bisa dibuka.");
}

if (perintah === "ekspor") await ekspor();
else if (perintah === "impor") await impor();
else gagal("Pemakaian: node scripts/db-cadangan.mjs ekspor | impor [file.dump] [--ya]");
