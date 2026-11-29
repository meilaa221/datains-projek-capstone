import sql from "mssql";
import { validasiSql } from "./sql";
import { CONNECT_TIMEOUT_MS, QUERY_TIMEOUT_MS, normalisasiNilai, tipeKolom, type KonfigurasiKoneksi, type Konektor } from "./types";

async function withPool<T>(config: KonfigurasiKoneksi, fn: (pool: sql.ConnectionPool) => Promise<T>) {
  const pool = new sql.ConnectionPool({
    server: config.host,
    port: config.port,
    database: config.database || undefined,
    user: config.username || undefined,
    password: config.password || undefined,
    connectionTimeout: CONNECT_TIMEOUT_MS,
    requestTimeout: QUERY_TIMEOUT_MS,
    pool: { max: 1, min: 0 },
    options: {
      encrypt: config.ssl,
      // Server kampus umumnya memakai sertifikat buatan sendiri.
      trustServerCertificate: true,
      appName: "datains",
    },
  });
  pool.on("error", () => {});
  await pool.connect();
  try {
    return await fn(pool);
  } finally {
    await pool.close().catch(() => {});
  }
}

export const sqlServerKonektor: Konektor = {
  validasi: validasiSql,

  async uji(config) {
    await withPool(config, (pool) => pool.request().query("SELECT 1 AS ok"));
  },

  async jalankan(config, query, batasBaris) {
    return withPool(config, async (pool) => {
      // SQL Server tidak punya transaksi read-only; query dijalankan di dalam transaksi yang
      // selalu di-rollback, sehingga perubahan apa pun tidak pernah tersimpan.
      const transaksi = new sql.Transaction(pool);
      await transaksi.begin();
      try {
        // SET ROWCOUNT membatasi baris tanpa membungkus query (WITH tidak boleh di dalam subquery).
        await new sql.Request(transaksi).batch(`SET ROWCOUNT ${batasBaris + 1}`);
        const result = await new sql.Request(transaksi).query(query);
        const recordset = result.recordset ?? [];
        const kolomInfo = recordset.columns ?? {};
        const kolom = Object.keys(kolomInfo).length ? Object.keys(kolomInfo) : Object.keys(recordset[0] ?? {});
        // BIGINT dikirim driver sebagai teks; jadikan angka.
        const bigint = new Set(kolom.filter((name) => kolomInfo[name]?.type === sql.BigInt));
        const rows = recordset.slice(0, batasBaris).map((row: Record<string, unknown>) =>
          Object.fromEntries(kolom.map((name) => [name, normalisasiNilai(bigint.has(name) && row[name] !== null ? Number(row[name]) : row[name])])),
        );
        return { kolom, rows, terpotong: recordset.length > batasBaris };
      } finally {
        await transaksi.rollback().catch(() => {});
      }
    });
  },

  jelajah: {
    dialek: "mssql",
    async daftarTabel(config) {
      return withPool(config, async (pool) => {
        const result = await pool
          .request()
          .query("SELECT TABLE_SCHEMA AS skema, TABLE_NAME AS nama, TABLE_TYPE AS jenis FROM INFORMATION_SCHEMA.TABLES ORDER BY TABLE_SCHEMA, TABLE_NAME");
        return result.recordset.map((row: Record<string, unknown>) => ({
          // Tabel di luar skema dbo ditulis "skema.tabel".
          nama: row.skema === "dbo" ? String(row.nama) : `${row.skema}.${row.nama}`,
          jenis: /view/i.test(String(row.jenis)) ? ("view" as const) : ("tabel" as const),
          perkiraanBaris: null,
        }));
      });
    },
    async kolomTabel(config, tabel) {
      const [skema, nama] = tabel.includes(".") ? tabel.split(".", 2) : ["dbo", tabel];
      return withPool(config, async (pool) => {
        const kolom = await pool
          .request()
          .input("skema", sql.NVarChar, skema)
          .input("nama", sql.NVarChar, nama)
          .query("SELECT COLUMN_NAME AS nama, DATA_TYPE AS tipe FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = @skema AND TABLE_NAME = @nama ORDER BY ORDINAL_POSITION");
        const kunci = await pool
          .request()
          .input("skema", sql.NVarChar, skema)
          .input("nama", sql.NVarChar, nama)
          .query(
            "SELECT k.COLUMN_NAME AS nama FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS t JOIN INFORMATION_SCHEMA.KEY_COLUMN_USAGE k ON k.CONSTRAINT_NAME = t.CONSTRAINT_NAME WHERE t.CONSTRAINT_TYPE = 'PRIMARY KEY' AND t.TABLE_SCHEMA = @skema AND t.TABLE_NAME = @nama",
          );
        const pk = new Set(kunci.recordset.map((row: Record<string, unknown>) => String(row.nama)));
        return kolom.recordset.map((row: Record<string, unknown>) => ({
          nama: String(row.nama),
          tipe: tipeKolom(String(row.tipe)),
          tipeAsli: String(row.tipe),
          kunciUtama: pk.has(String(row.nama)),
        }));
      });
    },
    // Relasi dicari dengan pola nama kolom (lihat rancangan.ts); katalog FK SQL Server butuh hak tambahan.
    async relasiTabel() {
      return [];
    },
  },
};
