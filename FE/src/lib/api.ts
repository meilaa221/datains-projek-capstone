import "server-only";
import { cookies, headers } from "next/headers";
import { ADMIN_SESSION_COOKIE } from "@/lib/admin-session";

// Klien REST API backend Datains. Hanya dipakai di server Next.js (Server Component, Server Action,
// Route Handler), jadi browser tidak pernah memanggil backend langsung dan backend boleh tertutup dari publik.
// Token sesi dibaca dari cookie httpOnly dan diteruskan sebagai header Authorization.

const BE_URL = (process.env.BE_URL ?? "http://localhost:4000").replace(/\/+$/, "");
/** Kunci internal yang sama dengan INTERNAL_API_KEY di backend; tanpa kunci ini backend menolak request. */
const KUNCI_INTERNAL = process.env.INTERNAL_API_KEY?.trim() ?? "";
/** Jumlah reverse proxy tepercaya di depan frontend (mis. 1 untuk Nginx). IP pengunjung diambil dari entri itu. */
const JUMLAH_PROXY = Math.max(1, Number(process.env.TRUSTED_PROXY_COUNT) || 1);

/**
 * IP pengunjung dari X-Forwarded-For. Entri paling depan bisa dikarang pengunjung sendiri, jadi yang dipakai
 * adalah entri yang ditambahkan proxy tepercaya (dihitung dari belakang).
 */
function ipPengunjung(forwardedFor: string | null, realIp: string | null) {
  const daftar = (forwardedFor ?? "")
    .split(",")
    .map((bagian) => bagian.trim())
    .filter(Boolean);
  return (daftar[Math.max(0, daftar.length - JUMLAH_PROXY)] ?? realIp ?? "").trim();
}

/** Balasan backend dengan status selain 2xx. */
export class GalatApi extends Error {
  constructor(
    pesan: string,
    readonly status: number,
  ) {
    super(pesan);
  }
}

async function headerDasar() {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const ip = ipPengunjung(headerStore.get("x-forwarded-for"), headerStore.get("x-real-ip"));
  const hasil: Record<string, string> = { Accept: "application/json" };
  if (KUNCI_INTERNAL) hasil["X-Datains-Kunci"] = KUNCI_INTERNAL;
  if (token) hasil.Authorization = `Bearer ${token}`;
  if (ip) hasil["X-Forwarded-For"] = ip;
  return hasil;
}

const BATAS_WAKTU_MS = 15_000;
const JEDA_ULANG_MS = 300;
const STATUS_SEMENTARA = new Set([502, 503, 504]);

/** Request mentah ke backend (mis. unduhan CSV). `path` tanpa awalan /api, mis. "/admin/data". */
export async function apiFetch(path: string, init: { method?: string; body?: unknown } = {}): Promise<Response> {
  const method = (init.method ?? "GET").toUpperCase();
  const bolehUlang = method === "GET" || method === "HEAD";
  const maksPercobaan = bolehUlang ? 2 : 1;
  const header = await headerDasar();
  let body: BodyInit | undefined;
  if (init.body instanceof FormData) body = init.body;
  else if (init.body !== undefined) {
    header["Content-Type"] = "application/json";
    body = JSON.stringify(init.body);
  }

  let galatTerakhir: unknown;
  for (let percobaan = 1; percobaan <= maksPercobaan; percobaan++) {
    try {
      const response = await fetch(`${BE_URL}/api${path}`, {
        method,
        headers: header,
        body,
        cache: "no-store",
        signal: AbortSignal.timeout(BATAS_WAKTU_MS),
      });
      if (bolehUlang && percobaan < maksPercobaan && STATUS_SEMENTARA.has(response.status)) {
        await new Promise((resolve) => setTimeout(resolve, JEDA_ULANG_MS));
        continue;
      }
      return response;
    } catch (error) {
      galatTerakhir = error;
      if (percobaan < maksPercobaan) {
        await new Promise((resolve) => setTimeout(resolve, JEDA_ULANG_MS));
        continue;
      }
    }
  }

  console.error(`[datains] Backend tidak bisa dihubungi (${BE_URL}):`, galatTerakhir);
  throw new GalatApi("Server backend Datains tidak bisa dihubungi. Coba lagi beberapa saat lagi.", 503);
}

async function baca<T>(response: Response): Promise<T> {
  const isi = (await response.json().catch(() => null)) as unknown;
  if (!response.ok) {
    const pesan = isi && typeof isi === "object" && "error" in isi ? String((isi as { error: unknown }).error) : `Backend membalas HTTP ${response.status}.`;
    throw new GalatApi(pesan, response.status);
  }
  return isi as T;
}

/** GET JSON; melempar GalatApi bila gagal. */
export async function apiGet<T>(path: string): Promise<T> {
  return baca<T>(await apiFetch(path));
}

/** GET JSON; null bila datanya tidak ada (404). */
export async function apiGetAtauNull<T>(path: string): Promise<T | null> {
  const response = await apiFetch(path);
  if (response.status === 404) return null;
  return baca<T>(response);
}

/** POST/PUT/PATCH/DELETE dengan body JSON atau FormData; melempar GalatApi bila gagal. */
export async function apiKirim<T>(method: "POST" | "PUT" | "PATCH" | "DELETE", path: string, body?: unknown): Promise<T> {
  return baca<T>(await apiFetch(path, { method, body }));
}

/** Ubah bagian path agar aman ditaruh di URL. */
export const seg = (value: string) => encodeURIComponent(value);
