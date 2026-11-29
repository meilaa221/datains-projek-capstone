// Membuat nilai ADMIN_PASSWORD_HASH untuk .env.local.
// Pemakaian: node scripts/hash-admin-password.mjs "password-baru"
import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];
if (!password) {
  console.error('Pemakaian: node scripts/hash-admin-password.mjs "password-baru"');
  process.exit(1);
}

const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt.toString("hex")}:${hash.toString("hex")}`);
