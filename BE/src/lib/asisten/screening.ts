import { parseAngka } from "@/lib/blocks/table";
import type { HasilScreening, TemuanScreening } from "@/shared/asisten";
import { labelKolom, type DatasetKatalog } from "./katalog";
import { kunciNilai } from "./teks";

// Pemeriksaan kualitas data. Semua angka dihitung oleh kode (bukan AI), jadi hasilnya pasti.

const KOSONG = new Set(["", "-", "—", "null", "NULL", "n/a", "N/A"]);
const angka = (n: number) => new Intl.NumberFormat("id-ID").format(n);
const persen = (bagian: number, total: number) => `${Math.round((bagian / Math.max(total, 1)) * 100)}%`;
const MAKS_CONTOH = 5;

function isiSel(value: unknown) {
  return value === undefined || value === null ? "" : String(value).trim();
}

/** Batas pencilan cara IQR (kuartil): nilai di luar Q1 − 3·IQR … Q3 + 3·IQR dianggap janggal. */
function batasPencilan(values: number[]) {
  const urut = [...values].sort((a, b) => a - b);
  const q = (p: number) => urut[Math.min(urut.length - 1, Math.max(0, Math.round(p * (urut.length - 1))))];
  const q1 = q(0.25);
  const q3 = q(0.75);
  const iqr = q3 - q1;
  return iqr > 0 ? { bawah: q1 - 3 * iqr, atas: q3 + 3 * iqr } : null;
}

/**
 * Periksa satu dataset. `kolomDipakai`: kolom yang dipakai grafik; temuan di kolom lain cukup jadi info.
 * Tanpa `kolomDipakai` (admin minta cek data), semua kolom dinilai sama.
 */
export function periksaDataset(dataset: DatasetKatalog, kolomDipakai?: string[]): HasilScreening {
  const temuan: TemuanScreening[] = [];
  const { rows } = dataset;
  const tambah = (tingkat: TemuanScreening["tingkat"], teks: string, contoh: string[] = []) => temuan.push({ tingkat, teks, contoh: contoh.slice(0, MAKS_CONTOH) });

  if (rows.length === 0) {
    tambah("masalah", "Dataset kosong, belum ada baris data.");
    return { datasetId: dataset.id, datasetNama: dataset.nama, jumlahBaris: 0, jumlahKolom: dataset.kolom.length, temuan };
  }

  if (dataset.sumber) {
    if (dataset.sumber.pesanError) tambah("masalah", `Sinkron terakhir dari ${dataset.sumber.nama} gagal: ${dataset.sumber.pesanError}`);
    const waktu = dataset.sumber.terakhirSinkron;
    const hari = waktu ? Math.floor((Date.now() - waktu.getTime()) / 86_400_000) : null;
    if (hari === null) tambah("peringatan", `Dataset belum pernah disinkron dari ${dataset.sumber.nama}.`);
    else if (hari > 7) tambah("peringatan", `Data terakhir disinkron dari ${dataset.sumber.nama} ${hari} hari lalu; mungkin sudah tidak terbaru.`);
    else tambah("info", `Data dari ${dataset.sumber.nama}, terakhir disinkron ${hari === 0 ? "hari ini" : `${hari} hari lalu`}.`);
  }

  // Penanda baris ganda (NIM/NIDN muncul dua kali).
  const idKey = dataset.kolomIdentitas ?? dataset.kolom.find((column) => /^(nim|nidn|nip|nik)$/.test(column.key))?.key;
  if (idKey) {
    const hitung = new Map<string, number>();
    for (const row of rows) {
      const nilai = isiSel(row[idKey]);
      if (nilai) hitung.set(nilai, (hitung.get(nilai) ?? 0) + 1);
    }
    const ganda = [...hitung.entries()].filter(([, n]) => n > 1);
    if (ganda.length) {
      tambah("masalah", `${angka(ganda.length)} ${labelKolom(dataset, idKey)} muncul lebih dari sekali, sehingga bisa terhitung dobel.`, ganda.map(([nilai, n]) => `${nilai} (${n}×)`));
    } else {
      tambah("ok", `Tidak ada ${labelKolom(dataset, idKey)} ganda.`);
    }
  }

  for (const column of dataset.kolom) {
    const label = labelKolom(dataset, column.key);
    const dipakai = !kolomDipakai || kolomDipakai.includes(column.key);
    const tingkat = (berat: TemuanScreening["tingkat"]) => (dipakai ? berat : "info");
    const ket = dipakai ? "" : " (kolom ini tidak dipakai grafik)";
    const isi = rows.map((row) => isiSel(row[column.key]));
    const kosong = isi.filter((nilai) => KOSONG.has(nilai)).length;
    if (kosong === rows.length) {
      tambah(tingkat("peringatan"), `Kolom "${label}" kosong semua${ket}.`);
      continue;
    }
    if (kosong > 0) tambah(tingkat(kosong / rows.length > 0.2 ? "masalah" : "peringatan"), `Kolom "${label}" kosong di ${angka(kosong)} baris (${persen(kosong, rows.length)})${ket || `; baris itu tidak masuk hitungan per ${label.toLowerCase()}`}.`);

    const terisi = isi.filter((nilai) => !KOSONG.has(nilai));
    if (column.tipe === "ukuran") {
      const bukanAngka = terisi.filter((nilai) => parseAngka(nilai) === null);
      if (bukanAngka.length) tambah(tingkat("masalah"), `Kolom angka "${label}" berisi ${angka(bukanAngka.length)} nilai yang bukan angka; nilai itu dilewati saat dijumlah.`, [...new Set(bukanAngka)]);
      const nilaiAngka = terisi.map((nilai) => parseAngka(nilai)).filter((n): n is number => n !== null);
      const batas = nilaiAngka.length >= 8 ? batasPencilan(nilaiAngka) : null;
      if (batas) {
        const janggal = nilaiAngka.filter((n) => n < batas.bawah || n > batas.atas);
        if (janggal.length) tambah(tingkat("peringatan"), `Kolom "${label}" punya ${angka(janggal.length)} nilai yang jauh dari kebanyakan data; pastikan bukan salah ketik.`, [...new Set(janggal)].map((n) => angka(n)));
      }
      continue;
    }
    if (column.key === dataset.kolomIdentitas) continue;

    // Penulisan tidak seragam: "Fakultas Teknik", "fakultas teknik ", "Fak. Teknik".
    const varian = new Map<string, Set<string>>();
    for (const nilai of terisi) {
      const kunci = kunciNilai(nilai);
      if (!kunci) continue;
      const set = varian.get(kunci) ?? new Set();
      set.add(nilai);
      varian.set(kunci, set);
    }
    if (varian.size > 200) continue;
    const ganda = [...varian.values()].filter((set) => set.size > 1);
    if (ganda.length) {
      tambah(tingkat("peringatan"), `Kolom "${label}" punya ${angka(ganda.length)} nilai yang penulisannya berbeda tapi kemungkinan sama; di grafik akan muncul sebagai kategori terpisah.`, ganda.map((set) => [...set].map((nilai) => `"${nilai}"`).join(" / ")));
    }
  }

  if (!temuan.some((item) => item.tingkat === "masalah" || item.tingkat === "peringatan")) tambah("ok", "Tidak ditemukan masalah pada isi data.");
  return { datasetId: dataset.id, datasetNama: dataset.nama, jumlahBaris: rows.length, jumlahKolom: dataset.kolom.length, temuan };
}

/** Kategori yang hanya ada di sebagian dataset yang digabung (mis. fakultas tanpa dosen). */
export function periksaGabungan(kategori: { label: string; ada: boolean[] }[], namaSeri: string[]): TemuanScreening[] {
  const temuan: TemuanScreening[] = [];
  namaSeri.forEach((nama, index) => {
    const hilang = kategori.filter((item) => !item.ada[index]).map((item) => item.label);
    if (hilang.length) {
      temuan.push({
        tingkat: "peringatan",
        teks: `${angka(hilang.length)} kategori tidak punya data ${nama}, jadi nilainya 0. Periksa apakah penulisannya berbeda di dataset ${nama}.`,
        contoh: hilang.slice(0, MAKS_CONTOH),
      });
    }
  });
  if (!temuan.length) temuan.push({ tingkat: "ok", teks: "Semua kategori ditemukan di setiap dataset yang digabung.", contoh: [] });
  return temuan;
}
