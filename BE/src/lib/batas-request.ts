// Pembatas jumlah request per alamat IP (jendela tetap 1 menit), agar satu pengunjung tidak bisa
// membanjiri backend. Disimpan di memori proses; berlaku per instance backend.

const JENDELA_MS = 60_000;
const MAKS_ENTRI = 20_000;

/** Batas request per menit per IP untuk tiap kelompok endpoint. */
export const BATAS_PER_MENIT = {
  publik: 300,
  /** Hanya POST /api/auth/login; cek sesi & logout masuk kelompok admin. */
  auth: 20,
  admin: 600,
} as const;

export type KelompokBatas = keyof typeof BATAS_PER_MENIT;

const hitungan = new Map<string, { jumlah: number; mulai: number }>();

function bersihkan(sekarang: number) {
  if (hitungan.size < MAKS_ENTRI) return;
  for (const [kunci, isi] of hitungan) if (sekarang - isi.mulai >= JENDELA_MS) hitungan.delete(kunci);
  while (hitungan.size >= MAKS_ENTRI) hitungan.delete(hitungan.keys().next().value!);
}

/** Catat satu request; mengembalikan detik tunggu bila batas terlampaui, atau null bila boleh lanjut. */
export function catatRequest(kelompok: KelompokBatas, ip: string, sekarang = Date.now()): number | null {
  bersihkan(sekarang);
  const kunci = `${kelompok}|${ip}`;
  let isi = hitungan.get(kunci);
  if (!isi || sekarang - isi.mulai >= JENDELA_MS) {
    isi = { jumlah: 0, mulai: sekarang };
    hitungan.set(kunci, isi);
  }
  isi.jumlah += 1;
  if (isi.jumlah <= BATAS_PER_MENIT[kelompok]) return null;
  return Math.max(1, Math.ceil((isi.mulai + JENDELA_MS - sekarang) / 1000));
}
