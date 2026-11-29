import { requireSesi } from "@/lib/auth";

/**
 * Wajib dipanggil di awal setiap layanan panel admin yang mengubah data.
 * Mengizinkan Superadmin dan Editor; akun Pimpinan hanya bisa melihat.
 */
export async function requireAdmin() {
  return requireSesi(["SUPERADMIN", "EDITOR"]);
}

/** Untuk fitur yang menyentuh kredensial & akun: sumber data, pengguna, pengaturan, log. */
export async function requireSuperadmin() {
  return requireSesi(["SUPERADMIN"]);
}
