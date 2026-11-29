import type { TipeSumber } from "@/generated/prisma/client";
import type { DatasetColumn, DatasetRowData } from "@/lib/charts/types";
import { prisma } from "@/lib/prisma";
import { kataDasar, kataNama, KATA_UMUM, normalisasi } from "./teks";

/** Satu dataset beserta isinya, siap dicari dan dihitung oleh asisten. */
export interface DatasetKatalog {
  id: string;
  key: string;
  nama: string;
  deskripsi: string;
  kolom: DatasetColumn[];
  rows: DatasetRowData[];
  /** Asal sinkron (query SQL di sistem sumber), atau null untuk dataset manual/file. */
  sumber: { id: string; nama: string; tipe: TipeSumber; query: string; terakhirSinkron: Date | null; pesanError: string } | null;
  updatedAt: Date;
  /** Banyak grafik yang memakai dataset ini; dataset yang sering dipakai lebih dipercaya. */
  jumlahGrafik: number;
  /** Kata dari nama, kode, dan deskripsi dataset. */
  kataNama: Set<string>;
  /** Kata pokok dari nama dataset saja (tanpa keterangan dalam kurung), mis. "Publikasi Dosen (SIMPEG)" → publikasi, dosen. */
  kataJudul: string[];
  /** Kata dari tiap kolom (kode + label). */
  kataKolom: Map<string, Set<string>>;
  /** Kolom penanda baris (NIM, NIDN, ID) bila 1 baris = 1 orang/objek; null bila dataset berupa rekap. */
  kolomIdentitas: string | null;
}

const NAMA_IDENTITAS = /^(id|nim|nidn|nip|nik|nuptk|kode|no|nomor|nomor_[a-z_]+|[a-z_]+_id)$/;

function cariKolomIdentitas(kolom: DatasetColumn[], rows: DatasetRowData[]) {
  if (rows.length < 20) return null;
  for (const column of kolom) {
    if (!NAMA_IDENTITAS.test(column.key)) continue;
    const isi = rows.map((row) => String(row[column.key] ?? "").trim()).filter(Boolean);
    // Hampir semua baris terisi dan nilainya hampir semua berbeda → 1 baris = 1 objek.
    if (isi.length >= rows.length * 0.9 && new Set(isi).size >= isi.length * 0.9) return column.key;
  }
  return null;
}

/** Kata yang tidak menunjukkan isi dataset. */
const KATA_NAMA_UMUM = new Set(["daftar", "dataset", "rekap", "bawaan", "laporan", "sistem", "baru", "lama", "status"]);

function kataJudul(nama: string) {
  return normalisasi(nama.replace(/\([^)]*\)/g, " "))
    .split(" ")
    .map(kataDasar)
    .filter((kata) => kata.length > 2 && !/^\d+$/.test(kata) && !KATA_UMUM.has(kata) && !KATA_NAMA_UMUM.has(kata));
}

let simpanan: { waktu: number; data: DatasetKatalog[] } | null = null;
const UMUR_SIMPANAN_MS = 30_000;

/** Semua dataset beserta barisnya. Disimpan 30 detik agar percakapan beruntun tidak membaca ulang database. */
export async function muatKatalog(segarkan = false): Promise<DatasetKatalog[]> {
  if (!segarkan && simpanan && Date.now() - simpanan.waktu < UMUR_SIMPANAN_MS) return simpanan.data;
  const datasets = await prisma.dataset.findMany({
    orderBy: { nama: "asc" },
    include: {
      rows: { select: { data: true }, orderBy: { id: "asc" } },
      _count: { select: { charts: true } },
      sumberQuery: { select: { query: true, terakhirSinkron: true, pesanError: true, sumber: { select: { id: true, nama: true, tipe: true } } } },
    },
  });
  const data = datasets.map((dataset): DatasetKatalog => {
    const kolom = dataset.kolom as unknown as DatasetColumn[];
    const rows = dataset.rows.map((row) => row.data as DatasetRowData);
    return {
      id: dataset.id,
      key: dataset.key,
      nama: dataset.nama,
      deskripsi: dataset.deskripsi,
      kolom,
      rows,
      sumber: dataset.sumberQuery
        ? {
            id: dataset.sumberQuery.sumber.id,
            nama: dataset.sumberQuery.sumber.nama,
            tipe: dataset.sumberQuery.sumber.tipe,
            query: dataset.sumberQuery.query,
            terakhirSinkron: dataset.sumberQuery.terakhirSinkron,
            pesanError: dataset.sumberQuery.pesanError,
          }
        : null,
      updatedAt: dataset.updatedAt,
      jumlahGrafik: dataset._count.charts,
      kataNama: kataNama(dataset.nama, dataset.key, dataset.deskripsi),
      kataJudul: kataJudul(dataset.nama),
      kataKolom: new Map(kolom.map((column) => [column.key, kataNama(column.key, column.label)])),
      kolomIdentitas: cariKolomIdentitas(kolom, rows),
    };
  });
  simpanan = { waktu: Date.now(), data };
  return data;
}

/** Hapus simpanan setelah asisten membuat dataset baru. */
export function lupakanKatalog() {
  simpanan = null;
}

export const labelKolom = (dataset: Pick<DatasetKatalog, "kolom">, key: string) => dataset.kolom.find((column) => column.key === key)?.label ?? key;

/** Nilai berbeda sebuah kolom (teks apa adanya, tanpa yang kosong). */
export function nilaiBerbeda(dataset: Pick<DatasetKatalog, "rows">, key: string) {
  return [...new Set(dataset.rows.map((row) => String(row[key] ?? "").trim()).filter(Boolean))];
}
