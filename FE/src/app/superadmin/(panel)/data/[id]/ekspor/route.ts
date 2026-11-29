import { apiFetch } from "@/lib/api";
import { teruskanUnduhan } from "@/lib/unduhan";

/** Unduh isi dataset sebagai CSV (dibuat backend, terbuka langsung di Excel). Untuk semua pengguna panel yang login. */
export async function GET(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  return teruskanUnduhan(await apiFetch(`/admin/data/${encodeURIComponent(id)}/ekspor`));
}
