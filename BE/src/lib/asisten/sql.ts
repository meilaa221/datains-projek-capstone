import type { TipeSumber } from "@/generated/prisma/client";
import type { Agregasi } from "@/lib/charts/types";
import type { Dialek } from "@/lib/sumber-data/konektor/types";
import { kutip } from "@/lib/sumber-data/rancangan";
import type { SaranSql } from "@/shared/asisten";
import type { DatasetKatalog } from "./katalog";

// Contoh query SQL yang menghasilkan angka yang sama dengan grafik. Untuk dataset hasil sinkron, query
// dijalankan di sistem sumber dengan membungkus query dataset itu; untuk dataset manual/file, query
// membaca tabel DatasetRow di database Datains sendiri.

const DIALEK: Partial<Record<TipeSumber, Dialek>> = { MYSQL: "mysql", POSTGRESQL: "postgres", SQLSERVER: "mssql", ORACLE: "oracle" };
const NAMA_DIALEK: Record<Dialek, string> = { mysql: "MySQL/MariaDB", postgres: "PostgreSQL", mssql: "SQL Server", oracle: "Oracle" };

export interface BagianSql {
  kolom: string | null;
  agregasi: Agregasi;
  alias: string;
}

/** Hapus titik koma, komentar penutup, dan ORDER BY terakhir agar query bisa dijadikan subquery (SQL Server menolaknya). */
function rapikanSubquery(sql: string) {
  let hasil = sql.trim().replace(/;\s*$/, "");
  const orderBy = /\border\s+by\b[^()]*$/i.exec(hasil);
  if (orderBy) hasil = hasil.slice(0, orderBy.index).trimEnd();
  return hasil;
}

/** Nama kolom hasil query sumber. Oracle mengubah alias tanpa kutip menjadi huruf besar, jadi tidak dikutip. */
function nama(dialek: Dialek, key: string) {
  return dialek === "oracle" && /^[a-z][a-z0-9_]*$/.test(key) ? key : kutip(dialek, key);
}

function teksNilai(dialek: Dialek | "datains", nilai: string, berupaAngka: boolean) {
  if (berupaAngka && /^-?\d+(\.\d+)?$/.test(nilai)) return nilai;
  return `${dialek === "mssql" ? "N" : ""}'${nilai.replace(/'/g, "''")}'`;
}

function ekspresiHitung(agregasi: Agregasi, kolom: string | null) {
  if (agregasi === "COUNT") return kolom ? `COUNT(${kolom})` : "COUNT(*)";
  if (agregasi === "UNIK") return `COUNT(DISTINCT ${kolom})`;
  return `${agregasi}(${kolom})`;
}

export function saranSql(
  dataset: DatasetKatalog,
  bagian: BagianSql[],
  dimensi: string | null,
  filter: { kolom: string; nilai: string } | null,
  urutan: "ASC" | "DESC" | "NONE",
): SaranSql {
  const filterAngka = filter ? dataset.rows.some((row) => typeof row[filter.kolom] === "number") : false;
  const dialek = dataset.sumber ? DIALEK[dataset.sumber.tipe] : undefined;

  if (dataset.sumber && dialek) {
    const k = (key: string) => nama(dialek, key);
    const pilih = [
      ...(dimensi ? [k(dimensi)] : []),
      ...bagian.map((item) => `${ekspresiHitung(item.agregasi, item.kolom ? k(item.kolom) : null)} AS ${k(item.alias)}`),
    ];
    const baris = [
      `SELECT ${pilih.join(",\n       ")}`,
      `FROM (\n${rapikanSubquery(dataset.sumber.query)}\n) t`,
      ...(filter ? [`WHERE ${k(filter.kolom)} = ${teksNilai(dialek, filter.nilai, filterAngka)}`] : []),
      ...(dimensi ? [`GROUP BY ${k(dimensi)}`] : []),
      ...(dimensi && urutan !== "NONE" ? [`ORDER BY ${pilih.length > 1 ? 2 : 1} ${urutan}`] : dimensi ? [`ORDER BY ${k(dimensi)}`] : []),
    ];
    return {
      sumberId: dataset.sumber.id,
      sumberNama: dataset.sumber.nama,
      dialek: NAMA_DIALEK[dialek],
      sql: baris.join("\n"),
      catatan: `Membungkus query dataset "${dataset.nama}" di ${dataset.sumber.nama}, lalu menghitung per ${dimensi ?? "seluruh data"}.`,
    };
  }

  // Dataset manual/file (atau sumber non-SQL): baca isi dataset di database Datains (PostgreSQL, kolom JSON).
  const json = (key: string) => `data->>'${key.replace(/'/g, "''")}'`;
  const angkaJson = (key: string) => `NULLIF(${json(key)}, '')::numeric`;
  const pilih = [
    ...(dimensi ? [`${json(dimensi)} AS "${dimensi}"`] : []),
    ...bagian.map((item) => {
      const ekspresi =
        item.agregasi === "COUNT"
          ? item.kolom
            ? `COUNT(${json(item.kolom)})`
            : "COUNT(*)"
          : item.agregasi === "UNIK"
            ? `COUNT(DISTINCT ${json(item.kolom!)})`
            : `${item.agregasi}(${angkaJson(item.kolom!)})`;
      return `${ekspresi} AS "${item.alias}"`;
    }),
  ];
  const baris = [
    `SELECT ${pilih.join(",\n       ")}`,
    `FROM "DatasetRow"`,
    `WHERE "datasetId" = '${dataset.id}'${filter ? `\n  AND ${json(filter.kolom)} = ${teksNilai("datains", filter.nilai, false)}` : ""}`,
    ...(dimensi ? ["GROUP BY 1", urutan !== "NONE" ? `ORDER BY 2 ${urutan}` : "ORDER BY 1"] : []),
  ];
  return {
    sumberId: null,
    sumberNama: "Database Datains",
    dialek: "PostgreSQL",
    sql: baris.join("\n"),
    catatan: dataset.sumber
      ? `Dataset "${dataset.nama}" berasal dari ${dataset.sumber.nama} yang bukan database SQL, jadi query membaca salinannya di database Datains.`
      : `Dataset "${dataset.nama}" diisi manual/unggah file, jadi query membaca isinya di database Datains.`,
  };
}
