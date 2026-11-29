// Menyiapkan Datains untuk lab uji. Jalankan dari folder proyek:
//   npx tsx uji/siapkan-datains.mts            → buat 3 akun uji (Superadmin, Editor, Pimpinan)
//   npx tsx uji/siapkan-datains.mts --sumber   → + daftarkan semua sistem tiruan sebagai sumber data
//   npx tsx uji/siapkan-datains.mts --hapus    → hapus akun & sumber data uji (dataset yang sudah dibuat tetap ada)
// HANYA untuk lingkungan uji/pengembangan.
import { config } from "dotenv";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const { prisma } = await import("@/lib/prisma");
const { hashPassword } = await import("@/lib/admin-session");
const { encryptSecret } = await import("@/lib/sumber-data/crypto");
const { ujiSumber } = await import("@/lib/sumber-data/sinkron");

const PASSWORD_AKUN = "UjiDatains2026!";
const AWALAN = "[UJI] ";
const PASSWORD_RO = "BacaSaja#2026";

const AKUN = [
  { nama: "Superadmin Uji", email: "superadmin@uji.test", peran: "SUPERADMIN" as const, unit: "Pusat Teknologi Informasi" },
  { nama: "Editor Uji", email: "editor@uji.test", peran: "EDITOR" as const, unit: "Lembaga Penjaminan Mutu" },
  { nama: "Pimpinan Uji (Rektor)", email: "pimpinan@uji.test", peran: "PIMPINAN" as const, unit: "Rektorat" },
];

// Alamat bila Datains dijalankan dengan `npm run dev` di komputer yang sama dengan lab uji.
const SUMBER = [
  { nama: "SIAKAD (MariaDB)", tipe: "MYSQL" as const, host: "127.0.0.1", port: 3316, database: "siakad", skema: "", username: "datains_ro", password: PASSWORD_RO, interval: "HARIAN" as const },
  { nama: "SIMPEG (PostgreSQL)", tipe: "POSTGRESQL" as const, host: "127.0.0.1", port: 5442, database: "simpeg", skema: "sdm", username: "datains_ro", password: PASSWORD_RO, interval: "HARIAN" as const },
  { nama: "Neo Feeder PDDikti", tipe: "FEEDER" as const, host: "127.0.0.1", port: 3003, database: "", skema: "", username: "admin_feeder", password: "FeederUji2026", interval: "MINGGUAN" as const },
  { nama: "API SINTA", tipe: "REST_API" as const, host: "http://127.0.0.1:3010", port: 443, database: "", skema: "X-API-Key", username: "", password: "uji-rahasia-123", interval: "MINGGUAN" as const },
  { nama: "Keuangan (SQL Server)", tipe: "SQLSERVER" as const, host: "127.0.0.1", port: 1443, database: "keuangan", skema: "", username: "datains_ro", password: PASSWORD_RO, interval: "MINGGUAN" as const },
  { nama: "PMB (Oracle)", tipe: "ORACLE" as const, host: "127.0.0.1", port: 1531, database: "FREEPDB1", skema: "PMB", username: "datains_ro", password: PASSWORD_RO, interval: "MINGGUAN" as const },
];

const args = process.argv.slice(2);

if (args.includes("--hapus")) {
  const akun = await prisma.pengguna.deleteMany({ where: { email: { in: AKUN.map((item) => item.email) } } });
  const sumber = await prisma.sumberData.deleteMany({ where: { nama: { startsWith: AWALAN } } });
  console.log(`Dihapus: ${akun.count} akun uji dan ${sumber.count} sumber data uji.`);
} else {
  for (const item of AKUN) {
    await prisma.pengguna.upsert({
      where: { email: item.email },
      create: { ...item, passwordHash: hashPassword(PASSWORD_AKUN) },
      update: { nama: item.nama, peran: item.peran, unit: item.unit, aktif: true, passwordHash: hashPassword(PASSWORD_AKUN) },
    });
  }
  console.log("Akun uji siap (kata sandi semua akun: " + PASSWORD_AKUN + "):");
  for (const item of AKUN) console.log(`  ${item.peran.padEnd(10)} ${item.email}`);

  if (args.includes("--sumber")) {
    console.log("\nMendaftarkan sumber data uji:");
    for (const item of SUMBER) {
      const nama = AWALAN + item.nama;
      const { password, ...data } = item;
      const sumber =
        (await prisma.sumberData.findFirst({ where: { nama } })) ??
        (await prisma.sumberData.create({ data: { ...data, nama, passwordEnc: encryptSecret(password), status: "GANGGUAN" } }));
      const hasil = await ujiSumber(sumber.id);
      console.log(`  ${hasil.ok ? "✔" : "✘"} ${nama.padEnd(32)} ${hasil.pesan}`);
    }
    console.log("\nSumber bertanda ✘ biasanya karena layanannya belum dinyalakan (SQL Server & Oracle hanya ada di profil 'lengkap').");
  }
}
await prisma.$disconnect();
