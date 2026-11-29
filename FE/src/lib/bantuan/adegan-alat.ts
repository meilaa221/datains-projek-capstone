import type { Adegan, ElemenAdegan, Tombol } from "./adegan-tipe";

/** Satu adegan untuk satu kelompok fitur; `tur[n]` = id elemen yang ditunjuk kursor untuk fitur ke-n (null = tanpa penunjuk). */
export interface BabFitur {
  adegan: Adegan;
  tur: (string | null)[];
}

export const ikon = (teks: string, id?: string): Tombol => ({ teks, id, gaya: "ikon" });
export const t = (teks: string, id?: string, gaya?: Tombol["gaya"]): Tombol => ({ teks, id, gaya });
export const bab = (menu: string, isi: ElemenAdegan[], tur: (string | null)[], modal?: Adegan["modal"]): BabFitur => ({ adegan: { menu, isi, modal }, tur });
