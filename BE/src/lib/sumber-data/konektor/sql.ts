const MAX_QUERY_CHARS = 20_000;

/**
 * Pemeriksaan awal query SQL agar admin mendapat pesan yang jelas. Pengaman sebenarnya tetap
 * transaksi READ ONLY di masing-masing konektor.
 */
export function validasiSql(input: string): { query: string } | { error: string } {
  const sql = input.trim().replace(/;\s*$/, "").trim();
  if (!sql) return { error: "Query wajib diisi." };
  if (sql.length > MAX_QUERY_CHARS) return { error: "Query terlalu panjang." };
  const tanpaKomentar = sql
    .replace(/--[^\n]*/g, " ")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .trim();
  if (!/^(select|with)\b/i.test(tanpaKomentar)) return { error: "Hanya query SELECT (atau WITH ... SELECT) yang diizinkan." };
  if (tanpaKomentar.includes(";")) return { error: "Hanya boleh satu query (tanpa tanda ; di tengah)." };
  return { query: sql };
}
