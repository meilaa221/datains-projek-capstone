// Penjelasan rinci + contoh bergambar (tabel) untuk fitur yang konsepnya perlu dipahami betul.
// Kunci: "<kunci menu>|<nama fitur persis seperti di fitur-*.ts>". Isinya menggantikan teks/awas
// bawaan dan menambah `contoh`. Juga daftar istilah per menu (ISTILAH_MENU).
//
// Semua contoh memakai data yang sama agar mudah diikuti: dataset "Data Mahasiswa" (DATA_MHS) di bawah.
// Angka hasil di contoh sudah dihitung sesuai cara Datains menghitung (lib/charts/aggregate.ts & rumus.ts).

export interface TabelContoh {
  judul: string;
  kolom: string[];
  baris: string[][];
  /** Indeks kolom yang disorot (kolom yang sedang dibahas). */
  sorot?: number[];
}

export interface Contoh {
  judul?: string;
  /** Kalimat pembuka sebelum tabel. */
  pengantar?: string;
  tabel?: TabelContoh[];
  /** Baris hasil/kesimpulan, mis. "SUM(sks) = 80". */
  hasil?: string[];
}

export interface RincianFitur {
  teks?: string;
  awas?: string;
  contoh?: Contoh;
}

export interface Istilah {
  kata: string;
  arti: string;
}
