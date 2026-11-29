import type { Contoh } from "./rincian";

export interface Fitur {
  /** Ditulis persis seperti tulisan di layar. */
  nama: string;
  /** Apa fungsinya dan bagaimana memakainya. */
  teks: string;
  /** Hal yang perlu diwaspadai (opsional). */
  awas?: string;
  /** Contoh tabel sebelum → hasil, diisi dari rincian.ts. */
  contoh?: Contoh;
}

export interface KelompokFitur {
  bagian: string;
  daftar: Fitur[];
}

/** Dipakai semua daftar yang dibagi per halaman. */
export const FITUR_PAGINASI: Fitur = {
  nama: "Sebelumnya / Selanjutnya",
  teks: "Berpindah halaman daftar bila datanya banyak. Daftar dibagi per halaman agar tetap cepat dibuka.",
};
