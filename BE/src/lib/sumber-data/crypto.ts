import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

// Format tersimpan: v1:<iv base64url>:<auth tag base64url>:<ciphertext base64url> (AES-256-GCM).
const VERSION = "v1";

function key() {
  const secret = process.env.SUMBER_DATA_SECRET;
  if (!secret) throw new Error("SUMBER_DATA_SECRET belum diatur di .env.local");
  return createHash("sha256").update(secret).digest();
}

export function encryptSecret(plain: string) {
  if (!plain) return "";
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [VERSION, iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), encrypted.toString("base64url")].join(":");
}

export function decryptSecret(stored: string) {
  if (!stored) return "";
  const [version, iv, tag, data] = stored.split(":");
  if (version !== VERSION || !iv || !tag || !data) throw new Error("Format password tersimpan tidak dikenali.");
  try {
    const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64url"));
    decipher.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
  } catch {
    throw new Error("Password tersimpan tidak bisa dibuka. Apakah SUMBER_DATA_SECRET diganti? Masukkan ulang password sumber ini.");
  }
}
