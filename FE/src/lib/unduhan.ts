import "server-only";

/**
 * Teruskan file unduhan (CSV) dari backend ke browser apa adanya. Bila backend menolak
 * (belum login, bukan superadmin, data tidak ada), balas 404 seperti halaman panel lainnya.
 */
export function teruskanUnduhan(response: Response): Response {
  if (!response.ok) return new Response("Not Found", { status: 404 });
  const headers = new Headers({ "Cache-Control": "no-store" });
  for (const nama of ["Content-Type", "Content-Disposition"]) {
    const nilai = response.headers.get(nama);
    if (nilai) headers.set(nama, nilai);
  }
  return new Response(response.body, { status: 200, headers });
}
