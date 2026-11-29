import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export const ADMIN_SESSION_COOKIE = "admin_session";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 8;
/** Id sesi untuk akun superadmin cadangan dari ADMIN_USERNAME/ADMIN_PASSWORD_HASH di .env. */
export const ENV_ADMIN_ID = "env";

function safeEqual(a: string, b: string) {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  return bufferA.length === bufferB.length && timingSafeEqual(bufferA, bufferB);
}

function sign(payload: string) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("ADMIN_SESSION_SECRET belum diatur di .env.local");
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

// Format ADMIN_PASSWORD_HASH: scrypt:<salt hex>:<hash hex>, dibuat dengan N=16384, r=8, p=1.
export function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt:${salt.toString("hex")}:${hash.toString("hex")}`;
}

// Hash tiruan agar pemeriksaan password tetap memakan waktu yang sama walau akunnya tidak ada.
// Dibuat saat pertama dipakai, bukan saat modul dimuat (modul ini juga dimuat oleh proxy).
let dummyHash: string | undefined;
function getDummyHash() {
  dummyHash ??= hashPassword(randomBytes(16).toString("hex"));
  return dummyHash;
}

export function verifyPassword(password: string, storedHash: string) {
  const [scheme, salt, hash] = (storedHash || getDummyHash()).split(":");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, Buffer.from(salt, "hex"), expected.length, { N: 16384, r: 8, p: 1 });
  return timingSafeEqual(actual, expected);
}

export function verifyAdminCredentials(username: string, password: string) {
  const expectedUsername = process.env.ADMIN_USERNAME;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;
  if (!expectedUsername || !passwordHash) return false;
  // Password tetap diperiksa walau username salah, supaya waktu respons tidak membocorkan username.
  const passwordValid = verifyPassword(password, passwordHash);
  return safeEqual(username, expectedUsername) && passwordValid;
}

/** Jalankan scrypt terhadap hash tiruan (dipakai saat username tidak ditemukan). */
export function verifyDummyPassword(password: string) {
  verifyPassword(password, getDummyHash());
  return false;
}

/**
 * Sidik singkat hash kata sandi, disimpan di token. Saat kata sandi diganti sidiknya berubah, sehingga
 * semua token lama akun itu otomatis tidak berlaku (keluar dari semua perangkat).
 */
export function sidikSandi(passwordHash: string) {
  return createHmac("sha256", "datains-sidik").update(passwordHash).digest("base64url").slice(0, 16);
}

export interface IsiToken {
  /** Id Pengguna, atau ENV_ADMIN_ID untuk akun superadmin dari .env. */
  uid: string;
  /** Id unik token, untuk dicabut saat logout. */
  jti: string;
  /** sidikSandi() saat token dibuat. */
  ver: string;
  expiresAt: number;
}

export function createAdminSessionToken(uid: string, ver: string, maxAgeSeconds = ADMIN_SESSION_MAX_AGE) {
  const isi: IsiToken = { uid, jti: randomBytes(12).toString("base64url"), ver, expiresAt: Date.now() + maxAgeSeconds * 1000 };
  const payload = Buffer.from(JSON.stringify(isi)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

/** Isi token yang tanda tangannya sah dan belum kedaluwarsa; null bila tidak sah. */
export function parseAdminSession(token: string | undefined): IsiToken | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature || !safeEqual(signature, sign(payload))) return null;
  try {
    const isi = JSON.parse(Buffer.from(payload, "base64url").toString()) as Partial<IsiToken>;
    const lengkap = typeof isi.uid === "string" && isi.uid !== "" && typeof isi.jti === "string" && typeof isi.ver === "string" && typeof isi.expiresAt === "number";
    return lengkap && isi.expiresAt! > Date.now() ? (isi as IsiToken) : null;
  } catch {
    return null;
  }
}
