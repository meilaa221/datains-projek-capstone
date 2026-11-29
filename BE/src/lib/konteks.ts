import { AsyncLocalStorage } from "node:async_hooks";
import type { Sesi } from "@/lib/auth";

// Data per request (sesi login & alamat IP pengunjung) yang diisi middleware API, supaya fungsi
// layanan bisa memanggil getSesi()/catat() tanpa harus menerima objek request.
export interface KonteksRequest {
  /** Token sesi dari header Authorization (diteruskan frontend dari cookie admin). */
  token: string | null;
  alamatIp: string;
  /** Hasil getSesi() yang sudah dihitung, agar database tidak ditanya berulang dalam satu request. */
  sesi?: Promise<Sesi | null>;
}

export const konteks = new AsyncLocalStorage<KonteksRequest>();

export function konteksSekarang(): KonteksRequest {
  return konteks.getStore() ?? { token: null, alamatIp: "" };
}
