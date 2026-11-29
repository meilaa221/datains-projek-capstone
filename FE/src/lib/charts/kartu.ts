import { formatKategori, type TampilanGrafik } from "./tampilan";
import type { ChartConfig, ChartResult, DatasetRowData } from "./types";

/** Satu angka dari hasil grafik: nilai Kartu Angka, atau total seri pertama untuk grafik berkategori. */
export function angkaGrafik(result: ChartResult): number | null {
  const series = result.series[0];
  if (!series || series.values.length === 0) return null;
  return series.values.reduce((sum, value) => sum + value, 0);
}

/** Kategori dengan nilai tertinggi/terendah pada seri pertama, mis. jenjang dengan capaian terbaik. */
export function kategoriEkstrem(result: ChartResult, cari: "tertinggi" | "terendah"): { nama: string; nilai: number } | null {
  const values = result.series[0]?.values ?? [];
  if (!values.length) return null;
  let index = 0;
  values.forEach((value, i) => {
    if (cari === "tertinggi" ? value > values[index] : value < values[index]) index = i;
  });
  return { nama: result.categories[index], nilai: values[index] };
}

/**
 * Badge & keterangan kartu boleh berisi angka hitungan terhadap grafik pembanding:
 * {selisih} = grafik ini − pembanding (bertanda + / −, mis. naik dari tahun lalu),
 * {persen} = grafik ini ÷ pembanding × 100, {pembanding} = angka pembanding.
 */
export function isiTeksKartu(teks: string, result: ChartResult, tampilan: TampilanGrafik, pembanding: number | null): string {
  if (!teks.includes("{")) return teks;
  const utama = angkaGrafik(result);
  const format = (value: number, desimal: number) =>
    new Intl.NumberFormat("id-ID", { minimumFractionDigits: desimal, maximumFractionDigits: desimal }).format(value);
  const ada = utama !== null && pembanding !== null;
  return teks
    .replace(/\{selisih\}/g, () => {
      if (!ada) return "—";
      const selisih = utama! - pembanding!;
      return `${selisih > 0 ? "+" : selisih < 0 ? "−" : ""}${format(Math.abs(selisih), tampilan.desimal)}`;
    })
    .replace(/\{persen\}/g, () => (ada && pembanding !== 0 ? format((utama! / pembanding!) * 100, 2) : "—"))
    .replace(/\{pembanding\}/g, () =>
      pembanding === null ? "—" : new Intl.NumberFormat("id-ID", { maximumFractionDigits: tampilan.desimal }).format(pembanding),
    );
}

/**
 * {daftar:kolom} di badge/keterangan diganti daftar nilai berbeda kolom itu pada data kartu (setelah saring),
 * mis. "{daftar:jenjang}" → "D3 · S1 · S2". Dihitung saat render karena butuh baris data.
 */
export function isiDaftarKartu(tampilan: TampilanGrafik, rows: DatasetRowData[], config: Pick<ChartConfig, "filterKolom" | "filterNilai">): TampilanGrafik {
  const pola = /\{daftar:\s*([^}]+)\}/g;
  if (!`${tampilan.keterangan}${tampilan.badge}`.includes("{daftar:")) return tampilan;
  const baris = config.filterKolom && config.filterNilai ? rows.filter((row) => String(row[config.filterKolom!] ?? "").trim() === config.filterNilai!.trim()) : rows;
  const isi = (teks: string) =>
    teks.replace(pola, (_, key: string) =>
      [...new Set(baris.map((row) => String(row[key.trim()] ?? "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "id", { numeric: true })).join(" · "),
    );
  return { ...tampilan, keterangan: isi(tampilan.keterangan), badge: isi(tampilan.badge) };
}

/** Arah ikon tren: pilihan admin, atau (otomatis) mengikuti selisih dengan grafik pembanding. */
export function arahTren(result: ChartResult, tampilan: TampilanGrafik, pembanding: number | null): "naik" | "turun" | null {
  if (tampilan.tren !== "otomatis") return tampilan.tren || null;
  const utama = angkaGrafik(result);
  if (utama === null || pembanding === null || utama === pembanding) return null;
  return utama > pembanding ? "naik" : "turun";
}

/**
 * Isi kartu: teks besar, persen untuk bar progres, dan (format kategori) nilai kategori untuk baris keterangan.
 * - angka: angka apa adanya; bar progres memperlakukannya sebagai persen 0-100.
 * - persen/rasio: dibanding grafik pembanding; "—" bila pembanding belum dipilih atau nol.
 *   Rasio "1:n" = pembanding ÷ grafik ini, mis. dosen (grafik ini) terhadap mahasiswa (pembanding) = 1:14.
 * - rata-rata: rata-rata nilai semua kategori, mis. rata-rata tingkat pencapaian D3, S1, S2.
 * - tertinggi/terendah: nama kategori, mis. "D3", dengan nilainya di `nilaiKategori`.
 */
export function hitungKartu(
  result: ChartResult,
  tampilan: TampilanGrafik,
  pembanding: number | null,
): { teks: string; persen: number | null; nilaiKategori: string | null } {
  const format = new Intl.NumberFormat("id-ID", { minimumFractionDigits: tampilan.desimal, maximumFractionDigits: tampilan.desimal });
  const kosong = { teks: "—", persen: null, nilaiKategori: null };
  if (formatKategori(tampilan.format)) {
    const ekstrem = kategoriEkstrem(result, tampilan.format as "tertinggi" | "terendah");
    return ekstrem ? { teks: ekstrem.nama, persen: ekstrem.nilai, nilaiKategori: tampilan.nilaiKategori ? `${format.format(ekstrem.nilai)}${/^[A-Za-z]/.test(tampilan.satuan) ? " " : ""}${tampilan.satuan}` : null } : kosong;
  }
  if (tampilan.format === "rata-rata") {
    const values = result.series[0]?.values ?? [];
    if (!values.length) return kosong;
    const rata = values.reduce((sum, value) => sum + value, 0) / values.length;
    return { teks: format.format(rata), persen: rata, nilaiKategori: null };
  }
  const utama = angkaGrafik(result);
  if (utama === null) return kosong;
  if (tampilan.format === "angka") return { teks: format.format(utama), persen: utama, nilaiKategori: null };
  if (!pembanding) return kosong;
  if (tampilan.format === "persen") {
    const persen = (utama / pembanding) * 100;
    return { teks: `${format.format(persen)}%`, persen, nilaiKategori: null };
  }
  return utama === 0 ? kosong : { teks: `1:${format.format(pembanding / utama)}`, persen: null, nilaiKategori: null };
}
