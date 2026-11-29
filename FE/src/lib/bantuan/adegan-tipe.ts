// Adegan tutorial bergambar (TutorialModal) per menu. Kunci sama dengan PANDUAN_MENU di panduan.ts,
// dan jumlah adegan = jumlah `langkah` panduannya (adegan ke-n menggambarkan langkah ke-n).
//
// Setiap adegan adalah tiruan layar: `menu` = menu aktif di sidebar, `isi` = elemen halaman,
// `sorot` = id elemen yang didatangi & diklik kursor, `ketik` = teks yang diketik ke isian yang disorot,
// `modal` = jendela yang tampil (setelahKlik: baru muncul setelah kursor mengklik).
//
// Id elemen: tombol/isian/grafik/peringatan memakai `id` sendiri; kartu → "<id>.<urutan>";
// tabel → "<id>.kepala", "<id>.<baris>" dan "<id>.<baris>.aksi"; pilihan → "<id>.<urutan>";
// editor-halaman → "galeri.<n>" / "kanvas.<n>"; menu → "menu.<n>"; sidebar → "sidebar.<Nama Menu>".

export type Tombol = { teks: string; id?: string; gaya?: "utama" | "garis" | "bahaya" | "ikon" };

export type ElemenAdegan =
  | { jenis: "judul"; teks: string; sub?: string }
  | { jenis: "kartu"; isi: string[]; id?: string }
  | { jenis: "tombol"; tombol: Tombol[]; kanan?: boolean }
  | { jenis: "tabel"; kolom: string[]; baris: number; isi?: string[][]; id?: string; aksi?: boolean }
  | { jenis: "isian"; label: string; nilai?: string; contoh?: string; id?: string; pilihan?: boolean }
  | { jenis: "pilihan"; label?: string; opsi: string[]; pilih?: number; id?: string }
  | { jenis: "grafik"; bentuk: "batang" | "donut" | "garis" | "angka"; judul?: string; id?: string }
  | { jenis: "chat"; tanya: string; jawab: string; bentuk?: "batang" | "donut" | "garis" | "angka"; idKirim?: string; id?: string }
  | { jenis: "editor-halaman"; galeri: string[]; kanvas: string[]; tambahSetelahKlik?: string }
  | { jenis: "menu"; item: { teks: string; halaman?: string; sub?: string[] }[] }
  | { jenis: "peringatan"; teks: string; tombol?: string; id?: string }
  | { jenis: "teks"; teks: string; id?: string }
  | { jenis: "kolom"; kiri: ElemenAdegan[]; kanan: ElemenAdegan[] };

export interface Adegan {
  menu: string;
  isi: ElemenAdegan[];
  sorot?: string;
  ketik?: string;
  modal?: { judul: string; isi: ElemenAdegan[]; setelahKlik?: boolean };
  /** Menu sidebar layar tiruan; bawaan semua menu panel admin. */
  sidebar?: string[];
}

// ---------- potongan layar yang sering dipakai ----------
