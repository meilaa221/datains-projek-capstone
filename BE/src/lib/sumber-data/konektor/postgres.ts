import { Client, types, type CustomTypesConfig } from "pg";
import { CONNECT_TIMEOUT_MS, QUERY_TIMEOUT_MS, bungkusQuery, normalisasiNilai, tipeKolom, type KonfigurasiKoneksi, type Konektor } from "./types";
import { validasiSql } from "./sql";

const PG_INT8 = 20;
const PG_NUMERIC = 1700;

// Bawaan pg mengembalikan bigint (mis. hasil COUNT) dan numeric sebagai string; di sini dijadikan angka.
const typeParsers = {
  getTypeParser(oid: number, format?: "text" | "binary") {
    if (oid === PG_INT8 || oid === PG_NUMERIC) return (value: string) => Number(value);
    return types.getTypeParser(oid, format as "text");
  },
} as CustomTypesConfig;

async function withClient<T>(config: KonfigurasiKoneksi, fn: (client: Client) => Promise<T>) {
  const client = new Client({
    host: config.host,
    port: config.port,
    database: config.database || undefined,
    user: config.username || undefined,
    password: config.password || undefined,
    ssl: config.ssl ? { rejectUnauthorized: false } : undefined,
    connectionTimeoutMillis: CONNECT_TIMEOUT_MS,
    statement_timeout: QUERY_TIMEOUT_MS,
    query_timeout: QUERY_TIMEOUT_MS + 5_000,
    application_name: "datains",
    types: typeParsers,
  });
  // Tanpa listener ini, koneksi yang putus di tengah jalan membuat proses Node crash.
  client.on("error", () => {});
  await client.connect();
  try {
    return await fn(client);
  } finally {
    await client.end().catch(() => {});
  }
}

export const postgresKonektor: Konektor = {
  validasi: validasiSql,

  async uji(config) {
    await withClient(config, (client) => client.query("SELECT 1"));
  },

  async jalankan(config, sql, batasBaris) {
    return withClient(config, async (client) => {
      await client.query("BEGIN READ ONLY");
      try {
        if (config.skema) await client.query("SELECT set_config('search_path', $1, true)", [config.skema]);
        const result = await client.query(bungkusQuery(sql, batasBaris));
        const kolom = result.fields.map((field) => field.name);
        const rows = result.rows.slice(0, batasBaris).map((row) =>
          Object.fromEntries(kolom.map((name) => [name, normalisasiNilai(row[name])])),
        );
        return { kolom, rows, terpotong: result.rows.length > batasBaris };
      } finally {
        await client.query("ROLLBACK").catch(() => {});
      }
    });
  },

  jelajah: {
    dialek: "postgres",
    async daftarTabel(config) {
      return withClient(config, async (client) => {
        const result = await client.query(
          `SELECT c.relname AS nama, c.relkind AS jenis, c.reltuples::bigint AS baris
           FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
           WHERE n.nspname = $1 AND c.relkind IN ('r', 'v', 'm', 'p') AND has_table_privilege(c.oid, 'SELECT')
           ORDER BY c.relname`,
          [config.skema || "public"],
        );
        return result.rows.map((row) => ({
          nama: String(row.nama),
          jenis: row.jenis === "v" || row.jenis === "m" ? ("view" as const) : ("tabel" as const),
          perkiraanBaris: row.baris === null || Number(row.baris) < 0 ? null : Number(row.baris),
        }));
      });
    },
    async kolomTabel(config, tabel) {
      return withClient(config, async (client) => {
        const skema = config.skema || "public";
        const [kolom, kunci] = await Promise.all([
          client.query(
            "SELECT column_name AS nama, data_type AS tipe FROM information_schema.columns WHERE table_schema = $1 AND table_name = $2 ORDER BY ordinal_position",
            [skema, tabel],
          ),
          client.query(
            `SELECT a.attname AS nama FROM pg_index i
             JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
             WHERE i.indisprimary AND i.indrelid = (quote_ident($1) || '.' || quote_ident($2))::regclass`,
            [skema, tabel],
          ),
        ]);
        const pk = new Set(kunci.rows.map((row) => String(row.nama)));
        return kolom.rows.map((row) => ({ nama: String(row.nama), tipe: tipeKolom(String(row.tipe)), tipeAsli: String(row.tipe), kunciUtama: pk.has(String(row.nama)) }));
      });
    },
    async relasiTabel(config, tabel) {
      return withClient(config, async (client) => {
        const result = await client.query(
          `SELECT a.attname AS kolom, cf.relname AS tabel, af.attname AS tujuan
           FROM pg_constraint k
           JOIN pg_class c ON c.oid = k.conrelid JOIN pg_namespace n ON n.oid = c.relnamespace
           JOIN pg_class cf ON cf.oid = k.confrelid
           JOIN pg_attribute a ON a.attrelid = k.conrelid AND a.attnum = k.conkey[1]
           JOIN pg_attribute af ON af.attrelid = k.confrelid AND af.attnum = k.confkey[1]
           WHERE k.contype = 'f' AND n.nspname = $1 AND c.relname = $2`,
          [config.skema || "public", tabel],
        );
        return result.rows.map((row) => ({ kolom: String(row.kolom), tabel: String(row.tabel), kolomTujuan: String(row.tujuan) }));
      });
    },
  },
};
