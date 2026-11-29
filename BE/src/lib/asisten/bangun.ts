import { buildChartResult } from "@/lib/charts/aggregate";
import { slugify } from "@/lib/charts/dataset-key";
import { jelaskanGrafik } from "@/lib/charts/penjelasan";
import { normalizeTampilanGrafik } from "@/lib/charts/tampilan";
import {
  AGREGASI_LABEL,
  TEMPLATE_RULES,
  URUTAN_LABEL,
  validateChartConfig,
  type ChartConfig,
  type ChartTemplate,
  type DatasetColumn,
  type DatasetRowData,
  type Urutan,
} from "@/lib/charts/types";
import type { DatasetBaruDraf, DrafGrafik, HasilScreening, JawabanAsisten, PratinjauGrafik, SaranSql } from "@/shared/asisten";
import { labelKolom, type DatasetKatalog } from "./katalog";
import { cariKolomDimensi, dimensiOtomatis, type RencanaGrafik, type SeriRencana } from "./rencana";
import { periksaDataset, periksaGabungan } from "./screening";
import { saranSql } from "./sql";
import { hurufBesarAwal, kunciNilai, rapikanLabel } from "./teks";

const angka = (n: number) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n);
const MAKS_KATEGORI_GABUNGAN = 200;

export const CONTOH_PERTANYAAN = [
  "Buat grafik batang perbandingan jumlah mahasiswa dan dosen per fakultas",
  "Grafik garis publikasi dosen per tahun",
  "Donut mahasiswa per jenjang",
  "Berapa total dosen?",
  "Mahasiswa aktif per prodi, 5 terbanyak",
  "Cek kualitas data dosen",
];

type Jawaban = Omit<JawabanAsisten, "mesin" | "catatanMesin">;

function jawabanKosong(pesan: string, saran = CONTOH_PERTANYAAN.slice(0, 4)): Jawaban {
  return { pesan, langkah: [], draf: null, pratinjau: null, sql: [], screening: [], saran };
}

const pakaiWaktu = (key: string | null) => Boolean(key && /^(tahun|angkatan|periode|bulan)|_tahun$|^tahun_/.test(key));

/** Template akhir yang sesuai jumlah seri & kategori, beserta alasannya bila berbeda dari permintaan. */
function pilihTemplate(diminta: ChartTemplate | null, jumlahSeri: number, dimensi: string | null, catatan: string[]): ChartTemplate {
  if (!dimensi) {
    if (jumlahSeri === 1 && (!diminta || diminta === "KPI")) return "KPI";
    if (diminta && diminta !== "BAR") catatan.push(`Template ${TEMPLATE_RULES[diminta].label} butuh kolom kategori, jadi dipakai Batang.`);
    return "BAR";
  }
  const template = diminta ?? (pakaiWaktu(dimensi) ? "LINE" : "BAR");
  if (template === "KPI") {
    catatan.push("Kartu Angka hanya menampilkan satu angka; karena ada kategori, dipakai grafik Batang.");
    return "BAR";
  }
  if (template === "PETA" && !/provinsi|propinsi/.test(dimensi)) {
    catatan.push("Peta butuh kategori berisi nama provinsi; dipakai grafik Batang.");
    return "BAR";
  }
  const rule = TEMPLATE_RULES[template];
  if (jumlahSeri > rule.maxUkuran) {
    catatan.push(`Template ${rule.label} hanya bisa ${rule.maxUkuran} nilai, padahal ada ${jumlahSeri}; dipakai grafik Batang.`);
    return "BAR";
  }
  return template;
}

function judulOtomatis(seri: SeriRencana[], dimensiLabel: string | null, filter: { label: string; nilai: string } | null) {
  const awal = seri[0].agregasi === "AVG" ? "Rata-rata" : seri[0].agregasi === "UNIK" ? "Jumlah" : "Jumlah";
  const nama = [...new Set(seri.map((item) => item.label))];
  const daftar = nama.length > 1 ? `${nama.slice(0, -1).join(", ")} dan ${nama.at(-1)}` : nama[0];
  const judul = `${nama.length > 1 ? "Perbandingan " : `${awal} `}${daftar}${dimensiLabel ? ` per ${dimensiLabel}` : ""}${filter ? ` (${filter.label} ${filter.nilai})` : ""}`;
  return judul.slice(0, 120);
}

function configDasar(): Omit<ChartConfig, "judul" | "template" | "dimensi" | "ukuran" | "agregasi"> {
  return { deskripsi: "", urutan: "NONE", batas: null, filterKolom: null, filterNilai: null, rumus: "", tampilan: normalizeTampilanGrafik({}) };
}

function pratinjauDari(config: ChartConfig, kolom: DatasetColumn[], rows: DatasetRowData[], datasetNama: string): PratinjauGrafik {
  return {
    judul: config.judul,
    deskripsi: config.deskripsi,
    template: config.template,
    dimensiLabel: kolom.find((column) => column.key === config.dimensi)?.label ?? "Kategori",
    result: buildChartResult(rows, kolom, config),
    tampilan: config.tampilan,
    pembanding: null,
    penjelasan: jelaskanGrafik(config, kolom, datasetNama, rows),
    tabel: null,
  };
}

/** Langkah di Pembuat Grafik, memakai label tombol & isian yang sama dengan layar. */
function langkahPembuatGrafik(config: ChartConfig, datasetNama: string, kolom: DatasetColumn[]): string[] {
  const label = (key: string) => rapikanLabel(kolom.find((column) => column.key === key)?.label ?? key);
  const saring = [
    ...(config.filterKolom ? [`Filter kolom: ${label(config.filterKolom)}, Nilai filter: ${config.filterNilai}`] : []),
    ...(config.urutan !== "NONE" ? [`Urutan: ${URUTAN_LABEL[config.urutan]}`] : []),
    ...(config.batas ? [`Tampilkan maks.: ${config.batas}`] : []),
  ];
  return [
    "Buka menu Pembuat Grafik, lalu klik Buat Grafik Baru.",
    `Di bagian 1. Pilih Template, klik ${TEMPLATE_RULES[config.template].label}.`,
    `Di bagian 2. Pilih Data, pilih Dataset "${datasetNama}".`,
    ...(config.dimensi ? [`Kategori (sumbu X / irisan): pilih ${label(config.dimensi)}.`] : []),
    `Cara menghitung: pilih ${AGREGASI_LABEL[config.agregasi]}. Nilai: ${config.ukuran.length ? `centang ${config.ukuran.map(label).join(" dan ")}` : "pilih Semua baris"}.`,
    ...(saring.length ? [`Di bagian 3. Saring & Urutkan: ${saring.join("; ")}.`] : []),
    `Di bagian 4. Beri Judul, isi Judul grafik "${config.judul}".`,
    "Periksa Pratinjau di sebelah kanan (harus sama dengan gambaran di atas), lalu klik Simpan Grafik.",
    "Agar tampil di dashboard: buka menu Halaman & Menu, pilih halamannya, tambahkan blok Grafik, lalu pilih grafik ini.",
  ];
}

function caraHitung(item: SeriRencana) {
  if (!item.kolom) return "hitung banyak baris (Jumlah data)";
  return `${AGREGASI_LABEL[item.agregasi]} dari kolom "${labelKolom(item.dataset, item.kolom)}"`;
}

/** Kunci kolom unik untuk dataset gabungan. */
function kunciUnik(label: string, terpakai: Set<string>) {
  let base = slugify(label).replace(/-/g, "_").replace(/^[^a-z]+/, "").slice(0, 30) || "nilai";
  if (!/^[a-z]/.test(base)) base = `n_${base}`;
  let key = base;
  for (let i = 2; terpakai.has(key); i++) key = `${base}_${i}`;
  terpakai.add(key);
  return key;
}

export function bangunJawaban(rencana: RencanaGrafik): Jawaban {
  if (!rencana.seri.length) {
    const kata = rencana.tidakDikenal.length ? ` (kata yang tidak saya temukan: ${rencana.tidakDikenal.map((item) => `"${item}"`).join(", ")})` : "";
    return jawabanKosong(
      `Saya belum menemukan dataset yang cocok dengan pertanyaan itu${kata}. Sebutkan apa yang dihitung (mis. mahasiswa, dosen, publikasi) dan dikelompokkan per apa (mis. per fakultas, per tahun).`,
    );
  }

  const datasets = [...new Map(rencana.seri.map((item) => [item.dataset.id, item.dataset])).values()];
  const kolomDipakai = (dataset: DatasetKatalog) =>
    rencana.cekSaja
      ? undefined
      : rencana.seri
          .filter((item) => item.dataset.id === dataset.id)
          .flatMap((item) => [item.kolom, item.filter?.kolom, rencana.dimensiKata ? cariKolomDimensi(dataset, rencana.dimensiKata) : null])
          .filter((key): key is string => Boolean(key));
  const screening: HasilScreening[] = datasets.map((dataset) => periksaDataset(dataset, kolomDipakai(dataset)));
  const catatan = [...rencana.catatan];
  if (rencana.tidakDikenal.length) catatan.push(`Kata ${rencana.tidakDikenal.map((item) => `"${item}"`).join(", ")} tidak cocok dengan data mana pun, jadi diabaikan.`);
  const alternatif = rencana.alternatif.filter((item) => !datasets.some((dataset) => dataset.id === item.id));
  const namaAlternatif = alternatif.map((item) => (datasets.some((dataset) => dataset.nama === item.nama) || alternatif.filter((lain) => lain.nama === item.nama).length > 1 ? `"${item.nama}" (kode ${item.key})` : `"${item.nama}"`)).join(", ");

  if (rencana.cekSaja) {
    const jumlahMasalah = screening.flatMap((item) => item.temuan).filter((item) => item.tingkat === "masalah" || item.tingkat === "peringatan").length;
    return {
      pesan: `Saya memeriksa ${datasets.map((item) => `"${item.nama}"`).join(" dan ")}. ${jumlahMasalah ? `Ada ${jumlahMasalah} hal yang perlu dicek (lihat di bawah).` : "Tidak ada masalah yang ditemukan."}${alternatif.length ? ` Dataset lain yang mirip: ${namaAlternatif}.` : ""}`,
      langkah: [],
      draf: null,
      pratinjau: null,
      sql: [],
      screening,
      saran: datasets.slice(0, 2).map((item) => `Buat grafik ${item.nama.toLowerCase()} per ${dimensiOtomatis([item], false) ?? "kategori"}`),
    };
  }

  // ---- Kolom kategori untuk setiap dataset ----
  let dimensiKata = rencana.dimensiKata;
  // Tanpa "per ...": satu dataset dikelompokkan otomatis; beberapa dataset dibandingkan totalnya (mis. mahasiswa vs dosen).
  // Grafik garis selalu butuh sumbu (biasanya tahun).
  if (dimensiKata === null) dimensiKata = datasets.length > 1 && rencana.template !== "LINE" ? "" : dimensiOtomatis(datasets, rencana.template === "LINE");
  const dimensiPer = new Map<string, string | null>();
  for (const dataset of datasets) {
    const key = dimensiKata ? cariKolomDimensi(dataset, dimensiKata) : null;
    if (dimensiKata && !key) {
      return jawabanKosong(
        `Dataset "${dataset.nama}" tidak punya kolom ${dimensiKata}, jadi tidak bisa dikelompokkan per ${dimensiKata}. Kolom kategori yang ada: ${dataset.kolom
          .filter((column) => column.tipe === "dimensi" && column.key !== dataset.kolomIdentitas)
          .map((column) => column.label)
          .join(", ")}.`,
        [],
      );
    }
    dimensiPer.set(dataset.id, key);
  }

  const satuDataset =
    datasets.length === 1 &&
    new Set(rencana.seri.map((item) => `${item.agregasi}|${item.kolom === null}|${item.filter?.kolom}=${item.filter?.nilai}`)).size === 1;

  return satuDataset ? grafikSatuDataset(rencana, datasets[0], dimensiPer.get(datasets[0].id) ?? null, screening, catatan, namaAlternatif) : grafikGabungan(rencana, dimensiPer, screening, catatan);
}

function urutanAkhir(diminta: Urutan | null, template: ChartTemplate, dimensi: string | null): Urutan {
  if (diminta) return diminta;
  // Batang/Tabel/Progres per kategori (bukan waktu) lebih mudah dibaca dari yang terbesar.
  return dimensi && !pakaiWaktu(dimensi) && (template === "BAR" || template === "TABLE" || template === "PROGRES") ? "DESC" : "NONE";
}

function grafikSatuDataset(
  rencana: RencanaGrafik,
  dataset: DatasetKatalog,
  dimensi: string | null,
  screening: HasilScreening[],
  catatan: string[],
  namaAlternatif: string,
): Jawaban {
  const seri = rencana.seri;
  const pertama = seri[0];
  const ukuran = pertama.kolom === null ? [] : seri.map((item) => item.kolom!);
  const template = pilihTemplate(rencana.template, Math.max(ukuran.length, 1), dimensi, catatan);
  const filter = pertama.filter;
  const filterLabel = filter ? { label: rapikanLabel(labelKolom(dataset, filter.kolom)), nilai: filter.nilai } : null;
  const config: ChartConfig = {
    ...configDasar(),
    judul: rencana.judul?.trim().slice(0, 120) || judulOtomatis(seri, dimensi ? rapikanLabel(labelKolom(dataset, dimensi)) : null, filterLabel),
    deskripsi: `Sumber: ${dataset.nama}.`,
    template,
    dimensi,
    ukuran,
    agregasi: pertama.agregasi,
    urutan: urutanAkhir(rencana.urutan, template, dimensi),
    batas: dimensi ? rencana.batas : null,
    filterKolom: filter?.kolom ?? null,
    filterNilai: filter?.nilai ?? null,
  };
  const galat = validateChartConfig(config, dataset.kolom);
  if (galat) return jawabanKosong(`Grafik belum bisa dibuat: ${galat}`, []);

  const pratinjau = pratinjauDari(config, dataset.kolom, dataset.rows, dataset.nama);
  if (pakaiWaktu(dimensi) && config.urutan === "NONE") {
    const kategori = pratinjau.result.categories;
    const urut = [...kategori].sort((a, b) => a.localeCompare(b, "id", { numeric: true }));
    if (kategori.some((item, i) => item !== urut[i])) {
      catatan.push(
        `Urutan ${labelKolom(dataset, dimensi!).toLowerCase()} di grafik mengikuti urutan baris dataset (${kategori.slice(0, 4).join(", ")}, …). Agar berurutan, tambahkan ORDER BY ${dimensi} di query dataset ini (menu Sumber Data).`,
      );
    }
  }
  const sql: SaranSql[] = [
    saranSql(
      dataset,
      seri.map((item) => ({ kolom: item.kolom, agregasi: item.agregasi, alias: item.kolom ?? "jumlah" })),
      dimensi,
      filter,
      config.urutan,
    ),
  ];
  const draf: DrafGrafik = { config, datasetId: dataset.id, datasetBaru: null, datasetNama: dataset.nama };

  const langkah = langkahPembuatGrafik(config, dataset.nama, dataset.kolom);

  const total = pratinjau.result.series.map((item) => item.values.reduce((a, b) => a + b, 0));
  const ringkas = dimensi
    ? `${pratinjau.result.categories.length} kategori ${labelKolom(dataset, dimensi).toLowerCase()}`
    : `nilai ${angka(total[0] ?? 0)}`;
  return {
    pesan: `Saya menyiapkan grafik ${TEMPLATE_RULES[template].label} "${config.judul}" dari dataset "${dataset.nama}" (${ringkas}).${
      namaAlternatif ? ` Dataset lain yang juga cocok: ${namaAlternatif}; sebutkan namanya bila ingin memakai itu.` : ""
    }${catatan.length ? `\n\nCatatan: ${catatan.join(" ")}` : ""}`,
    langkah,
    draf,
    pratinjau,
    sql,
    screening,
    saran: [
      ...(template !== "LINE" && dataset.kolom.some((column) => /^(tahun|angkatan)/.test(column.key)) ? [`Grafik garis ${seri[0].label.toLowerCase()} per tahun`] : []),
      ...(template !== "DONUT" && dimensi && seri.length === 1 ? [`Donut ${seri[0].label.toLowerCase()} per ${labelKolom(dataset, dimensi).toLowerCase()}`] : []),
      `Cek kualitas data ${dataset.nama.toLowerCase()}`,
    ].slice(0, 3),
  };
}

/** Beberapa dataset (atau cara hitung berbeda) digabung per kategori menjadi satu dataset baru. */
function grafikGabungan(rencana: RencanaGrafik, dimensiPer: Map<string, string | null>, screening: HasilScreening[], catatan: string[]): Jawaban {
  const seri = rencana.seri;
  const adaDimensi = [...dimensiPer.values()].some(Boolean);
  const terpakai = new Set<string>();
  const sql: SaranSql[] = [];

  // Nilai tiap seri per kategori (kategori disamakan tanpa beda huruf besar/spasi/"Fakultas").
  const kategori = new Map<string, { label: string; nilai: number[]; ada: boolean[] }>();
  const labelSeri = seri.map((item, index) => {
    const ganda = seri.filter((lain) => lain.label === item.label).length > 1;
    return ganda ? `${item.label} (${item.dataset.nama})` : item.label;
  });

  seri.forEach((item, index) => {
    const dimensi = dimensiPer.get(item.dataset.id) ?? null;
    const config: ChartConfig = {
      ...configDasar(),
      judul: item.label,
      template: "BAR",
      dimensi,
      ukuran: item.kolom ? [item.kolom] : [],
      agregasi: item.agregasi,
      filterKolom: item.filter?.kolom ?? null,
      filterNilai: item.filter?.nilai ?? null,
    };
    const hasil = buildChartResult(item.dataset.rows, item.dataset.kolom, config);
    hasil.categories.forEach((nama, i) => {
      const kunci = adaDimensi ? kunciNilai(nama) || nama : "__total";
      const isi = kategori.get(kunci) ?? { label: nama, nilai: seri.map(() => 0), ada: seri.map(() => false) };
      isi.nilai[index] += hasil.series[0]?.values[i] ?? 0;
      isi.ada[index] = true;
      kategori.set(kunci, isi);
    });
    sql.push(saranSql(item.dataset, [{ kolom: item.kolom, agregasi: item.agregasi, alias: kunciUnik(item.label, new Set()) }], dimensi, item.filter, "NONE"));
  });
  if (kategori.size > MAKS_KATEGORI_GABUNGAN) return jawabanKosong(`Hasil gabungan punya ${kategori.size} kategori, terlalu banyak untuk satu grafik. Pilih kategori yang lebih umum (mis. per fakultas).`, []);

  const datasetPertama = seri[0].dataset;
  const dimensiPertama = dimensiPer.get(datasetPertama.id) ?? null;
  const dimensiLabel = dimensiPertama ? rapikanLabel(labelKolom(datasetPertama, dimensiPertama)) : null;

  let kolom: DatasetColumn[];
  let rows: Record<string, string>[];
  let dimensiKey: string;
  let ukuran: string[];
  if (adaDimensi) {
    dimensiKey = kunciUnik(dimensiLabel ?? "kategori", terpakai);
    ukuran = labelSeri.map((label) => kunciUnik(label, terpakai));
    kolom = [{ key: dimensiKey, label: dimensiLabel ?? "Kategori", tipe: "dimensi" }, ...ukuran.map((key, i) => ({ key, label: labelSeri[i], tipe: "ukuran" as const }))];
    // Kategori waktu (tahun/angkatan) diurutkan agar garis tidak melompat.
    const daftarKategori = [...kategori.values()];
    if (pakaiWaktu(dimensiPertama)) daftarKategori.sort((x, y) => x.label.localeCompare(y.label, "id", { numeric: true }));
    rows = daftarKategori.map((item) => ({ [dimensiKey]: item.label, ...Object.fromEntries(ukuran.map((key, i) => [key, String(item.nilai[i])])) }));
  } else {
    // Tanpa kategori: satu batang per seri (mis. total mahasiswa vs total dosen).
    dimensiKey = "kategori";
    ukuran = ["jumlah"];
    kolom = [
      { key: "kategori", label: "Kategori", tipe: "dimensi" },
      { key: "jumlah", label: "Jumlah", tipe: "ukuran" },
    ];
    const total = kategori.get("__total");
    rows = labelSeri.map((label, i) => ({ kategori: label, jumlah: String(total?.nilai[i] ?? 0) }));
  }

  const jumlahUkuran = adaDimensi ? ukuran.length : 1;
  const template = pilihTemplate(rencana.template, jumlahUkuran, dimensiKey, catatan);
  const namaDataset = `Gabungan: ${(rencana.judul ?? judulOtomatis(seri, dimensiLabel, null)).replace(/^Perbandingan /, "")}`.slice(0, 120);
  const tanggal = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date());
  const asal = [...new Set(seri.map((item) => item.dataset.nama))].join(", ");
  const datasetBaru: DatasetBaruDraf = {
    nama: namaDataset,
    deskripsi: `Dibuat Asisten Datains pada ${tanggal} dari: ${asal}. Isinya salinan; minta ulang ke Asisten untuk angka terbaru.`.slice(0, 300),
    kolom,
    rows,
  };
  const config: ChartConfig = {
    ...configDasar(),
    judul: rencana.judul?.trim().slice(0, 120) || judulOtomatis(seri, dimensiLabel, null),
    deskripsi: `Sumber: ${asal}.`,
    template,
    dimensi: dimensiKey,
    ukuran,
    agregasi: "SUM",
    urutan: urutanAkhir(rencana.urutan, template, adaDimensi ? dimensiPertama : null),
    batas: rencana.batas,
  };
  const rowsAngka: DatasetRowData[] = rows.map((row) => Object.fromEntries(kolom.map((column) => [column.key, column.tipe === "ukuran" ? Number(row[column.key]) : row[column.key]])));
  const galat = validateChartConfig(config, kolom);
  if (galat) return jawabanKosong(`Grafik belum bisa dibuat: ${galat}`, []);

  if (adaDimensi && seri.length > 1) {
    screening.push({
      datasetId: "",
      datasetNama: `Kecocokan kategori ${dimensiLabel ?? ""} antar dataset`.trim(),
      jumlahBaris: rows.length,
      jumlahKolom: kolom.length,
      temuan: periksaGabungan([...kategori.values()], labelSeri),
    });
  }

  const beda = new Set(seri.map((item) => item.dataset.sumber?.id ?? "datains")).size > 1;
  if (beda) {
    catatan.push(
      `Data berasal dari ${[...new Set(seri.map((item) => item.dataset.sumber?.nama ?? "Datains"))].join(" dan ")}, yang databasenya berbeda, jadi tidak bisa digabung dalam satu query; setiap query di bawah dijalankan di sistemnya masing-masing, lalu Datains menggabungkan hasilnya${adaDimensi ? ` per ${dimensiLabel?.toLowerCase()}` : ""}.`,
    );
  }

  const [kolomKategori, ...kolomAngka] = kolom;
  const langkah = [
    `Satu grafik hanya bisa membaca satu dataset, jadi buat dulu dataset gabungannya. Buka menu Data, klik Buat Dataset Baru, isi Nama dataset "${namaDataset}".`,
    `Di editor dataset, ganti nama kolom "Kategori" menjadi "${kolomKategori.label}" (tipe Teks / Kategori) dan kolom "Nilai" menjadi "${kolomAngka[0].label}" (tipe Angka).${
      kolomAngka.length > 1 ? ` Lalu klik Tambah kolom untuk ${kolomAngka.slice(1).map((column) => `"${column.label}"`).join(", ")} dengan tipe Angka.` : ""
    }`,
    "Klik Tempel dari Excel / Google Sheets, tempel tabel isi dataset (lihat angka di pratinjau), pilih ganti isi, lalu klik Simpan.",
    `Angka itu dihitung dari: ${seri.map((item, i) => `${labelSeri[i]} = ${caraHitung(item)} di dataset "${item.dataset.nama}"${item.filter ? ` (filter ${labelKolom(item.dataset, item.filter.kolom)} = "${item.filter.nilai}")` : ""}`).join("; ")}.`,
    ...langkahPembuatGrafik(config, namaDataset, kolom),
    "Dataset yang diisi manual tidak ikut sinkron. Bila data sumber berubah, tanyakan lagi ke Asisten untuk angka terbaru.",
  ];
  const pratinjau = pratinjauDari(config, kolom, rowsAngka, namaDataset);
  const draf: DrafGrafik = { config, datasetId: null, datasetBaru, datasetNama: namaDataset };
  const ringkas = adaDimensi
    ? `${rows.length} ${dimensiLabel?.toLowerCase()}`
    : rows.map((row) => `${row.kategori} ${angka(Number(row.jumlah))}`).join(", ");

  return {
    pesan: `Data ${labelSeri.join(" dan ")} ada di dataset yang berbeda, jadi saya menggabungkannya ${adaDimensi ? `per ${dimensiLabel?.toLowerCase()}` : "menjadi total"} (${ringkas}) lalu menyiapkan grafik ${TEMPLATE_RULES[template].label} "${config.judul}".${
      catatan.length ? `\n\nCatatan: ${catatan.join(" ")}` : ""
    }`,
    langkah,
    draf,
    pratinjau,
    sql,
    screening,
    saran: [
      ...(adaDimensi ? [] : [`${hurufBesarAwal(labelSeri.join(" dan ").toLowerCase())} per fakultas`]),
      ...seri.slice(0, 2).map((item) => `Cek kualitas data ${item.dataset.nama.toLowerCase()}`),
    ].slice(0, 3),
  };
}
