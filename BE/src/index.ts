import "./env";
import { serve } from "@hono/node-server";
import { app } from "@/app";
import { prisma } from "@/lib/prisma";
import { sinkronTerjadwal } from "@/lib/sumber-data/sinkron";

const port = Number(process.env.PORT) || 4000;

const server = serve({ fetch: app.fetch, port, hostname: process.env.HOST || "0.0.0.0" }, (info) => {
  console.log(`[datains] Backend berjalan di http://localhost:${info.port}`);
});

// Penjadwal sinkronisasi bawaan: tiap menit menyinkronkan sumber data yang sudah jatuh tempo sesuai
// intervalnya. Matikan dengan SINKRON_TERJADWAL=off bila penjadwalan diserahkan ke cron eksternal
// yang memanggil /api/cron/sinkron.
if (process.env.SINKRON_TERJADWAL !== "off") {
  setInterval(() => {
    sinkronTerjadwal().catch((error) => console.error("[datains] Penjadwal sinkronisasi gagal:", error));
  }, 60_000);
}

// Berhenti dengan rapi saat container/proses dimatikan: tolak koneksi baru, tunggu request berjalan, tutup database.
let berhenti = false;
for (const sinyal of ["SIGTERM", "SIGINT"] as const) {
  process.on(sinyal, () => {
    if (berhenti) return;
    berhenti = true;
    console.log(`[datains] ${sinyal} diterima, menghentikan backend…`);
    const paksa = setTimeout(() => process.exit(1), 10_000);
    paksa.unref();
    server.close(() => {
      prisma
        .$disconnect()
        .catch(() => null)
        .finally(() => process.exit(0));
    });
  });
}
