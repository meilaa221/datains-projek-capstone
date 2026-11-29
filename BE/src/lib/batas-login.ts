// Pembatas percobaan login (anti tebak kata sandi). Disimpan di memori proses: cukup untuk satu instance
// backend; bila backend dijalankan lebih dari satu instance, tiap instance menghitung sendiri.
//
// Aturan dalam jendela 15 menit:
//   - 5 kali gagal untuk pasangan (IP, username)  → pasangan itu dikunci
//   - 20 kali gagal dari satu IP                  → IP itu dikunci
//   - 30 kali gagal untuk satu username dari IP mana pun → username itu dikunci (serangan tersebar)
// Login berhasil menghapus hitungan pasangan (IP, username) tersebut.

const JENDELA_MS = 15 * 60 * 1000;
const MAKS_PER_AKUN = 5;
const MAKS_PER_IP = 20;
const MAKS_PER_NAMA = 30;
const MAKS_ENTRI = 10_000;

type Catatan = { gagal: number; mulai: number };
const catatan = new Map<string, Catatan>();

const kunciAkun = (ip: string, username: string) => `a|${ip}|${username.trim().toLowerCase()}`;
const kunciIp = (ip: string) => `i|${ip}`;
const kunciNama = (username: string) => `n|${username.trim().toLowerCase()}`;

function ambil(kunci: string, sekarang: number): Catatan | null {
  const isi = catatan.get(kunci);
  if (!isi) return null;
  if (sekarang - isi.mulai >= JENDELA_MS) {
    catatan.delete(kunci);
    return null;
  }
  return isi;
}

function bersihkan(sekarang: number) {
  if (catatan.size < MAKS_ENTRI) return;
  for (const [kunci, isi] of catatan) if (sekarang - isi.mulai >= JENDELA_MS) catatan.delete(kunci);
  // Masih penuh (serangan dari banyak IP): buang entri tertua agar memori tetap terbatas.
  while (catatan.size >= MAKS_ENTRI) catatan.delete(catatan.keys().next().value!);
}

/** Sisa menit blokir bila login harus ditolak, atau null bila boleh mencoba. */
export function cekBatasLogin(ip: string, username: string, sekarang = Date.now()): number | null {
  const akun = ambil(kunciAkun(ip, username), sekarang);
  const perIp = ambil(kunciIp(ip), sekarang);
  const perNama = ambil(kunciNama(username), sekarang);
  const terblokir = [
    akun && akun.gagal >= MAKS_PER_AKUN ? akun : null,
    perIp && perIp.gagal >= MAKS_PER_IP ? perIp : null,
    perNama && perNama.gagal >= MAKS_PER_NAMA ? perNama : null,
  ].filter(Boolean) as Catatan[];
  if (!terblokir.length) return null;
  const selesai = Math.max(...terblokir.map((isi) => isi.mulai + JENDELA_MS));
  return Math.max(1, Math.ceil((selesai - sekarang) / 60_000));
}

/** Catat satu login gagal; mengembalikan sisa percobaan untuk pasangan (IP, username) itu. */
export function catatLoginGagal(ip: string, username: string, sekarang = Date.now()): number {
  bersihkan(sekarang);
  let sisa = MAKS_PER_AKUN;
  for (const [kunci, maks] of [
    [kunciAkun(ip, username), MAKS_PER_AKUN],
    [kunciIp(ip), MAKS_PER_IP],
    [kunciNama(username), MAKS_PER_NAMA],
  ] as const) {
    const isi = ambil(kunci, sekarang) ?? { gagal: 0, mulai: sekarang };
    isi.gagal += 1;
    catatan.set(kunci, isi);
    if (maks === MAKS_PER_AKUN) sisa = Math.max(0, maks - isi.gagal);
  }
  return sisa;
}

export function resetLogin(ip: string, username: string) {
  catatan.delete(kunciAkun(ip, username));
}
