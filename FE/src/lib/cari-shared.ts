// Salinan BE src/shared/cari.ts: bentuk hasil pencarian situs publik. Ubah keduanya bersamaan.

export interface HasilCari {
  jenis: "halaman" | "menu" | "grafik";
  judul: string;
  /** Alamat halaman yang dibuka saat hasil diklik. */
  path: string;
  /** Keterangan kecil, mis. "di halaman Akademik" atau "Menu Akademik". */
  konteks: string;
}
