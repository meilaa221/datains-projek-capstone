import { apiFetch } from "@/lib/api";
import { teruskanUnduhan } from "@/lib/unduhan";

/** Unduh log aktivitas (sesuai filter yang sedang aktif) sebagai CSV. Khusus superadmin (diperiksa backend). */
export async function GET(request: Request) {
  return teruskanUnduhan(await apiFetch(`/admin/log/ekspor${new URL(request.url).search}`));
}
