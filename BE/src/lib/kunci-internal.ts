import { timingSafeEqual } from "node:crypto";

// Kunci internal FE → BE. Backend hanya boleh dipanggil oleh server frontend; frontend mengirim kunci ini
// di header X-Datains-Kunci pada setiap request. Request tanpa kunci yang benar ditolak, jadi walau port
// backend sempat terbuka ke jaringan, API-nya tetap tidak bisa dipakai orang lain.
//
// Bila INTERNAL_API_KEY kosong (komputer pengembang), pemeriksaan dilewati dan backend mencatat peringatan.

export const HEADER_KUNCI = "x-datains-kunci";

const kunci = process.env.INTERNAL_API_KEY?.trim() ?? "";

if (!kunci) {
  console.warn("[datains] INTERNAL_API_KEY kosong: backend menerima request dari mana saja. Isi nilainya di produksi.");
}

export const kunciInternalAktif = kunci.length > 0;

/** Benar bila kunci tidak diwajibkan, atau nilai header sama persis dengan INTERNAL_API_KEY. */
export function kunciInternalSah(nilai: string | undefined): boolean {
  if (!kunciInternalAktif) return true;
  if (!nilai) return false;
  const a = Buffer.from(nilai);
  const b = Buffer.from(kunci);
  return a.length === b.length && timingSafeEqual(a, b);
}
