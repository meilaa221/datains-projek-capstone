import { kategoriEkstrem } from "./kartu";
import { rincianRumus } from "./rumus";
import type { FormatKartu } from "./tampilan";
import { URUTAN_LABEL, masalahKolom, type ChartConfig, type ChartResult, type DatasetColumn, type DatasetRowData } from "./types";

// Penjelasan "angka ini dihitung dari apa" dalam kalimat biasa, untuk admin di Pembuat Grafik dan
// pembaca dashboard (ikon ⓘ). Disusun dari konfigurasi grafik dan isi dataset saat ini.

export interface Penjelasan {
  /** Langkah hitung berurutan. */
  langkah: string[];
  /** Untuk rumus: nilai tiap bagian rumus pada seluruh data (setelah filter). */
  rincian: { teks: string; arti: string; nilai: number }[];
  /** Masalah konfigurasi terhadap dataset sekarang (mis. kolom sudah dihapus), atau null. */
  masalah: string | null;
}

const labelKunci = (config: { tampilan: { gabung: { kunci: string } } }, columns: DatasetColumn[]) =>
  columns.find((column) => column.key === config.tampilan.gabung.kunci)?.label ?? config.tampilan.gabung.kunci;

const angka = (value: number) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(value);

function bukanAngka(rows: DatasetRowData[], key: string) {
  return rows.filter((row) => {
    const value = row[key];
    if (typeof value === "number") return false;
    const text = String(value ?? "").trim().replace(/%$/, "");
    return !text || !/^-?[\d.,]+$/.test(text);
  }).length;
}

export function jelaskanGrafik(
  config: Pick<ChartConfig, "template" | "dimensi" | "ukuran" | "agregasi" | "urutan" | "batas" | "filterKolom" | "filterNilai" | "rumus" | "tampilan">,
  columns: DatasetColumn[],
  datasetNama: string,
  rows: DatasetRowData[],
  namaGabungan: string | null = null,
  /** Nilai kunci yang tidak ditemukan di dataset gabungan (mis. jenjang yang belum ada di referensi). */
  tanpaPasangan: string[] = [],
): Penjelasan {
  const labelOf = (key: string) => columns.find((column) => column.key === key)?.label ?? key;
  const langkah: string[] = [`Sumber data: dataset "${datasetNama}" berisi ${angka(rows.length)} baris.`];
  const masalah =
    masalahKolom(config, columns) ??
    (namaGabungan && tanpaPasangan.length
      ? `${labelKunci(config, columns)} ${tanpaPasangan.slice(0, 5).join(", ")}${tanpaPasangan.length > 5 ? ` dan ${angka(tanpaPasangan.length - 5)} lainnya` : ""} tidak ada di dataset "${namaGabungan}"${
          config.tampilan.gabung.saringNilai ? ` (${config.tampilan.gabung.saringNilai})` : ""
        }, jadi angkanya tidak bisa dihitung. Tambahkan barisnya di dataset itu`
      : null);

  let baris = rows;
  if (config.filterKolom && config.filterNilai) {
    baris = rows.filter((row) => String(row[config.filterKolom!] ?? "").trim() === config.filterNilai!.trim());
    langkah.push(`Hanya baris dengan ${labelOf(config.filterKolom)} = "${config.filterNilai}" yang dihitung: ${angka(baris.length)} baris.`);
  }

  if (namaGabungan) {
    langkah.push(`Tiap baris dilengkapi data dari dataset "${namaGabungan}" yang ${labelOf(config.tampilan.gabung.kunci)}-nya sama.`);
  }

  if (config.template === "RINCIAN") {
    langkah.push(`Setiap baris data ditampilkan apa adanya sebagai satu baris tabel (${angka(baris.length)} baris); tidak ada yang dijumlahkan.`);
    if (config.tampilan.tabel.kolom.some((kolom) => /\{=/.test(kolom.pola ?? ""))) {
      langkah.push("Kolom bertanda rumus {= …} dihitung ulang untuk setiap baris dari angka di baris tersebut.");
    }
    if ([...config.tampilan.tabel.kolom.map((kolom) => kolom.pola ?? ""), ...config.tampilan.tabel.barisTotal].some((pola) => pola.includes("{#"))) {
      langkah.push("Kolom bertanda rumus {# …} dihitung dari dataset hitungan untuk setiap baris; @kolom diganti nilai baris tersebut.");
    }
    return { langkah, rincian: [], masalah };
  }

  if (config.dimensi) {
    const kelompok = new Set(baris.map((row) => String(row[config.dimensi!] ?? "—"))).size;
    langkah.push(`Baris dikelompokkan per "${labelOf(config.dimensi)}" (${angka(kelompok)} kelompok); setiap kelompok dihitung terpisah.`);
  }

  let rincian: Penjelasan["rincian"] = [];
  if (config.agregasi === "RUMUS") {
    langkah.push(`Angka dihitung dengan rumus: ${config.rumus.trim().replace(/^=/, "")}`);
    rincian = rincianRumus(config.rumus, columns, baris);
    if (config.dimensi && rincian.length) langkah.push("Nilai bagian rumus di bawah adalah untuk seluruh data; setiap kelompok dihitung dengan cara yang sama.");
  } else if (config.agregasi === "COUNT" && config.ukuran.length === 0) {
    langkah.push("Cara hitung: banyaknya baris (setiap baris dihitung 1).");
  } else {
    for (const key of config.ukuran) {
      const kolom = `"${labelOf(key)}"`;
      if (config.agregasi === "COUNT") {
        langkah.push(`Cara hitung: banyaknya baris yang kolom ${kolom} terisi.`);
      } else if (config.agregasi === "UNIK") {
        const contoh = [...new Set(baris.map((row) => String(row[key] ?? "").trim()).filter(Boolean))].slice(0, 3);
        langkah.push(`Cara hitung: banyaknya nilai berbeda pada kolom ${kolom}${contoh.length ? ` (mis. ${contoh.join(", ")})` : ""}; nilai yang sama dihitung sekali.`);
      } else {
        const dilewati = bukanAngka(baris, key);
        const kata = { SUM: "dijumlahkan", AVG: "dirata-ratakan", MIN: "diambil nilai terkecilnya", MAX: "diambil nilai terbesarnya" }[config.agregasi];
        langkah.push(`Cara hitung: kolom ${kolom} ${kata}${dilewati ? `; ${angka(dilewati)} baris kosong/bukan angka dilewati` : ""}.`);
      }
    }
  }

  if (config.dimensi && config.urutan !== "NONE") langkah.push(`Diurutkan ${URUTAN_LABEL[config.urutan].toLowerCase()}.`);
  if (config.dimensi && config.batas) langkah.push(`Hanya ${angka(config.batas)} kelompok pertama yang ditampilkan.`);

  return { langkah, rincian, masalah };
}

/**
 * Kalimat tambahan untuk Kartu Angka berformat persen/rasio, lengkap dengan angkanya
 * (mis. "1 : (905 ÷ 158) = 1:6") agar salah pilih dataset/pembanding langsung terlihat.
 */
export function langkahPembanding(
  format: FormatKartu,
  pembanding: { judul: string; nilai: number | null } | null,
  utama: number | null,
  result?: ChartResult,
): string | null {
  if (format === "angka") return null;
  if (format === "rata-rata") {
    const values = result?.series[0]?.values ?? [];
    return values.length
      ? `Nilai ${values.length} kategori (${values.map(angka).join(" + ")}) dijumlahkan lalu dibagi ${values.length} = ${angka(values.reduce((a, b) => a + b, 0) / values.length)}.`
      : "Ditampilkan rata-rata nilai semua kategori; belum ada data.";
  }
  if (format === "tertinggi" || format === "terendah") {
    const ekstrem = result ? kategoriEkstrem(result, format) : null;
    return ekstrem
      ? `Ditampilkan kategori dengan nilai ${format}: ${ekstrem.nama} (${angka(ekstrem.nilai)}).`
      : `Ditampilkan kategori dengan nilai ${format}; belum ada data.`;
  }
  if (!pembanding) return "Grafik pembanding belum dipilih, jadi angka belum bisa dihitung.";
  const p = pembanding.nilai === null ? "—" : angka(pembanding.nilai);
  const u = utama === null ? "—" : angka(utama);
  const bisa = utama !== null && pembanding.nilai !== null && utama !== 0 && pembanding.nilai !== 0;
  return format === "persen"
    ? `Angka grafik ini (${u}) dibagi "${pembanding.judul}" (${p}) lalu dikali 100${bisa ? ` = ${angka(Math.round((utama! / pembanding.nilai!) * 1000) / 10)}%` : ""}.`
    : `Rasio 1 : n, dengan n = "${pembanding.judul}" (${p}) ÷ angka grafik ini (${u})${bisa ? ` = 1 : ${angka(pembanding.nilai! / utama!)}` : ""}.`;
}
