// Data contoh bersama untuk semua penjelasan rinci, dan singkatan kunci menu.

import type { TabelContoh } from "./rincian-tipe";

export const DATA_MHS: TabelContoh = {
  judul: "Contoh dataset “Data Mahasiswa” (6 baris)",
  kolom: ["nim", "nama", "prodi", "fakultas", "status", "ipk", "sks"],
  baris: [
    ["2101", "Ani", "Informatika", "Teknik", "Aktif", "3,50", "20"],
    ["2102", "Budi", "Informatika", "Teknik", "Aktif", "3,10", "18"],
    ["2103", "Citra", "Akuntansi", "Ekonomi", "Cuti", "3,80", "0"],
    ["2104", "Dedi", "Akuntansi", "Ekonomi", "Aktif", "2,90", "22"],
    ["2105", "Eka", "Hukum", "Hukum", "Aktif", "3,60", "20"],
    ["2106", "Fajar", "Informatika", "Teknik", "Lulus", "3,40", "0"],
  ],
};

export const dataMhs = (sorot: number[]): TabelContoh => ({ ...DATA_MHS, sorot });

export const G = "/superadmin/grafik/*";
export const S = "/superadmin/sumber-data";
export const D = "/superadmin/data/*";
export const H = "/superadmin/halaman/*";
