// Bentuk hasil pencarian situs publik (salinannya ada di FE: src/lib/cari-shared.ts). Ubah keduanya bersamaan.

export interface HasilCari {
  jenis: "halaman" | "menu" | "grafik";
  judul: string;
  /** Alamat halaman yang dibuka saat hasil diklik. */
  path: string;
  /** Keterangan kecil, mis. "di halaman Akademik" atau "Menu Akademik". */
  konteks: string;
}
