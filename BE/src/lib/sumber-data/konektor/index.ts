import type { TipeSumber } from "@/generated/prisma/client";
import { feederKonektor } from "./feeder";
import { mysqlKonektor } from "./mysql";
import { oracleKonektor } from "./oracle";
import { postgresKonektor } from "./postgres";
import { restKonektor } from "./rest";
import { sqlServerKonektor } from "./sqlserver";
import type { Konektor } from "./types";

const KONEKTOR: Record<TipeSumber, Konektor> = {
  POSTGRESQL: postgresKonektor,
  MYSQL: mysqlKonektor,
  SQLSERVER: sqlServerKonektor,
  ORACLE: oracleKonektor,
  REST_API: restKonektor,
  FEEDER: feederKonektor,
};

export function getKonektor(tipe: TipeSumber): Konektor {
  const konektor = KONEKTOR[tipe];
  if (!konektor) throw new Error("Konektor untuk tipe ini belum tersedia.");
  return konektor;
}

/** Pesan galat driver diterjemahkan ke bahasa yang dipahami admin, tanpa membocorkan detail internal. */
export function pesanGalat(error: unknown): string {
  const err = error as { code?: string; message?: string; name?: string; cause?: { code?: string } };
  if (err?.name === "TimeoutError") return "Koneksi timeout. Periksa firewall dan pastikan server sumber bisa dijangkau dari server Datains.";
  // fetch (konektor web service) membungkus galat jaringan di `cause`.
  switch (err?.code ?? err?.cause?.code) {
    case "ECONNREFUSED":
    case "ESOCKET":
    case "NJS-503":
      return "Koneksi ditolak. Pastikan host/port benar dan database menerima koneksi dari luar.";
    case "ENOTFOUND":
    case "EAI_AGAIN":
      return "Host tidak ditemukan. Periksa penulisan host/endpoint.";
    case "ETIMEDOUT":
    case "ECONNRESET":
      return "Koneksi timeout. Periksa firewall dan pastikan server sumber bisa dijangkau dari server Datains.";
    case "28P01":
    case "ER_ACCESS_DENIED_ERROR":
    case "ELOGIN":
    case "ORA-01017":
      return "Username atau password salah.";
    case "3D000":
    case "ER_BAD_DB_ERROR":
    case "ORA-12514":
      return "Database tidak ditemukan.";
    case "42P01":
    case "ER_NO_SUCH_TABLE":
      return `Tabel tidak ditemukan: ${err.message}`;
    case "25006":
    case "ER_CANT_EXECUTE_IN_READ_ONLY_TRANSACTION":
      return "Query mencoba mengubah data. Datains hanya boleh membaca (SELECT).";
    case "57014":
    case "PROTOCOL_SEQUENCE_TIMEOUT":
    case "ETIMEOUT":
    case "ORA-03156":
      return "Query terlalu lama (lebih dari 60 detik). Sederhanakan atau agregasikan query-nya.";
  }
  const message = err?.message ?? String(error);
  if (/timeout/i.test(message)) return "Koneksi timeout. Periksa firewall dan pastikan server sumber bisa dijangkau.";
  return message.slice(0, 300);
}
