import mysql, { type Connection, type FieldPacket, type RowDataPacket } from "mysql2/promise";
import { CONNECT_TIMEOUT_MS, QUERY_TIMEOUT_MS, bungkusQuery, normalisasiNilai, tipeKolom, type KonfigurasiKoneksi, type Konektor } from "./types";
import { validasiSql } from "./sql";

async function withConnection<T>(config: KonfigurasiKoneksi, fn: (connection: Connection) => Promise<T>) {
  const connection = await mysql.createConnection({
    host: config.host,
    port: config.port,
    // Di MySQL/MariaDB "skema" sama dengan database.
    database: config.database || config.skema || undefined,
    user: config.username || undefined,
    password: config.password || undefined,
    ssl: config.ssl ? { rejectUnauthorized: false } : undefined,
    connectTimeout: CONNECT_TIMEOUT_MS,
    multipleStatements: false,
    decimalNumbers: true,
    supportBigNumbers: true,
    bigNumberStrings: false,
    dateStrings: true,
  });
  connection.on("error", () => {});
  try {
    return await fn(connection);
  } finally {
    await connection.end().catch(() => {});
  }
}

export const mysqlKonektor: Konektor = {
  validasi: validasiSql,

  async uji(config) {
    await withConnection(config, (connection) => connection.query({ sql: "SELECT 1", timeout: CONNECT_TIMEOUT_MS }));
  },

  async jalankan(config, sql, batasBaris) {
    return withConnection(config, async (connection) => {
      await connection.query("START TRANSACTION READ ONLY");
      try {
        const [rawRows, fields] = (await connection.query({
          sql: bungkusQuery(sql, batasBaris),
          timeout: QUERY_TIMEOUT_MS,
        })) as [RowDataPacket[], FieldPacket[]];
        const kolom = fields.map((field) => field.name);
        const rows = rawRows.slice(0, batasBaris).map((row) =>
          Object.fromEntries(kolom.map((name) => [name, normalisasiNilai(row[name])])),
        );
        return { kolom, rows, terpotong: rawRows.length > batasBaris };
      } finally {
        await connection.query("ROLLBACK").catch(() => {});
      }
    });
  },

  jelajah: {
    dialek: "mysql",
    async daftarTabel(config) {
      return withConnection(config, async (connection) => {
        const [rows] = (await connection.query(
          "SELECT TABLE_NAME AS nama, TABLE_TYPE AS jenis, TABLE_ROWS AS baris FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() ORDER BY TABLE_NAME",
        )) as [RowDataPacket[], FieldPacket[]];
        return rows.map((row) => ({
          nama: String(row.nama),
          jenis: /view/i.test(String(row.jenis)) ? ("view" as const) : ("tabel" as const),
          perkiraanBaris: row.baris === null ? null : Number(row.baris),
        }));
      });
    },
    async kolomTabel(config, tabel) {
      return withConnection(config, async (connection) => {
        const [rows] = (await connection.query(
          "SELECT COLUMN_NAME AS nama, COLUMN_TYPE AS tipe, COLUMN_KEY AS kunci FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? ORDER BY ORDINAL_POSITION",
          [tabel],
        )) as [RowDataPacket[], FieldPacket[]];
        return rows.map((row) => ({ nama: String(row.nama), tipe: tipeKolom(String(row.tipe)), tipeAsli: String(row.tipe), kunciUtama: row.kunci === "PRI" }));
      });
    },
    async relasiTabel(config, tabel) {
      return withConnection(config, async (connection) => {
        const [rows] = (await connection.query(
          "SELECT COLUMN_NAME AS kolom, REFERENCED_TABLE_NAME AS tabel, REFERENCED_COLUMN_NAME AS tujuan FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND REFERENCED_TABLE_NAME IS NOT NULL",
          [tabel],
        )) as [RowDataPacket[], FieldPacket[]];
        return rows.map((row) => ({ kolom: String(row.kolom), tabel: String(row.tabel), kolomTujuan: String(row.tujuan) }));
      });
    },
  },
};
