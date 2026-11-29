// Cookie sesi panel admin. Isinya token yang diterbitkan backend saat login (ditandatangani backend
// dengan ADMIN_SESSION_SECRET); frontend hanya menyimpan dan meneruskannya, tidak memegang kuncinya.

const produksi = process.env.NODE_ENV === "production";

/**
 * Di produksi memakai awalan __Host-: browser hanya menerima cookie ini lewat HTTPS, untuk seluruh situs,
 * dan tidak bisa ditimpa subdomain lain.
 */
export const ADMIN_SESSION_COOKIE = produksi ? "__Host-datains_sesi" : "admin_session";

/** Opsi cookie sesi; `maxAge: 0` untuk menghapusnya (opsi harus sama agar browser mau menghapus cookie __Host-). */
export function opsiCookieSesi(maxAge: number) {
  return { httpOnly: true, secure: produksi, sameSite: "strict" as const, path: "/", maxAge };
}

/**
 * Pemeriksaan cepat untuk proxy: token berbentuk benar dan belum kedaluwarsa. Tanda tangan, status aktif,
 * dan peran akun diperiksa backend di setiap request (layout panel memanggil /auth/sesi), jadi token
 * palsu hanya membuat proxy meneruskan request ke layout yang lalu membalas 404.
 */
export function isValidAdminSession(token: string | undefined) {
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  try {
    const { uid, jti, ver, expiresAt } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof uid === "string" && uid !== "" && typeof jti === "string" && typeof ver === "string" && typeof expiresAt === "number" && expiresAt > Date.now();
  } catch {
    return false;
  }
}
