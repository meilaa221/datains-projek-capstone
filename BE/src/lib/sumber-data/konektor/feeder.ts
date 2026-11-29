import { FEEDER_PATH_BAWAAN } from "@/shared/sumber-data";
import { kelompokkan } from "./agregasi";
import { CONNECT_TIMEOUT_MS, QUERY_TIMEOUT_MS, normalisasiNilai, type KonfigurasiKoneksi, type Konektor, type NilaiSel } from "./types";

/**
 * Konektor web service Neo Feeder PDDikti. Setiap perguruan tinggi wajib menjalankan Neo Feeder,
 * jadi konektor ini bisa langsung dipakai di kampus mana pun.
 *
 * Semua permintaan berupa POST JSON ke satu endpoint (bawaan: http://<host>:3003/ws/live2.php):
 *   { act: "GetToken", username, password }            → data.token
 *   { act: "GetListMahasiswa", token, filter, limit, offset } → data: [...]
 * Balasan selalu { error_code, error_desc, data }; error_code 0 berarti berhasil.
 */

const UKURAN_HALAMAN = 2000;
/** Batas data mentah yang ditarik sebelum dikelompokkan, supaya memori server tetap aman. */
const MAX_AMBIL = 200_000;

export interface FeederQuery {
  /** Nama operasi Feeder. Hanya operasi baca (diawali "Get") yang diizinkan. */
  act: string;
  /** Filter bawaan Feeder, mis. "id_periode='20241'". */
  filter: string;
  /** Kolom pengelompokan; bila diisi, hasilnya jumlah baris per kelompok (kolom "jumlah"). */
  kelompok: string[];
}

export function parseFeederQuery(text: string): FeederQuery {
  const raw = JSON.parse(text) as Partial<FeederQuery>;
  return {
    act: String(raw.act ?? ""),
    filter: String(raw.filter ?? ""),
    kelompok: Array.isArray(raw.kelompok) ? raw.kelompok.map(String) : [],
  };
}

function endpoint(config: KonfigurasiKoneksi) {
  // Admin sering menempelkan URL lengkap; ambil host-nya saja.
  const host = config.host.replace(/^https?:\/\//i, "").replace(/\/.*$/, "").replace(/:\d+$/, "");
  const path = config.database.trim() || FEEDER_PATH_BAWAAN;
  return `${config.ssl ? "https" : "http"}://${host}:${config.port}${path.startsWith("/") ? path : `/${path}`}`;
}

async function panggil(url: string, body: Record<string, unknown>, timeoutMs: number) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error(`Web service Feeder membalas HTTP ${response.status}. Periksa host, port, dan path.`);
  let json: { error_code?: number | string; error_desc?: string; data?: unknown };
  try {
    json = (await response.json()) as typeof json;
  } catch {
    throw new Error("Balasan bukan JSON. Pastikan alamat mengarah ke web service Neo Feeder (mis. /ws/live2.php).");
  }
  if (Number(json.error_code ?? 0) !== 0) throw new Error(`Feeder: ${json.error_desc || `galat ${json.error_code}`}`);
  return json.data;
}

async function ambilToken(url: string, config: KonfigurasiKoneksi) {
  const data = (await panggil(url, { act: "GetToken", username: config.username, password: config.password }, CONNECT_TIMEOUT_MS)) as
    | { token?: string }
    | undefined;
  if (!data?.token) throw new Error("Feeder tidak mengembalikan token. Periksa username dan password Feeder.");
  return data.token;
}

// Angka dari Feeder umumnya dikirim sebagai teks. Kode panjang (NIM, NIK) atau berawalan 0 tetap teks.
function nilaiFeeder(value: unknown): NilaiSel {
  if (typeof value === "string" && /^-?\d{1,9}(\.\d+)?$/.test(value) && !/^-?0\d/.test(value)) return Number(value);
  return normalisasiNilai(value);
}

export const feederKonektor: Konektor = {
  validasi(text) {
    let query: FeederQuery;
    try {
      query = parseFeederQuery(text);
    } catch {
      return { error: "Konfigurasi data Feeder tidak valid." };
    }
    if (!/^Get[A-Za-z0-9_]{1,60}$/.test(query.act)) return { error: "Pilih jenis data Feeder. Hanya operasi baca (Get...) yang diizinkan." };
    if (query.filter.length > 1000) return { error: "Filter terlalu panjang." };
    if (query.kelompok.length > 10 || query.kelompok.some((key) => !/^[A-Za-z0-9_]{1,60}$/.test(key))) {
      return { error: "Kolom pengelompokan tidak valid." };
    }
    return { query: JSON.stringify({ act: query.act, filter: query.filter.trim(), kelompok: query.kelompok }) };
  },

  async uji(config) {
    await ambilToken(endpoint(config), config);
  },

  async jalankan(config, text, batasBaris) {
    const query = parseFeederQuery(text);
    const url = endpoint(config);
    const token = await ambilToken(url, config);
    // Tanpa pengelompokan cukup ambil secukupnya; dengan pengelompokan semua data perlu ditarik dulu.
    const target = query.kelompok.length ? MAX_AMBIL : batasBaris + 1;

    const mentah: Record<string, unknown>[] = [];
    for (let offset = 0; offset < target; offset += UKURAN_HALAMAN) {
      const limit = Math.min(UKURAN_HALAMAN, target - offset);
      const data = await panggil(url, { act: query.act, token, filter: query.filter, order: "", limit, offset }, QUERY_TIMEOUT_MS);
      const halaman = Array.isArray(data) ? (data as Record<string, unknown>[]) : data && typeof data === "object" ? [data as Record<string, unknown>] : [];
      mentah.push(...halaman);
      if (halaman.length < limit) break;
      if (mentah.length >= MAX_AMBIL) throw new Error(`Data Feeder lebih dari ${MAX_AMBIL.toLocaleString("id-ID")} baris. Persempit dengan filter.`);
    }

    return kelompokkan(mentah, query.kelompok, batasBaris, nilaiFeeder, query.act);
  },
};
