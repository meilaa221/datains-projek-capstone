import type { Agregasi, ChartTemplate, Urutan } from "@/lib/charts/types";
import { nilaiBerbeda, type DatasetKatalog } from "./katalog";
import { adaDi, adaVarian, cocok, hurufBesarAwal, kataDasar, kataPenting, kunciNilai, normalisasi, rapikanLabel, varian } from "./teks";

// Rencana grafik: hasil memahami kalimat admin, sudah dicocokkan dengan dataset & kolom yang ada.
// Disusun oleh aturan bawaan (file ini) atau oleh model AI (llm.ts); keduanya lalu dibangun oleh bangun.ts.

export interface SeriRencana {
  dataset: DatasetKatalog;
  /** Kolom yang dihitung; null = hitung banyak baris. */
  kolom: string | null;
  agregasi: Agregasi;
  label: string;
  filter: { kolom: string; nilai: string } | null;
}

export interface RencanaGrafik {
  /** Hanya memeriksa data, tanpa membuat grafik. */
  cekSaja: boolean;
  /** null = dipilih otomatis. */
  template: ChartTemplate | null;
  /** Kata kolom kategori yang diminta ("fakultas"); null = otomatis; "" = tanpa kategori (total saja). */
  dimensiKata: string | null;
  seri: SeriRencana[];
  urutan: Urutan | null;
  batas: number | null;
  judul: string | null;
  /** Kata dari pertanyaan yang tidak cocok dengan data apa pun. */
  tidakDikenal: string[];
  /** Dataset lain yang juga cocok, untuk disebut di jawaban. */
  alternatif: DatasetKatalog[];
  catatan: string[];
}

// ---------------- Kolom kategori ----------------

/** Kata kategori → kolom lain yang maknanya sama. */
const DIMENSI_SETARA: Record<string, RegExp> = {
  tahun: /^(tahun|angkatan|periode|tahun_[a-z_]+|[a-z_]+_tahun)$/,
  prodi: /prodi|program_studi/,
  kelamin: /kelamin|gender/,
  provinsi: /provinsi|propinsi/,
  fakultas: /fakultas/,
};

const URUTAN_DIMENSI = ["fakultas", "prodi", "jenjang", "tahun", "angkatan", "status", "kategori", "jenis", "unit", "sumber", "provinsi"];

/** Kolom kategori di dataset yang cocok dengan kata, mis. "tahun" → "tahun_keluar". */
export function cariKolomDimensi(dataset: DatasetKatalog, kata: string): string | null {
  const kandidat = dataset.kolom.filter((column) => column.key !== dataset.kolomIdentitas);
  const persis = kandidat.find((column) => column.key === kata);
  if (persis) return persis.key;
  const setara = DIMENSI_SETARA[kata];
  if (setara) {
    const hasil = kandidat.filter((column) => setara.test(column.key));
    // "tahun" lebih tepat ke kolom "tahun" daripada "tahun_lulus".
    if (hasil.length) return (hasil.find((column) => column.key.startsWith(kata)) ?? hasil[0]).key;
  }
  const lewatKata = kandidat.find((column) => adaDi(kata, dataset.kataKolom.get(column.key) ?? []));
  return lewatKata?.key ?? null;
}

const jumlahBerbeda = (dataset: DatasetKatalog, key: string) => nilaiBerbeda(dataset, key).length;

/** Kategori bawaan bila admin tidak menyebutkan "per ...": kolom yang paling umum dan isinya 2–40 nilai. */
export function dimensiOtomatis(datasets: DatasetKatalog[], utamakanWaktu: boolean): string | null {
  const urutan = utamakanWaktu ? ["tahun", ...URUTAN_DIMENSI] : URUTAN_DIMENSI;
  for (const kata of urutan) {
    const semuaPunya = datasets.every((dataset) => {
      const key = cariKolomDimensi(dataset, kata);
      if (!key) return false;
      const n = jumlahBerbeda(dataset, key);
      return n >= 2 && n <= 40;
    });
    if (semuaPunya) return kata;
  }
  return null;
}

// ---------------- Pencocokan dataset ----------------

const simpananNilai = new WeakMap<DatasetKatalog, Map<string, { kolom: string; nilai: string }[]>>();

/** Nilai kategori (≤ 60 nilai per kolom) yang bisa dipakai sebagai filter, mis. status "AKTIF". */
function indeksNilai(dataset: DatasetKatalog) {
  let indeks = simpananNilai.get(dataset);
  if (indeks) return indeks;
  indeks = new Map();
  for (const column of dataset.kolom) {
    if (column.tipe === "ukuran" || column.key === dataset.kolomIdentitas) continue;
    const nilai = nilaiBerbeda(dataset, column.key);
    if (nilai.length > 60) continue;
    for (const item of nilai) {
      for (const kata of normalisasi(item).split(" ").map(kataDasar)) {
        if (kata.length < 3) continue;
        const daftar = indeks.get(kata) ?? [];
        daftar.push({ kolom: column.key, nilai: item });
        indeks.set(kata, daftar);
      }
    }
  }
  simpananNilai.set(dataset, indeks);
  return indeks;
}

interface Kecocokan {
  dataset: DatasetKatalog;
  skor: number;
  /** Kata yang cocok dengan nama dataset (biasanya "benda" yang dihitung, mis. mahasiswa). */
  lewatNama: string[];
  /** Kata → kolom angka yang cocok. */
  lewatKolom: Map<string, string>;
  /** Kata → nilai kategori yang cocok (dipakai sebagai filter). */
  lewatNilai: Map<string, { kolom: string; nilai: string }>;
}

function nilaiCocok(dataset: DatasetKatalog, kata: string, dimensiKey: string | null) {
  const indeks = indeksNilai(dataset);
  const daftar = varian(kata).flatMap((item) => indeks.get(item) ?? []);
  if (!daftar.length) return null;
  // Lebih baik nilai yang utuh sama ("aktif" = "AKTIF") daripada sebagian ("aktif" di "NON-AKTIF").
  const utuh = daftar.filter((item) => item.kolom !== dimensiKey && kunciNilai(item.nilai) === kata);
  return utuh[0] ?? daftar.find((item) => item.kolom !== dimensiKey) ?? null;
}

function cocokkan(dataset: DatasetKatalog, kataTopik: string[], dimensiKata: string | null): Kecocokan {
  const hasil: Kecocokan = { dataset, skor: 0, lewatNama: [], lewatKolom: new Map(), lewatNilai: new Map() };
  const dimensiKey = dimensiKata ? cariKolomDimensi(dataset, dimensiKata) : null;
  for (const kata of kataTopik) {
    const kolomAngka = dataset.kolom.find((column) => column.tipe === "ukuran" && adaVarian(kata, dataset.kataKolom.get(column.key) ?? []));
    if (adaVarian(kata, dataset.kataNama)) {
      hasil.skor += 3;
      hasil.lewatNama.push(kata);
      // "pendaftar" di dataset "PMB" sekaligus nama kolom: dihitung kolomnya.
      if (kolomAngka) hasil.lewatKolom.set(kata, kolomAngka.key);
      continue;
    }
    if (kolomAngka) {
      hasil.skor += 2;
      hasil.lewatKolom.set(kata, kolomAngka.key);
      continue;
    }
    const nilai = nilaiCocok(dataset, kata, dimensiKey);
    if (nilai) {
      hasil.skor += 1.5;
      hasil.lewatNilai.set(kata, nilai);
      continue;
    }
    if (dataset.kolom.some((column) => adaVarian(kata, dataset.kataKolom.get(column.key) ?? []))) hasil.skor += 0.5;
  }
  if (hasil.skor === 0) return hasil;
  // Nama dataset memuat hal lain yang tidak disebut admin ("Publikasi Dosen" saat bertanya tentang dosen):
  // kemungkinan dataset itu menghitung hal lain, jadi diturunkan.
  const lain = dataset.kataJudul.filter((kata) => !kataTopik.some((topik) => varian(topik).some((item) => cocok(item, kata))) && !(dimensiKata && cocok(dimensiKata, kata)));
  hasil.skor -= Math.min(lain.length * 0.75, 2);
  if (dimensiKata && dimensiKata !== "") {
    if (dimensiKey) hasil.skor += 1;
    else hasil.skor -= 4;
  }
  // Pemecah seri: data dari sistem sumber, isi lebih banyak, dan sering dipakai grafik lain.
  if (dataset.sumber) hasil.skor += 0.5;
  if (dataset.kolomIdentitas && hasil.lewatNama.length) hasil.skor += 0.5;
  hasil.skor += Math.min(dataset.rows.length, 2000) / 4000 + Math.min(dataset.jumlahGrafik, 10) * 0.05;
  return hasil;
}

const terbaik = (daftar: Kecocokan[]) => daftar.filter((item) => item.skor > 0).sort((a, b) => b.skor - a.skor);

// ---------------- Membaca kalimat ----------------

function bacaTemplate(teks: string): ChartTemplate | null {
  if (/\b(peta|map)\b/.test(teks)) return "PETA";
  if (/\b(donut|donat|pie|lingkaran|kue|proporsi|komposisi|persentase)\b/.test(teks)) return "DONUT";
  if (/\b(garis|line)\b/.test(teks)) return "LINE";
  if (/\b(batang|bar|column)\b/.test(teks)) return "BAR";
  if (/\b(kartu|kpi|scorecard)\b/.test(teks)) return "KPI";
  if (/\b(tabel|table)\b/.test(teks)) return "TABLE";
  if (/\b(progres|progress)\b/.test(teks)) return "PROGRES";
  if (/\b(tren|perkembangan|dari tahun ke tahun|per tahun|tiap tahun|setiap tahun)\b/.test(teks)) return "LINE";
  return null;
}

function bacaUrutan(teks: string): { urutan: Urutan | null; batas: number | null } {
  const batas = Number(/\b(?:top|teratas|terbanyak|terbesar|tertinggi)\s+(\d{1,2})\b/.exec(teks)?.[1] ?? /\b(\d{1,2})\s+(?:teratas|terbanyak|terbesar|tertinggi)\b/.exec(teks)?.[1] ?? 0);
  if (/\b(terkecil|terendah|tersedikit|paling sedikit)\b/.test(teks)) return { urutan: "ASC", batas: batas || null };
  if (/\b(terbanyak|terbesar|tertinggi|teratas|top|urut|urutkan|diurutkan|ranking|peringkat)\b/.test(teks)) return { urutan: "DESC", batas: batas || null };
  return { urutan: null, batas: batas || null };
}

function bacaDimensi(teks: string): string | null {
  const cocokPer = /\b(?:per|tiap|setiap|berdasarkan|menurut|dikelompokkan|kelompok|by)\s+([a-z_]+)/.exec(teks) ?? /\bsebaran\s+([a-z_]+)/.exec(teks);
  if (cocokPer) return kataDasar(cocokPer[1]);
  if (/\bdari tahun ke tahun\b/.test(teks)) return "tahun";
  return null;
}

/** "tahun 2024", "angkatan 2022", atau tahun yang berdiri sendiri. */
function bacaTahun(teks: string): { kata: string; nilai: string } | null {
  const cocokTahun = /\b(tahun|angkatan|periode)\s+(\d{4})\b/.exec(teks);
  if (cocokTahun) return { kata: cocokTahun[1], nilai: cocokTahun[2] };
  const lepas = /\b((?:19|20)\d{2})\b/.exec(teks);
  return lepas ? { kata: "tahun", nilai: lepas[1] } : null;
}

const TOTAL_SAJA = /\b(berapa|total|keseluruhan|seluruh)\b/;

export function rencanaDariAturan(pertanyaan: string, katalog: DatasetKatalog[]): RencanaGrafik {
  const teks = normalisasi(pertanyaan);
  const cekSaja = /\b(cek|periksa|screening|kualitas|validasi|rapikan|bersihkan)\b/.test(teks) && !/\b(grafik|chart|diagram|buat|buatkan|bikin)\b/.test(teks);
  const template = bacaTemplate(teks);
  const { urutan, batas } = bacaUrutan(teks);
  const tahun = bacaTahun(teks);
  let dimensiKata = bacaDimensi(teks);
  if (!dimensiKata && template === "PETA") dimensiKata = "provinsi";
  const agregasiAngka: Agregasi = /\b(rata|rerata|average|mean)\b/.test(teks) ? "AVG" : /\b(maksimum|terbesar nilainya)\b/.test(teks) ? "MAX" : "SUM";
  const hitungUnik = /\b(unik|berbeda|distinct)\b/.test(teks);

  const tahunDipakaiFilter = tahun && !(dimensiKata && DIMENSI_SETARA.tahun.test(dimensiKata));
  const topik = [
    ...new Set(
      kataPenting(pertanyaan).filter(
        (kata) => !(dimensiKata && cocok(kata, dimensiKata)) && !(tahunDipakaiFilter && (kata === tahun!.kata || kata === "tahun")),
      ),
    ),
  ];
  // Tanpa "per ..." dan bertanya total ("berapa total dosen"): satu angka, bukan grafik per kategori.
  if (!dimensiKata && (template === "KPI" || (!template && TOTAL_SAJA.test(teks)))) dimensiKata = "";

  const rencana: RencanaGrafik = {
    cekSaja,
    template,
    dimensiKata,
    seri: [],
    urutan,
    batas,
    judul: null,
    tidakDikenal: [],
    alternatif: [],
    catatan: [],
  };
  if (!topik.length) return rencana;

  const kandidat = katalog.filter((dataset) => dataset.rows.length > 0);
  const peringkat = terbaik(kandidat.map((dataset) => cocokkan(dataset, topik, dimensiKata)));
  const utama = peringkat[0];
  if (!utama) {
    rencana.tidakDikenal = topik;
    return rencana;
  }
  rencana.alternatif = peringkat.slice(1, 4).filter((item) => item.skor >= utama.skor - 1.5).map((item) => item.dataset);

  // Kata yang tidak tertangkap dataset utama: bila cocok dengan nama dataset lain (mis. "dosen" saat
  // dataset utama berisi mahasiswa), jadikan seri dari dataset itu → grafik campuran.
  const tertangkap = (cocokan: Kecocokan, kata: string) => cocokan.lewatNama.includes(kata) || cocokan.lewatKolom.has(kata) || cocokan.lewatNilai.has(kata);
  const kelompok: Kecocokan[] = [utama];
  for (const kata of topik) {
    if (kelompok.some((item) => tertangkap(item, kata))) continue;
    const lain = terbaik(kandidat.map((dataset) => cocokkan(dataset, [kata], dimensiKata))).find((item) => item.lewatNama.includes(kata) || item.lewatKolom.has(kata));
    if (!lain) {
      rencana.tidakDikenal.push(kata);
      continue;
    }
    const sudah = kelompok.find((item) => item.dataset.id === lain.dataset.id);
    if (sudah) {
      if (lain.lewatKolom.has(kata)) sudah.lewatKolom.set(kata, lain.lewatKolom.get(kata)!);
      else sudah.lewatNama.push(kata);
    }
    else if (kelompok.length < 4) kelompok.push(lain);
  }
  pilihCakupanTerbaik(kelompok, kandidat, dimensiKata ?? (template === "LINE" ? "tahun" : null), dimensiKata);

  for (const item of kelompok) rencana.seri.push(...seriDari(item, { agregasiAngka, hitungUnik, tahun: tahunDipakaiFilter ? tahun : null, catatan: rencana.catatan }));
  return rencana;
}

const kataWaktu = (kata: string) => DIMENSI_SETARA.tahun.test(kata) || kata === "bulan";

/**
 * Di antara dataset yang skornya hampir sama, pilih yang kategorinya paling cocok:
 * - grafik gabungan: paling banyak kategori yang sama dengan dataset lain (mis. tahun 2021–2025 di kedua data),
 * - satu dataset per waktu: rentang waktu paling panjang.
 * Mencegah grafik "pemasukan vs pengeluaran" bernilai 0 di tahun yang hanya ada di salah satu dataset.
 */
function pilihCakupanTerbaik(kelompok: Kecocokan[], kandidat: DatasetKatalog[], dimensiCakupan: string | null, dimensiKata: string | null) {
  if (!dimensiCakupan || (kelompok.length === 1 && !kataWaktu(dimensiCakupan))) return;
  const nilaiKategori = (cocokan: Kecocokan) => {
    const key = cariKolomDimensi(cocokan.dataset, dimensiCakupan);
    return new Set(key ? nilaiBerbeda(cocokan.dataset, key).map(kunciNilai) : []);
  };
  kelompok.forEach((sekarang, index) => {
    const kata = [...new Set([...sekarang.lewatNama, ...sekarang.lewatKolom.keys(), ...sekarang.lewatNilai.keys()])];
    const lainnya = kelompok.filter((_, j) => j !== index).map(nilaiKategori);
    const cakupan = (cocokan: Kecocokan) => {
      const milik = nilaiKategori(cocokan);
      if (!lainnya.length) return milik.size;
      return lainnya.reduce((jumlah, set) => jumlah + [...set].filter((nilai) => milik.has(nilai)).length, 0);
    };
    const pengganti = terbaik(kandidat.map((dataset) => cocokkan(dataset, kata, dimensiKata)))
      .filter((item) => item.skor >= sekarang.skor - 1.5 && kata.every((k) => item.lewatNama.includes(k) || item.lewatKolom.has(k) || item.lewatNilai.has(k)))
      .filter((item) => !kelompok.some((lain, j) => j !== index && lain.dataset.id === item.dataset.id))
      .sort((a, b) => cakupan(b) - cakupan(a) || b.skor - a.skor)[0];
    if (pengganti && pengganti.dataset.id !== sekarang.dataset.id && cakupan(pengganti) > cakupan(sekarang)) kelompok[index] = pengganti;
  });
}

/** Seri yang dihitung dari satu dataset: kolom angka yang disebut, atau banyak baris. */
function seriDari(
  cocokan: Kecocokan,
  opsi: { agregasiAngka: Agregasi; hitungUnik: boolean; tahun: { kata: string; nilai: string } | null; catatan: string[] },
): SeriRencana[] {
  const { dataset } = cocokan;
  let filter: SeriRencana["filter"] = [...cocokan.lewatNilai.values()][0] ?? null;
  if (cocokan.lewatNilai.size > 1) opsi.catatan.push(`Filter hanya bisa satu; yang dipakai ${filter!.kolom} = "${filter!.nilai}".`);
  if (opsi.tahun) {
    const kolomTahun = cariKolomDimensi(dataset, opsi.tahun.kata) ?? cariKolomDimensi(dataset, "tahun");
    const ada = kolomTahun && dataset.rows.some((row) => String(row[kolomTahun] ?? "").trim() === opsi.tahun!.nilai);
    if (!ada) opsi.catatan.push(`Dataset "${dataset.nama}" tidak punya data ${opsi.tahun.kata} ${opsi.tahun.nilai}, jadi filter tahun tidak dipakai.`);
    else if (filter) opsi.catatan.push(`Filter hanya bisa satu; ${opsi.tahun.kata} ${opsi.tahun.nilai} tidak dipakai karena sudah memfilter ${filter.kolom} = "${filter.nilai}".`);
    else filter = { kolom: kolomTahun!, nilai: opsi.tahun.nilai };
  }

  const namaBenda = hurufBesarAwal((cocokan.lewatNama[0] ?? dataset.nama).replace(/_/g, " "));
  const labelKolom = (key: string) => rapikanLabel(dataset.kolom.find((column) => column.key === key)?.label ?? key);
  const kolomDisebut = [...new Set(cocokan.lewatKolom.values())];
  // "mahasiswa aktif" → kolom "Aktif" di dataset mahasiswa: labelnya "Mahasiswa Aktif".
  const labelSeri = (key: string) => {
    const label = labelKolom(key);
    // Cocok lewat istilah lain ("pengeluaran" → kolom "Realisasi"): pakai kata admin agar mudah dibaca.
    const kataAdmin = [...cocokan.lewatKolom.entries()].find(([, kolom]) => kolom === key)?.[0];
    if (kataAdmin && !normalisasi(label).includes(kataAdmin) && varian(kataAdmin).length > 1) return hurufBesarAwal(kataAdmin);
    const benda = cocokan.lewatNama.find((kata) => !cocokan.lewatKolom.has(kata));
    // Kolom yang namanya juga nama dataset ("pendaftar" di "Pendaftar PMB") tidak perlu diberi awalan.
    const kolomJugaNama = [...cocokan.lewatKolom.keys()].some((kata) => cocokan.lewatNama.includes(kata));
    return kolomDisebut.length === 1 && benda && !kolomJugaNama && !normalisasi(label).includes(benda) ? `${hurufBesarAwal(benda.replace(/_/g, " "))} ${label}` : label;
  };

  if (kolomDisebut.length) {
    return kolomDisebut.slice(0, 4).map((key) => ({ dataset, kolom: key, agregasi: opsi.agregasiAngka, label: labelSeri(key), filter }));
  }
  if (opsi.hitungUnik && dataset.kolomIdentitas) {
    return [{ dataset, kolom: dataset.kolomIdentitas, agregasi: "UNIK", label: namaBenda, filter }];
  }
  if (dataset.kolomIdentitas) return [{ dataset, kolom: null, agregasi: "COUNT", label: namaBenda, filter }];

  // Dataset rekap (sudah berupa angka per kategori): jumlahkan kolom angkanya.
  const angka = dataset.kolom.filter((column) => column.tipe === "ukuran" && !/^(no|nomor|urutan)$/.test(column.key));
  const total = angka.find((column) => /^(total|jumlah)$/.test(column.key));
  if (total) return [{ dataset, kolom: total.key, agregasi: opsi.agregasiAngka, label: namaBenda, filter }];
  if (angka.length === 1) return [{ dataset, kolom: angka[0].key, agregasi: opsi.agregasiAngka, label: angka[0].label, filter }];
  if (angka.length > 1) return angka.slice(0, 4).map((column) => ({ dataset, kolom: column.key, agregasi: opsi.agregasiAngka, label: column.label, filter }));
  return [{ dataset, kolom: null, agregasi: "COUNT", label: namaBenda, filter }];
}
