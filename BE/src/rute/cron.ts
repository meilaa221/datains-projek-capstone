import { timingSafeEqual } from "node:crypto";
import { Hono } from "hono";
import { sinkronTerjadwal } from "@/lib/sumber-data/sinkron";

export const cron = new Hono();

/**
 * Pemicu sinkronisasi untuk cron eksternal (crontab server, dll):
 *   curl -H "Authorization: Bearer $CRON_SECRET" http://<backend>/api/cron/sinkron
 * Hanya sumber yang sudah jatuh tempo sesuai intervalnya yang dijalankan.
 */
cron.get("/sinkron", async (c) => {
  const secret = process.env.CRON_SECRET;
  if (!secret) return c.text("Not Found", 404);

  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(c.req.header("authorization") ?? "");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return c.text("Unauthorized", 401);

  return c.json(await sinkronTerjadwal());
});
