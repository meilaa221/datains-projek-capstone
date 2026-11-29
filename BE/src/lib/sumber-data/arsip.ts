import type { DatasetColumn, DatasetRowData } from "@/lib/charts/types";

/**
 * Rencana unggah mode "tambah" (arsip): baris file ditambahkan ke dataset; bila ada kolom periode,
 * baris lama yang periodenya ada di file diganti agar unggahan ulang tidak dobel.
 * Fungsi murni (tanpa database) supaya mudah diuji.
 */
export function rencanaArsip(
  namaDataset: string,
  kolomLama: DatasetColumn[],
  kolomFile: DatasetColumn[],
  barisLama: { id: string; data: DatasetRowData }[],
  barisFile: DatasetRowData[],
  periode: string,
): { error: string } | { idDiganti: string[]; nilaiPeriode: string[]; total: number } {
  // Arsip hanya masuk akal bila formatnya sama: kolom file harus persis kolom dataset.
  const lama = new Set(kolomLama.map((column) => column.key));
  const baru = new Set(kolomFile.map((column) => column.key));
  const hilang = kolomLama.filter((column) => !baru.has(column.key)).map((column) => column.label);
  const tambahan = kolomFile.filter((column) => !lama.has(column.key)).map((column) => column.label);
  if (hilang.length || tambahan.length) {
    return {
      error: `Format file berbeda dengan dataset "${namaDataset}".${hilang.length ? ` Kolom yang tidak ada di file: ${hilang.join(", ")}.` : ""}${
        tambahan.length ? ` Kolom tambahan di file: ${tambahan.join(", ")}.` : ""
      } Samakan judul kolomnya, atau pilih Ganti isi dataset.`,
    };
  }
  if (periode && !lama.has(periode)) return { error: "Kolom periode tidak ditemukan di dataset." };

  const teks = (value: unknown) => String(value ?? "").trim();
  const nilaiPeriode = new Set(periode ? barisFile.map((row) => teks(row[periode])) : []);
  const idDiganti = periode ? barisLama.filter((row) => nilaiPeriode.has(teks(row.data[periode]))).map((row) => row.id) : [];
  return {
    idDiganti,
    nilaiPeriode: [...nilaiPeriode].filter(Boolean).sort(),
    total: barisLama.length - idDiganti.length + barisFile.length,
  };
}
