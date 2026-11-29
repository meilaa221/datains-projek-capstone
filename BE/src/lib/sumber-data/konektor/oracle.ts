import oracledb from "oracledb";
import { validasiSql } from "./sql";
import { CONNECT_TIMEOUT_MS, QUERY_TIMEOUT_MS, normalisasiNilai, tipeKolom, type KonfigurasiKoneksi, type Konektor } from "./types";

// Mode "thin" (bawaan oracledb 6+): murni JavaScript, tidak perlu Oracle Instant Client di server.

async function withConnection<T>(config: KonfigurasiKoneksi, fn: (connection: oracledb.Connection) => Promise<T>) {
  const connection = await oracledb.getConnection({
    user: config.username,
    password: config.password,
    // Easy Connect: host:port/service_name. Kolom "Nama Database" diisi service name.
    connectString: `${config.host}:${config.port}/${config.database}`,
    connectTimeout: Math.ceil(CONNECT_TIMEOUT_MS / 1000),
  });
  connection.callTimeout = QUERY_TIMEOUT_MS;
  try {
    return await fn(connection);
  } finally {
    await connection.close().catch(() => {});
  }
}

/** Pemilik (skema) tabel Oracle: kolom Skema, atau nama user bila kosong. Nama di katalog Oracle huruf besar. */
const pemilik = (config: KonfigurasiKoneksi) => (config.skema || config.username).toUpperCase();

export const oracleKonektor: Konektor = {
  validasi: validasiSql,

  async uji(config) {
    await withConnection(config, (connection) => connection.execute("SELECT 1 FROM DUAL"));
  },

  async jalankan(config, query, batasBaris) {
    return withConnection(config, async (connection) => {
      await connection.execute("SET TRANSACTION READ ONLY");
      try {
        if (config.skema) {
          if (!/^[A-Za-z][A-Za-z0-9_$#]{0,127}$/.test(config.skema)) throw new Error("Nama skema Oracle tidak valid.");
          await connection.execute(`ALTER SESSION SET CURRENT_SCHEMA = ${config.skema}`);
        }
        const result = await connection.execute<Record<string, unknown>>(`SELECT * FROM (\n${query}\n) WHERE ROWNUM <= ${batasBaris + 1}`, [], {
          outFormat: oracledb.OUT_FORMAT_OBJECT,
          fetchTypeHandler: (meta) => (meta.dbType === oracledb.DB_TYPE_CLOB ? { type: oracledb.STRING } : undefined),
        });
        const rowsMentah = result.rows ?? [];
        const kolom = (result.metaData ?? []).map((meta) => meta.name);
        const rows = rowsMentah.slice(0, batasBaris).map((row) => Object.fromEntries(kolom.map((name) => [name, normalisasiNilai(row[name])])));
        return { kolom, rows, terpotong: rowsMentah.length > batasBaris };
      } finally {
        await connection.rollback().catch(() => {});
      }
    });
  },

  jelajah: {
    dialek: "oracle",
    async daftarTabel(config) {
      return withConnection(config, async (connection) => {
        const result = await connection.execute<Record<string, unknown>>(
          `SELECT table_name AS "nama", 'tabel' AS "jenis", num_rows AS "baris" FROM all_tables WHERE owner = :pemilik
           UNION ALL SELECT view_name, 'view', NULL FROM all_views WHERE owner = :pemilik ORDER BY 1`,
          { pemilik: pemilik(config) },
          { outFormat: oracledb.OUT_FORMAT_OBJECT },
        );
        return (result.rows ?? []).map((row) => ({
          nama: String(row.nama),
          jenis: row.jenis === "view" ? ("view" as const) : ("tabel" as const),
          perkiraanBaris: row.baris === null ? null : Number(row.baris),
        }));
      });
    },
    async kolomTabel(config, tabel) {
      return withConnection(config, async (connection) => {
        const binds = { pemilik: pemilik(config), tabel };
        const kolom = await connection.execute<Record<string, unknown>>(
          'SELECT column_name AS "nama", data_type AS "tipe" FROM all_tab_columns WHERE owner = :pemilik AND table_name = :tabel ORDER BY column_id',
          binds,
          { outFormat: oracledb.OUT_FORMAT_OBJECT },
        );
        const kunci = await connection.execute<Record<string, unknown>>(
          `SELECT cc.column_name AS "nama" FROM all_constraints c
           JOIN all_cons_columns cc ON cc.owner = c.owner AND cc.constraint_name = c.constraint_name
           WHERE c.constraint_type = 'P' AND c.owner = :pemilik AND c.table_name = :tabel`,
          binds,
          { outFormat: oracledb.OUT_FORMAT_OBJECT },
        );
        const pk = new Set((kunci.rows ?? []).map((row) => String(row.nama)));
        return (kolom.rows ?? []).map((row) => ({ nama: String(row.nama), tipe: tipeKolom(String(row.tipe)), tipeAsli: String(row.tipe), kunciUtama: pk.has(String(row.nama)) }));
      });
    },
    async relasiTabel(config, tabel) {
      return withConnection(config, async (connection) => {
        const result = await connection.execute<Record<string, unknown>>(
          `SELECT acc.column_name AS "kolom", rc.table_name AS "tabel", rcc.column_name AS "tujuan"
           FROM all_constraints c
           JOIN all_cons_columns acc ON acc.owner = c.owner AND acc.constraint_name = c.constraint_name
           JOIN all_constraints rc ON rc.owner = c.r_owner AND rc.constraint_name = c.r_constraint_name
           JOIN all_cons_columns rcc ON rcc.owner = rc.owner AND rcc.constraint_name = rc.constraint_name AND rcc.position = acc.position
           WHERE c.constraint_type = 'R' AND c.owner = :pemilik AND c.table_name = :tabel`,
          { pemilik: pemilik(config), tabel },
          { outFormat: oracledb.OUT_FORMAT_OBJECT },
        );
        return (result.rows ?? []).map((row) => ({ kolom: String(row.kolom), tabel: String(row.tabel), kolomTujuan: String(row.tujuan) }));
      });
    },
  },
};
