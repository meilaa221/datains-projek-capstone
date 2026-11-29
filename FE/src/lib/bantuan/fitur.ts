// Penjelasan setiap fitur per menu (tab "Semua fitur" di panel Bantuan). Kunci = alamat menu di panduan.ts.
// Teks rinci dan contoh dari rincian.ts menggantikan teks dasar fitur yang namanya sama.

import { FITUR_DATA } from "./fitur-data";
import { FITUR_SISTEM } from "./fitur-sistem";
import { FITUR_SITUS } from "./fitur-situs";
import type { KelompokFitur } from "./fitur-tipe";
import { FITUR_VISUAL } from "./fitur-visual";
import { FITUR_PIMPINAN } from "./pimpinan";
import { RINCIAN_FITUR } from "./rincian";

export type { Fitur, KelompokFitur } from "./fitur-tipe";

const FITUR_DASAR: Record<string, KelompokFitur[]> = { ...FITUR_DATA, ...FITUR_VISUAL, ...FITUR_SITUS, ...FITUR_SISTEM, ...FITUR_PIMPINAN };

export const FITUR_MENU: Record<string, KelompokFitur[]> = Object.fromEntries(
  Object.entries(FITUR_DASAR).map(([kunci, kelompok]) => [
    kunci,
    kelompok.map((bagian) => ({
      ...bagian,
      daftar: bagian.daftar.map((fitur) => ({ ...fitur, ...RINCIAN_FITUR[`${kunci}|${fitur.nama}`] })),
    })),
  ]),
);
