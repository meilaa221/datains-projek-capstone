import {
  ADMIN_SESSION_MAX_AGE,
  ENV_ADMIN_ID,
  createAdminSessionToken,
  parseAdminSession,
  sidikSandi,
  verifyAdminCredentials,
  verifyDummyPassword,
  verifyPassword,
} from "@/lib/admin-session";
import { catat } from "@/lib/audit";
import { catatLoginGagal, cekBatasLogin, resetLogin } from "@/lib/batas-login";
import { konteksSekarang } from "@/lib/konteks";
import { cabutToken } from "@/lib/sesi-dicabut";
import { getSesi } from "@/lib/auth";
import { getPengaturan } from "@/lib/pengaturan";
import { prisma } from "@/lib/prisma";

export type HasilLogin = { error: string } | { token: string; maxAge: number };

/** Cocokkan ke akun di database dulu, lalu ke akun superadmin cadangan dari .env. */
async function autentikasi(username: string, password: string): Promise<{ uid: string; ver: string } | null> {
  const pengguna = await prisma.pengguna.findUnique({ where: { email: username.toLowerCase() } });
  if (pengguna) {
    if (!verifyPassword(password, pengguna.passwordHash) || !pengguna.aktif) return null;
    await prisma.pengguna.update({ where: { id: pengguna.id }, data: { terakhirLogin: new Date() } });
    return { uid: pengguna.id, ver: sidikSandi(pengguna.passwordHash) };
  }
  if (verifyAdminCredentials(username, password)) return { uid: ENV_ADMIN_ID, ver: sidikSandi(process.env.ADMIN_PASSWORD_HASH ?? "") };
  verifyDummyPassword(password);
  return null;
}

/** Periksa akun lalu terbitkan token sesi; frontend menyimpannya di cookie httpOnly. */
export async function login(usernameInput: string, passwordInput: string): Promise<HasilLogin> {
  const username = String(usernameInput ?? "").trim();
  const password = String(passwordInput ?? "");

  if (!username || !password) {
    return { error: "Username dan kata sandi wajib diisi." };
  }

  // Anti tebak kata sandi: tolak sebelum memeriksa akun bila sudah terlalu sering gagal.
  const ip = konteksSekarang().alamatIp || "tanpa-ip";
  const menitBlokir = cekBatasLogin(ip, username);
  if (menitBlokir !== null) {
    await catat("Login diblokir sementara", { objek: username.slice(0, 120), berhasil: false, sesi: null, namaTamu: username.slice(0, 120) });
    return { error: `Terlalu banyak percobaan login yang gagal. Coba lagi dalam ${menitBlokir} menit.` };
  }

  const akun = await autentikasi(username, password);
  if (!akun) {
    const sisa = catatLoginGagal(ip, username);
    await catat("Percobaan login gagal", { objek: username.slice(0, 120), berhasil: false, sesi: null, namaTamu: username.slice(0, 120) });
    return {
      error:
        sisa === 0
          ? "Username atau kata sandi salah. Login dikunci sementara selama 15 menit karena terlalu banyak percobaan."
          : sisa <= 2
            ? `Username atau kata sandi salah. Sisa ${sisa} percobaan sebelum login dikunci sementara.`
            : "Username atau kata sandi salah.",
    };
  }
  resetLogin(ip, username);

  // Durasi sesi diatur di menu Pengaturan; bawaan 8 jam.
  const { sesiTimeout } = await getPengaturan();
  const maxAge = Number.isFinite(sesiTimeout) && sesiTimeout > 0 ? sesiTimeout * 60 : ADMIN_SESSION_MAX_AGE;
  const pengguna = akun.uid === ENV_ADMIN_ID ? null : await prisma.pengguna.findUnique({ where: { id: akun.uid } });
  await catat("Login berhasil", {
    sesi: pengguna
      ? { id: pengguna.id, nama: pengguna.nama, email: pengguna.email, peran: pengguna.peran }
      : { id: null, nama: username, email: username, peran: "SUPERADMIN" },
  });

  return { token: createAdminSessionToken(akun.uid, akun.ver, maxAge), maxAge };
}

/** Token dicabut agar tidak bisa dipakai lagi walau sempat tersalin; cookie-nya dihapus frontend. */
export async function logout() {
  const sesi = await getSesi();
  const isi = parseAdminSession(konteksSekarang().token ?? undefined);
  if (isi) cabutToken(isi.jti, isi.expiresAt);
  if (sesi) await catat("Logout", { sesi });
}
