// Pengolah kalimat admin untuk asisten berbasis aturan: huruf kecil, tanpa tanda baca, sinonim disamakan.

/** Kata yang tidak membawa makna data (perintah, kata sambung, sapaan). */
export const KATA_UMUM = new Set(
  (
    "buat buatkan bikin bikinkan tolong coba dong ya yuk mohon minta saya aku kami mau ingin pengen tampilkan tampilin lihat lihatkan " +
    "tunjukkan perlihatkan sajikan grafik grafiknya chart diagram visualisasi gambar yang dan atau dengan dari untuk di ke pada " +
    "dalam oleh antara secara sebagai seperti bentuk berbentuk model jenis pakai pakailah memakai menggunakan isi isinya adalah ialah " +
    "itu ini nya kah lah pun juga saja aja sih kan nih tuh deh berapa banyak banyaknya jumlah jumlahnya total totalnya hitung hitungan " +
    "perbandingan bandingkan membandingkan dibandingkan banding vs versus komparasi data datanya semua seluruh keseluruhan tiap setiap " +
    "per berdasarkan menurut dikelompokkan kelompok by sumbu kategori nilai tahunan bulanan tren perkembangan grafiknya " +
    "batang bar column kolom garis line donat donut pie lingkaran kue kartu angka kpi tabel table progres progress peta map sebaran " +
    "rata rerata average mean unik berbeda distinct terbanyak terbesar tertinggi teratas top terkecil terendah tersedikit urut urutkan " +
    "diurutkan maksimal maks minimal min cek periksa screening kualitas validasi rapikan bersihkan masalah apakah ada bagaimana gimana " +
    "kenapa mengapa the of and a an"
  ).split(" "),
);

/** Sinonim → kata baku yang dipakai nama dataset/kolom. */
const SINONIM: Record<string, string> = {
  mhs: "mahasiswa",
  mahasiswi: "mahasiswa",
  siswa: "mahasiswa",
  dsn: "dosen",
  pengajar: "dosen",
  fak: "fakultas",
  progdi: "prodi",
  jurusan: "prodi",
  alumni: "lulusan",
  wisudawan: "lulusan",
  thn: "tahun",
  gender: "kelamin",
  kelamin: "kelamin",
  daerah: "provinsi",
  jurnal: "publikasi",
  artikel: "publikasi",
  riset: "penelitian",
  pengabdian: "pengabdian",
  pendaftaran: "pendaftar",
  kerjasama: "kerjasama",
  mou: "kerjasama",
  moa: "kerjasama",
};

/**
 * Kata yang di data kampus bisa tertulis dengan beberapa istilah. Kata admin dicocokkan dengan semua
 * istilahnya, mis. "pengeluaran" cocok dengan kolom "realisasi" atau dataset "Belanja".
 */
const ISTILAH_LAIN: Record<string, string[]> = {
  pemasukan: ["pendapatan", "penerimaan", "pemasukan"],
  pendapatan: ["pendapatan", "penerimaan", "pemasukan"],
  penerimaan: ["penerimaan", "pendapatan", "pemasukan"],
  income: ["pendapatan", "penerimaan"],
  revenue: ["pendapatan", "penerimaan"],
  pengeluaran: ["pengeluaran", "realisasi", "belanja", "biaya"],
  belanja: ["belanja", "realisasi", "pengeluaran", "biaya"],
  biaya: ["biaya", "belanja", "realisasi", "pengeluaran"],
  expense: ["pengeluaran", "realisasi", "belanja", "biaya"],
  spending: ["pengeluaran", "realisasi", "belanja"],
  anggaran: ["anggaran", "pagu"],
  budget: ["anggaran", "pagu"],
  pagu: ["pagu", "anggaran"],
  uang: ["keuangan", "pendapatan", "anggaran"],
  dana: ["dana", "anggaran", "pendapatan"],
  karyawan: ["pegawai", "tendik", "karyawan"],
  pegawai: ["pegawai", "tendik", "karyawan"],
  tendik: ["tendik", "pegawai", "karyawan"],
  kerjasama: ["kerjasama", "mitra", "dokumen"],
  akreditasi: ["akreditasi", "peringkat"],
};

/** Kata itu sendiri beserta istilah lain yang maknanya sama. */
export function varian(kata: string) {
  return ISTILAH_LAIN[kata] ?? [kata];
}

/** Salah satu istilah kata cocok dengan salah satu kata di kumpulan. */
export function adaVarian(kata: string, kumpulan: Iterable<string>) {
  const daftar = [...kumpulan];
  return varian(kata).some((item) => adaDi(item, daftar));
}

/** Frasa dua kata yang disatukan sebelum dipecah per kata (frasa yang lebih panjang lebih dulu). */
const FRASA: [RegExp, string][] = [
  [/\bpenerimaan mahasiswa baru\b/g, "pmb"],
  [/\bprogram studi\b/g, "prodi"],
  [/\bjenis kelamin\b/g, "kelamin"],
  [/\bkerja sama\b/g, "kerjasama"],
  [/\bmahasiswa baru\b/g, "mahasiswa_baru"],
  [/\btepat waktu\b/g, "tepat_waktu"],
  [/\brata rata\b/g, "rata"],
];

export function normalisasi(teks: string) {
  let hasil = teks
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  for (const [pola, ganti] of FRASA) hasil = hasil.replace(pola, ganti);
  return hasil;
}

/** Kata dasar sederhana: buang akhiran -nya dan samakan sinonim. */
export function kataDasar(kata: string) {
  let k = kata;
  if (k.length > 6 && k.endsWith("nya")) k = k.slice(0, -3);
  return SINONIM[k] ?? k;
}

/** Kata bermakna dari kalimat admin (tanpa kata umum & angka). */
export function kataPenting(teks: string) {
  return normalisasi(teks)
    .split(" ")
    .map(kataDasar)
    .filter((kata) => kata.length > 1 && !KATA_UMUM.has(kata) && !/^\d+$/.test(kata));
}

/** Kata-kata dari nama dataset/kolom ("Dosen per Fakultas & Pendidikan", "jenis_kelamin"). */
export function kataNama(...nama: string[]) {
  const hasil = new Set<string>();
  for (const teks of nama) {
    const norm = normalisasi(teks.replace(/[_-]+/g, " "));
    const kata = norm.split(" ").filter(Boolean).map(kataDasar);
    kata.forEach((item) => hasil.add(item));
    // "kerja sama" → "kerjasama", "jenis kelamin" → "kelamin" sudah lewat FRASA; gabungan dua kata untuk sisanya.
    for (let i = 0; i + 1 < kata.length; i++) hasil.add(kata[i] + kata[i + 1]);
  }
  return hasil;
}

/** Dua kata dianggap sama bila persis, atau salah satu awalan yang lain (≥ 5 huruf), mis. "publikasi" ~ "publikasinya". */
export function cocok(a: string, b: string) {
  if (a === b) return true;
  const [pendek, panjang] = a.length <= b.length ? [a, b] : [b, a];
  return pendek.length >= 5 && panjang.startsWith(pendek);
}

export function adaDi(kata: string, kumpulan: Iterable<string>) {
  for (const item of kumpulan) if (cocok(kata, item)) return true;
  return false;
}

/** Bentuk pembanding nilai kategori: "Fak. Teknik " ~ "fakultas teknik" ~ "FAKULTAS  TEKNIK". */
export function kunciNilai(nilai: string) {
  return normalisasi(nilai)
    .replace(/\b(fakultas|fak|prodi|program studi|ps)\b/g, " ")
    .replace(/\s+/g, "")
    .trim();
}

/** Label HURUF BESAR dari sistem sumber ("PENDAFTAR", "TAHUN_MASUK") menjadi "Pendaftar", "Tahun Masuk". */
export function rapikanLabel(label: string) {
  const bersih = label.replace(/_/g, " ").trim();
  return bersih.length > 3 && bersih === bersih.toUpperCase() && /[A-Z]/.test(bersih) ? hurufBesarAwal(bersih.toLowerCase()) : bersih;
}

export function hurufBesarAwal(teks: string) {
  return teks.replace(/(^|\s)\S/g, (huruf) => huruf.toUpperCase());
}
