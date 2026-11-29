import { config } from "dotenv";

// Harus diimpor paling awal: modul lain (mis. Prisma) membaca process.env saat dimuat.
// .env.local untuk komputer pengembang, .env untuk server; variabel yang sudah ada tidak ditimpa.
config({ path: ".env.local", quiet: true });
config({ quiet: true });
