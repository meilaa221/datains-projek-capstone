import { BLOCK_DEFAULTS, kartuItemKosong, type BlockTipe } from "./types";

// Skema formulir editor per jenis blok. Satu komponen formulir generik membaca skema ini,
// jadi menambah field cukup di sini tanpa membuat formulir baru.

export type Field = (
  | { type: "text" | "textarea"; key: string; label: string; placeholder?: string; hint?: string }
  | { type: "select"; key: string; label: string; options: { value: string; label: string }[] }
  | { type: "boolean"; key: string; label: string }
  | { type: "warna" | "ikon" | "dataset"; key: string; label: string }
  | { type: "chart"; key: string; label: string; hint?: string }
  | { type: "list"; key: string; label: string; itemLabel: string; fields: Field[]; newItem: () => Record<string, unknown> }
  | { type: "tabel" }
) & {
  /** Field hanya ditampilkan bila fungsi ini mengembalikan true. */
  showIf?: (values: Record<string, unknown>) => boolean;
};

const opsi = (pairs: [string, string][]) => pairs.map(([value, label]) => ({ value, label }));

const WARNA_ITEM: Field = { type: "warna", key: "warna", label: "Warna" };


export const EDITOR_SCHEMA: Record<BlockTipe, Field[]> = {
  hero: [
    { type: "text", key: "eyebrow", label: "Teks kecil di atas judul", placeholder: "Tahun Akademik 2025/2026" },
    { type: "text", key: "judul", label: "Judul" },
    { type: "textarea", key: "deskripsi", label: "Deskripsi" },
  ],
  kartu: [
    { type: "select", key: "gaya", label: "Gaya kartu", options: opsi([["putih", "Putih"], ["gelap", "Hijau gelap"], ["biru", "Biru muda"]]) },
    { type: "select", key: "kolom", label: "Kartu per baris", options: opsi([["2", "2"], ["3", "3"], ["4", "4"]]) },
    {
      type: "list",
      key: "items",
      label: "Kartu",
      itemLabel: "Kartu",
      newItem: () => ({ ...kartuItemKosong() }),
      fields: [
        { type: "text", key: "label", label: "Label" },
        { type: "text", key: "nilai", label: "Teks utama", placeholder: "Unggul" },
        { type: "text", key: "satuan", label: "Teks kecil di samping (opsional)" },
        { type: "ikon", key: "ikon", label: "Ikon (Bootstrap Icons)" },
        WARNA_ITEM,
        { type: "text", key: "badge", label: "Badge (opsional)", placeholder: "Terverifikasi" },
        { type: "text", key: "keterangan", label: "Keterangan bawah (opsional)" },
        { type: "select", key: "tren", label: "Ikon tren", options: opsi([["", "Tidak ada"], ["naik", "Naik"], ["turun", "Turun"]]) },
      ],
    },
  ],
  grafik: [
    { type: "chart", key: "chartId", label: "Grafik atau Kartu Angka", hint: "Buat dan atur warna, ikon, serta isinya di menu Pembuat Grafik." },
    { type: "text", key: "judul", label: "Judul (kosongkan untuk memakai judul grafik)" },
    { type: "text", key: "deskripsi", label: "Deskripsi (kosongkan untuk memakai deskripsi grafik)" },
  ],
  tabel: [{ type: "tabel" }],
  "daftar-progres": [
    { type: "text", key: "judul", label: "Judul" },
    { type: "text", key: "deskripsi", label: "Deskripsi (opsional)" },
    { type: "select", key: "gaya", label: "Gaya", options: opsi([["batang", "Bar per item"], ["tumpuk", "Satu bar bertumpuk"]]) },
    {
      type: "list",
      key: "items",
      label: "Item",
      itemLabel: "Item",
      newItem: () => ({ label: "Item", nilai: "0%", persen: "0", warna: "hijau" }),
      fields: [
        { type: "text", key: "label", label: "Label" },
        { type: "text", key: "nilai", label: "Nilai yang ditampilkan", placeholder: "45%" },
        { type: "text", key: "persen", label: "Panjang bar (0-100)" },
        WARNA_ITEM,
      ],
    },
    { type: "textarea", key: "catatan", label: "Catatan di bawah (opsional)" },
  ],
  catatan: [
    { type: "text", key: "judul", label: "Judul (opsional)" },
    { type: "textarea", key: "teks", label: "Isi catatan" },
    { type: "select", key: "nada", label: "Jenis", options: opsi([["info", "Informasi"], ["sukses", "Sukses"], ["peringatan", "Peringatan"]]) },
  ],
  "daftar-status": [
    { type: "text", key: "judul", label: "Judul" },
    {
      type: "list",
      key: "items",
      label: "Poin",
      itemLabel: "Poin",
      newItem: () => ({ judul: "Poin baru", keterangan: "", status: "baik" }),
      fields: [
        { type: "text", key: "judul", label: "Judul" },
        { type: "text", key: "keterangan", label: "Keterangan" },
        { type: "select", key: "status", label: "Status", options: opsi([["baik", "Baik"], ["peringatan", "Peringatan"], ["bahaya", "Bahaya"]]) },
      ],
    },
  ],
  peta: [
    { type: "text", key: "judul", label: "Judul peta" },
    { type: "textarea", key: "keterangan", label: "Keterangan" },
    { type: "boolean", key: "tampilkanTabel", label: "Tampilkan tabel di bawah peta" },
    { type: "text", key: "judulTabel", label: "Judul tabel" },
    {
      type: "list",
      key: "items",
      label: "Data provinsi",
      itemLabel: "Provinsi",
      newItem: () => ({ provinsi: "", nilai: "0" }),
      fields: [
        { type: "text", key: "provinsi", label: "Nama provinsi (sesuai peta)" },
        { type: "text", key: "nilai", label: "Jumlah" },
      ],
    },
  ],
  navigasi: [
    { type: "text", key: "kembaliLabel", label: "Label tombol kembali" },
    { type: "text", key: "kembaliHref", label: "Alamat tombol kembali (kosongkan untuk menyembunyikan)", placeholder: "/" },
    { type: "text", key: "berikutnyaLabel", label: "Label tombol berikutnya" },
    { type: "text", key: "berikutnyaHref", label: "Alamat tombol berikutnya (kosongkan untuk menyembunyikan)" },
  ],
  sorotan: [
    {
      type: "list",
      key: "items",
      label: "Kartu sorotan",
      itemLabel: "Sorotan",
      newItem: () => ({ judul: "Judul", teks: "", gambar: "", gaya: "hijau" }),
      fields: [
        { type: "text", key: "judul", label: "Judul" },
        { type: "textarea", key: "teks", label: "Teks" },
        { type: "select", key: "gaya", label: "Gaya", options: opsi([["hijau", "Hijau"], ["gelap", "Hijau gelap"], ["gambar", "Gambar latar"]]) },
        { type: "text", key: "gambar", label: "Alamat gambar (untuk gaya Gambar latar)", placeholder: "/tata-kelola/foto.jpg" },
      ],
    },
  ],
  "judul-bagian": [
    { type: "text", key: "judul", label: "Judul" },
    { type: "text", key: "deskripsi", label: "Deskripsi (opsional)" },
    { type: "select", key: "gaya", label: "Gaya", options: opsi([["pita", "Pita hijau"], ["teks", "Teks besar"]]) },
  ],
  predikat: [
    { type: "text", key: "judul", label: "Judul" },
    { type: "text", key: "badge", label: "Badge" },
    { type: "text", key: "huruf", label: "Predikat (huruf besar di tengah)" },
    { type: "text", key: "skor", label: "Teks skor" },
    { type: "text", key: "aktif", label: "Skala yang ditebalkan" },
    {
      type: "list",
      key: "skala",
      label: "Skala",
      itemLabel: "Skala",
      newItem: () => ({ label: "A", warna: "hijau" }),
      fields: [{ type: "text", key: "label", label: "Label" }, WARNA_ITEM],
    },
    { type: "textarea", key: "kutipan", label: "Kutipan (opsional)" },
  ],
  gambar: [
    { type: "text", key: "judul", label: "Judul" },
    { type: "text", key: "deskripsi", label: "Deskripsi" },
    { type: "text", key: "src", label: "Alamat gambar", placeholder: "/tridharma/penelitian/chart-tren-proposal.png" },
    { type: "text", key: "alt", label: "Teks alternatif (untuk pembaca layar)" },
  ],
};

/** Ringkasan satu baris untuk daftar blok di editor halaman. */
export function blockSummary(tipe: BlockTipe, props: Record<string, unknown>): string {
  const text = (value: unknown) => (typeof value === "string" ? value : "");
  const count = (value: unknown) => (Array.isArray(value) ? value.length : 0);
  switch (tipe) {
    case "hero":
    case "judul-bagian":
    case "daftar-progres":
    case "daftar-status":
    case "predikat":
    case "gambar":
    case "peta":
      return text(props.judul) || "(tanpa judul)";
    case "kartu":
      return `${count(props.items)} kartu: ${(props.items as { label?: string }[] | undefined)?.map((item) => item.label).join(", ") ?? ""}`;
    case "grafik":
      return text(props.judul) || "Grafik dari Pembuat Grafik";
    case "tabel":
      return `${text(props.judul) || "(tanpa judul)"} · ${props.sumber === "dataset" ? "dari dataset" : `${count(props.baris)} baris`}`;
    case "catatan":
      return text(props.teks).slice(0, 80);
    case "navigasi":
      return [props.kembaliHref && `← ${text(props.kembaliHref)}`, props.berikutnyaHref && `→ ${text(props.berikutnyaHref)}`].filter(Boolean).join("  ");
    case "sorotan":
      return (props.items as { judul?: string }[] | undefined)?.map((item) => item.judul).join(", ") ?? "";
  }
}

export { BLOCK_DEFAULTS };
