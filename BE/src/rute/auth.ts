import { Hono } from "hono";
import { getSesi } from "@/lib/auth";
import { login, logout } from "@/layanan/auth";

export const auth = new Hono();

/** Body {username, password} → {token, maxAge} atau {error}. Frontend menyimpan token di cookie httpOnly. */
auth.post("/login", async (c) => {
  const body = ((await c.req.json().catch(() => ({}))) ?? {}) as { username?: unknown; password?: unknown };
  return c.json(await login(String(body.username ?? ""), String(body.password ?? "")));
});

auth.post("/logout", async (c) => {
  await logout();
  return c.json(null);
});

/** Pengguna pemilik token, atau null bila token tidak sah / akunnya dinonaktifkan. */
auth.get("/sesi", async (c) => c.json(await getSesi()));
