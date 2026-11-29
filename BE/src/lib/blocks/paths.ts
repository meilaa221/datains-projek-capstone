const RESERVED_PREFIXES = ["/superadmin", "/api", "/_next"];

/** Merapikan dan memvalidasi alamat halaman dashboard. Mengembalikan pesan kesalahan bila tidak valid. */
export function normalizePagePath(input: string): { path: string } | { error: string } {
  let path = input.trim().toLowerCase();
  if (!path.startsWith("/")) path = `/${path}`;
  if (path.length > 1) path = path.replace(/\/+$/, "");

  if (!/^\/[a-z0-9\-/]*$/.test(path) || path.includes("//")) {
    return { error: "Alamat hanya boleh berisi huruf kecil, angka, tanda minus, dan garis miring. Contoh: /mahasiswa/jumlah" };
  }
  if (RESERVED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return { error: "Alamat tersebut dipakai sistem dan tidak bisa digunakan untuk halaman dashboard." };
  }
  const loginPath = process.env.ADMIN_LOGIN_PATH;
  if (loginPath && path === `/${loginPath}`) {
    return { error: "Alamat tersebut dipakai sistem dan tidak bisa digunakan untuk halaman dashboard." };
  }
  if (/^\/dosen\/profil\/[^/]+$/.test(path)) {
    return { error: "Alamat /dosen/profil/... dipakai untuk halaman detail profil dosen." };
  }
  return { path };
}
