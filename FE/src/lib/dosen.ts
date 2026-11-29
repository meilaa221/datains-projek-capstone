import type { DatasetColumn, DatasetRowData } from "./charts/types";

// Profil dosen disimpan sebagai baris dataset "dosen" agar bisa diubah lewat menu Data di panel admin.
// Kolom daftar (keahlian, pendidikan, publikasi) berisi satu entri per baris; bagian entri dipisah " | ".

export const DOSEN_DATASET_KEY = "dosen";

export const DOSEN_KOLOM: DatasetColumn[] = [
  { key: "nidn", label: "NIDN", tipe: "dimensi" },
  { key: "nama", label: "Nama", tipe: "dimensi" },
  { key: "fakultas", label: "Fakultas", tipe: "dimensi" },
  { key: "fakultas_lengkap", label: "Fakultas (nama lengkap)", tipe: "dimensi" },
  { key: "prodi", label: "Program Studi", tipe: "dimensi" },
  { key: "jabatan", label: "Jabatan", tipe: "dimensi" },
  { key: "status", label: "Status", tipe: "dimensi" },
  { key: "foto", label: "Alamat Foto", tipe: "dimensi" },
  { key: "total_publikasi", label: "Total Publikasi", tipe: "ukuran" },
  { key: "h_index", label: "H-Index", tipe: "ukuran" },
  { key: "sinta_score", label: "Sinta Score", tipe: "ukuran" },
  { key: "nik", label: "NIK", tipe: "dimensi" },
  { key: "jenis_kelamin", label: "Jenis Kelamin", tipe: "dimensi" },
  { key: "ttl", label: "Tempat, Tanggal Lahir", tipe: "dimensi" },
  { key: "alamat", label: "Alamat", tipe: "dimensi" },
  { key: "keahlian", label: "Keahlian (satu per baris)", tipe: "dimensi" },
  { key: "pendidikan", label: "Pendidikan (Gelar | Perguruan Tinggi | Tahun)", tipe: "dimensi" },
  { key: "publikasi", label: "Publikasi (Tahun | Judul | Jurnal)", tipe: "dimensi" },
];

export interface Dosen {
  nidn: string;
  nama: string;
  fakultasLengkap: string;
  prodi: string;
  jabatan: string;
  status: string;
  foto: string;
  totalPublikasi: string;
  hIndex: string;
  sintaScore: string;
  nik: string;
  jenisKelamin: string;
  ttl: string;
  alamat: string;
  keahlian: string[];
  pendidikan: { gelar: string; perguruanTinggi: string; tahunLulus: string }[];
  publikasi: { tahun: string; judul: string; jurnal: string }[];
}

const text = (row: DatasetRowData, key: string) => String(row[key] ?? "").trim();
const lines = (value: string) => value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
const parts = (line: string, count: number) => {
  const items = line.split("|").map((item) => item.trim());
  return Array.from({ length: count }, (_, index) => items[index] ?? "");
};
const angka = (row: DatasetRowData, key: string) => {
  const value = row[key];
  return typeof value === "number" ? value.toLocaleString("en-US") : text(row, key);
};

export function rowToDosen(row: DatasetRowData): Dosen {
  return {
    nidn: text(row, "nidn"),
    nama: text(row, "nama"),
    fakultasLengkap: text(row, "fakultas_lengkap") || text(row, "fakultas"),
    prodi: text(row, "prodi"),
    jabatan: text(row, "jabatan"),
    status: text(row, "status"),
    foto: text(row, "foto"),
    totalPublikasi: angka(row, "total_publikasi"),
    hIndex: angka(row, "h_index"),
    sintaScore: angka(row, "sinta_score"),
    nik: text(row, "nik"),
    jenisKelamin: text(row, "jenis_kelamin"),
    ttl: text(row, "ttl"),
    alamat: text(row, "alamat"),
    keahlian: lines(text(row, "keahlian")),
    pendidikan: lines(text(row, "pendidikan")).map((line) => {
      const [gelar, perguruanTinggi, tahunLulus] = parts(line, 3);
      return { gelar, perguruanTinggi, tahunLulus };
    }),
    publikasi: lines(text(row, "publikasi")).map((line) => {
      const [tahun, judul, jurnal] = parts(line, 3);
      return { tahun, judul, jurnal };
    }),
  };
}
