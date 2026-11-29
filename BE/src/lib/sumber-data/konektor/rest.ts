import { kelompokkan } from "./agregasi";
import { CONNECT_TIMEOUT_MS, QUERY_TIMEOUT_MS, normalisasiNilai, type KonfigurasiKoneksi, type Konektor, type NilaiSel } from "./types";

/**
 * Konektor REST API generik (mis. SINTA, sistem internal kampus yang punya API JSON).
 * Di sumber data: host = URL dasar API; kredensial dipakai sebagai berikut:
 *   - username + password  → Basic auth
 *   - password saja        → "Authorization: Bearer <password>"
 *   - skema diisi          → password dikirim di header bernama <skema> (mis. X-API-Key)
 * Setiap dataset menyimpan JSON RestQuery berikut.
 */
export interface RestQuery {
  /** Path endpoint relatif terhadap URL dasar, mis. "/v1/mahasiswa?status=aktif". */
  path: string;
  /** Lokasi array data di balasan JSON, dengan titik: "data.items". Kosong = balasan itu sendiri. */
  jalur: string;
  /** Kolom pengelompokan; bila diisi, hasilnya jumlah baris per kelompok. */
  kelompok: string[];
  /** Nama parameter nomor halaman (mis. "page") bila API memakai paginasi; kosong = satu permintaan. */
  parameterHalaman: string;
}

const MAX_HALAMAN = 200;
const MAX_AMBIL = 200_000;

export function parseRestQuery(text: string): RestQuery {
  const raw = JSON.parse(text) as Partial<RestQuery>;
  return {
    path: String(raw.path ?? ""),
    jalur: String(raw.jalur ?? ""),
    kelompok: Array.isArray(raw.kelompok) ? raw.kelompok.map(String) : [],
    parameterHalaman: String(raw.parameterHalaman ?? ""),
  };
}

function urlDasar(config: KonfigurasiKoneksi) {
  const host = config.host.trim().replace(/\/+$/, "");
  if (/^https?:\/\//i.test(host)) return host;
  return `${config.ssl ? "https" : "http"}://${host}:${config.port}`;
}

function headers(config: KonfigurasiKoneksi): Record<string, string> {
  const hasil: Record<string, string> = { Accept: "application/json", "User-Agent": "Datains" };
  if (config.username && config.password) {
    hasil.Authorization = `Basic ${Buffer.from(`${config.username}:${config.password}`).toString("base64")}`;
  } else if (config.password) {
    if (config.skema) hasil[config.skema] = config.password;
    else hasil.Authorization = `Bearer ${config.password}`;
  }
  return hasil;
}

async function ambil(url: string, config: KonfigurasiKoneksi, timeoutMs: number) {
  const response = await fetch(url, { headers: headers(config), signal: AbortSignal.timeout(timeoutMs) });
  if (response.status === 401 || response.status === 403) throw new Error(`Akses ditolak API (HTTP ${response.status}). Periksa token/API key.`);
  if (!response.ok) throw new Error(`API membalas HTTP ${response.status} untuk ${new URL(url).pathname}.`);
  try {
    return await response.json();
  } catch {
    throw new Error("Balasan API bukan JSON.");
  }
}

function ambilJalur(data: unknown, jalur: string): Record<string, unknown>[] {
  let isi = data;
  for (const bagian of jalur.split(".").filter(Boolean)) {
    isi = isi && typeof isi === "object" ? (isi as Record<string, unknown>)[bagian] : undefined;
  }
  if (Array.isArray(isi)) return isi.filter((item) => item && typeof item === "object") as Record<string, unknown>[];
  if (isi && typeof isi === "object") return [isi as Record<string, unknown>];
  throw new Error(jalur ? `Tidak ada data di jalur "${jalur}" pada balasan API.` : "Balasan API bukan daftar data. Isi lokasi data (mis. data.items).");
}

/** Objek bertingkat diratakan satu-dua tingkat: { prodi: { nama } } → prodi_nama. */
function ratakan(row: Record<string, unknown>, awalan = "", tingkat = 0): Record<string, unknown> {
  const hasil: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    const nama = awalan ? `${awalan}_${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date) && tingkat < 2) {
      Object.assign(hasil, ratakan(value as Record<string, unknown>, nama, tingkat + 1));
    } else {
      hasil[nama] = value;
    }
  }
  return hasil;
}

function nilaiRest(value: unknown): NilaiSel {
  return Array.isArray(value) ? value.length : normalisasiNilai(value);
}

export const restKonektor: Konektor = {
  validasi(text) {
    let query: RestQuery;
    try {
      query = parseRestQuery(text);
    } catch {
      return { error: "Konfigurasi endpoint API tidak valid." };
    }
    const path = query.path.trim();
    if (path && (!path.startsWith("/") || /\s/.test(path) || path.length > 500)) return { error: "Path harus diawali / dan tanpa spasi, mis. /v1/mahasiswa." };
    if (!/^[\w.]{0,100}$/.test(query.jalur)) return { error: "Lokasi data hanya boleh huruf, angka, garis bawah, dan titik." };
    if (query.kelompok.length > 10 || query.kelompok.some((key) => !/^[\w.]{1,80}$/.test(key))) return { error: "Kolom pengelompokan tidak valid." };
    if (!/^\w{0,40}$/.test(query.parameterHalaman)) return { error: "Nama parameter halaman tidak valid." };
    return { query: JSON.stringify({ path, jalur: query.jalur, kelompok: query.kelompok, parameterHalaman: query.parameterHalaman }) };
  },

  async uji(config) {
    // Cukup pastikan server API bisa dijangkau dan kredensial tidak ditolak.
    const response = await fetch(urlDasar(config), { headers: headers(config), signal: AbortSignal.timeout(CONNECT_TIMEOUT_MS) });
    if (response.status === 401 || response.status === 403) throw new Error(`Akses ditolak API (HTTP ${response.status}). Periksa token/API key.`);
  },

  async jalankan(config, text, batasBaris) {
    const query = parseRestQuery(text);
    const target = query.kelompok.length ? MAX_AMBIL : batasBaris + 1;
    const mentah: Record<string, unknown>[] = [];

    for (let halaman = 1; halaman <= (query.parameterHalaman ? MAX_HALAMAN : 1); halaman++) {
      const url = new URL(urlDasar(config) + query.path);
      if (query.parameterHalaman) url.searchParams.set(query.parameterHalaman, String(halaman));
      const isi = ambilJalur(await ambil(url.toString(), config, QUERY_TIMEOUT_MS), query.jalur);
      mentah.push(...isi.map((row) => ratakan(row)));
      if (isi.length === 0 || mentah.length >= target) break;
    }
    if (mentah.length >= MAX_AMBIL) throw new Error(`Data API lebih dari ${MAX_AMBIL.toLocaleString("id-ID")} baris. Persempit dengan parameter di path.`);

    return kelompokkan(mentah, query.kelompok, batasBaris, nilaiRest, query.path || "API");
  },
};
