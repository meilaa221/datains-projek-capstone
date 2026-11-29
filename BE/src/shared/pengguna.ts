// Nilai PERAN sama dengan enum Prisma `Peran`; file ini aman dipakai di browser.
export const PERAN = ["SUPERADMIN", "EDITOR", "PIMPINAN"] as const;
export type Peran = (typeof PERAN)[number];

export const MIN_PASSWORD = 10;

const SANDI_UMUM = ["password", "katasandi", "qwerty", "123456", "admin", "datains", "superadmin"];

/** Pesan kesalahan bila kata sandi terlalu lemah, atau null bila boleh dipakai. */
export function cekKataSandi(password: string, email = ""): string | null {
  if (password.length < MIN_PASSWORD) return `Kata sandi minimal ${MIN_PASSWORD} karakter.`;
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) return "Kata sandi harus memuat huruf dan angka.";
  const kecil = password.toLowerCase();
  const namaEmail = email.split("@")[0]?.toLowerCase() ?? "";
  if (namaEmail.length >= 4 && kecil.includes(namaEmail)) return "Kata sandi tidak boleh memuat nama email.";
  if (SANDI_UMUM.some((kata) => kecil.includes(kata))) return "Kata sandi terlalu mudah ditebak. Hindari kata seperti password, admin, atau 123456.";
  if (/^(.)\1+$/.test(password)) return "Kata sandi tidak boleh berisi satu karakter berulang.";
  return null;
}

export const peranLabel: Record<Peran, string> = {
  SUPERADMIN: "Superadmin",
  EDITOR: "Editor",
  PIMPINAN: "Pimpinan",
};

export const peranDeskripsi: Record<Peran, string> = {
  SUPERADMIN: "Semua akses, termasuk sumber data, pengguna, pengaturan, dan log.",
  EDITOR: "Menyusun halaman dashboard, grafik, data, dan menu.",
  PIMPINAN: "Hanya melihat panel (mis. Rektor/Wakil Rektor); tidak bisa mengubah apa pun.",
};

export const peranStyle: Record<Peran, string> = {
  SUPERADMIN: "bg-[#dbe5fb] text-[#1e3a8a]",
  EDITOR: "bg-[#fef3c7] text-[#92400e]",
  PIMPINAN: "bg-[#e3efe8] text-[#005032]",
};

/** Data pengguna yang dikirim ke browser (tanpa hash kata sandi). */
export interface Pengguna {
  id: string;
  nama: string;
  email: string;
  telepon: string;
  unit: string;
  peran: Peran;
  aktif: boolean;
  terakhirLogin: string | null;
}

export interface PenggunaInput {
  nama: string;
  email: string;
  telepon: string;
  unit: string;
  peran: Peran;
  aktif: boolean;
  /** Wajib saat menambah; saat mengubah, kosong berarti kata sandi tidak diganti. */
  password: string;
}
