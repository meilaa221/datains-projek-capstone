import { TEMPLATE_PATH } from "@/shared/sumber-data";
import type { ChartTemplate, Prisma } from "@/generated/prisma/client";
import { uniqueDatasetKey } from "@/lib/charts/dataset-key";
import type { DatasetColumn, DatasetRowData } from "@/lib/charts/types";
import { BLOCK_DEFAULTS, TAMPILAN_AWAL, kolomKosong, type BlockPropsMap, type BlockTipe, type LebarBlok } from "@/lib/blocks/types";
import { prisma } from "@/lib/prisma";
import { feederKonektor } from "./konektor/feeder";
import { pesanGalat } from "./konektor";
import { konfigurasi, sinkronSatuQuery } from "./sinkron";

/**
 * Template "Statistik PDDikti": dari satu sumber Neo Feeder, buat dataset, grafik, dan satu halaman
 * dashboard yang langsung terisi. Nama kolom Feeder bisa berbeda antar versi, jadi kolom dideteksi
 * dari data asli dengan mencoba beberapa nama yang umum dipakai.
 */

type Peran = "prodi" | "status" | "jenisKeluar" | "statusDosen";

const KANDIDAT: Record<Peran, string[]> = {
  prodi: ["nama_program_studi", "nama_prodi", "nm_prodi", "program_studi"],
  status: ["nama_status_mahasiswa", "status_mahasiswa", "nm_stat_mhs", "nama_status"],
  jenisKeluar: ["nama_jenis_keluar", "jenis_keluar", "nm_jns_keluar", "keterangan_keluar"],
  statusDosen: ["nama_status_aktif", "status_aktif", "nm_stat_aktif", "nama_status_pegawai", "jenis_kelamin"],
};

interface SpesifikasiDataset {
  id: "mahasiswa" | "lulusan" | "dosen";
  act: string;
  nama: string;
  /** Peran kolom pengelompokan; peran pertama wajib ada, sisanya dipakai bila ditemukan. */
  peran: Peran[];
}

const DATASET: SpesifikasiDataset[] = [
  { id: "mahasiswa", act: "GetListMahasiswa", nama: "PDDikti - Mahasiswa per Prodi & Status", peran: ["prodi", "status"] },
  { id: "lulusan", act: "GetListMahasiswaLulusDO", nama: "PDDikti - Lulusan & Keluar per Prodi", peran: ["prodi", "jenisKeluar"] },
  { id: "dosen", act: "GetListDosen", nama: "PDDikti - Dosen per Status", peran: ["statusDosen"] },
];

interface DatasetTerpasang {
  id: string;
  /** Kunci kolom dataset per peran yang ditemukan. */
  kolom: Partial<Record<Peran, string>>;
  rows: DatasetRowData[];
}

function cariNilai(rows: DatasetRowData[], key: string | undefined, pola: RegExp) {
  if (!key) return null;
  return [...new Set(rows.map((row) => String(row[key] ?? "")))].find((value) => pola.test(value)) ?? null;
}

function blok<T extends BlockTipe>(tipe: T, lebar: LebarBlok, patch: Partial<BlockPropsMap[T]>) {
  return { tipe, lebar, props: { ...BLOCK_DEFAULTS[tipe](), ...patch, tampilan: { ...TAMPILAN_AWAL } } as unknown as Prisma.InputJsonObject };
}

export interface HasilTemplate {
  path: string;
  dibuat: string[];
  dilewati: string[];
}

export async function pasangTemplatePddikti(sumberId: string): Promise<{ error: string } | HasilTemplate> {
  const sumber = await prisma.sumberData.findUnique({ where: { id: sumberId } });
  if (!sumber) return { error: "Sumber data tidak ditemukan." };
  if (sumber.tipe !== "FEEDER") return { error: "Template ini hanya untuk sumber Neo Feeder PDDikti." };
  if (await prisma.page.findUnique({ where: { path: TEMPLATE_PATH } })) {
    return { error: `Halaman ${TEMPLATE_PATH} sudah ada. Hapus atau ganti alamat halaman tersebut dulu di menu Halaman & Menu.` };
  }

  let config;
  try {
    config = konfigurasi(sumber);
    await feederKonektor.uji(config);
  } catch (error) {
    return { error: pesanGalat(error) };
  }

  const dibuat: string[] = [];
  const dilewati: string[] = [];
  const terpasang: Partial<Record<SpesifikasiDataset["id"], DatasetTerpasang>> = {};

  for (const spek of DATASET) {
    try {
      // Ambil beberapa baris mentah untuk melihat nama kolom yang dipakai Feeder kampus ini.
      const contoh = await feederKonektor.jalankan(config, JSON.stringify({ act: spek.act, filter: "", kelompok: [] }), 5);
      const ditemukan: Partial<Record<Peran, string>> = {};
      for (const peran of spek.peran) {
        const nama = KANDIDAT[peran].find((kandidat) => contoh.kolom.includes(kandidat));
        if (nama) ditemukan[peran] = nama;
      }
      if (!ditemukan[spek.peran[0]]) {
        dilewati.push(`${spek.nama}: kolom ${KANDIDAT[spek.peran[0]][0]} tidak ditemukan di data ${spek.act}.`);
        continue;
      }
      const kelompok = spek.peran.flatMap((peran) => (ditemukan[peran] ? [ditemukan[peran]!] : []));
      const valid = feederKonektor.validasi(JSON.stringify({ act: spek.act, filter: "", kelompok }));
      if ("error" in valid) throw new Error(valid.error);

      const dataset = await prisma.dataset.create({
        data: {
          key: await uniqueDatasetKey(spek.nama),
          nama: spek.nama,
          deskripsi: `Disinkronkan dari ${sumber.nama} (Neo Feeder, ${spek.act}).`,
          kolom: [],
          sumberQuery: { create: { sumberId, query: valid.query } },
        },
        include: { sumberQuery: true },
      });
      const galat = await sinkronSatuQuery(dataset.sumberQuery!.id);
      if (galat) {
        await prisma.dataset.delete({ where: { id: dataset.id } });
        dilewati.push(`${spek.nama}: ${galat}`);
        continue;
      }
      const isi = await prisma.dataset.findUniqueOrThrow({ where: { id: dataset.id }, include: { rows: { select: { data: true } } } });
      const kolomDataset = isi.kolom as unknown as DatasetColumn[];
      // Urutan kolom dataset = urutan kelompok, lalu "jumlah".
      const kolom: Partial<Record<Peran, string>> = {};
      for (const peran of spek.peran) {
        const index = kelompok.indexOf(ditemukan[peran] ?? "");
        if (index >= 0) kolom[peran] = kolomDataset[index]?.key;
      }
      terpasang[spek.id] = { id: dataset.id, kolom, rows: isi.rows.map((row) => row.data as DatasetRowData) };
      dibuat.push(`Dataset "${spek.nama}" (${isi.rows.length} baris)`);
    } catch (error) {
      dilewati.push(`${spek.nama}: ${pesanGalat(error)}`);
    }
  }

  if (!terpasang.mahasiswa && !terpasang.lulusan && !terpasang.dosen) {
    return { error: `Tidak ada data Feeder yang bisa diambil. ${dilewati.join(" ")}` };
  }

  async function grafik(
    datasetId: string,
    template: ChartTemplate,
    judul: string,
    opsi: { dimensi?: string; filterKolom?: string; filterNilai?: string | null; batas?: number; deskripsi?: string } = {},
  ) {
    const chart = await prisma.chart.create({
      data: {
        judul,
        deskripsi: opsi.deskripsi ?? "",
        template,
        datasetId,
        dimensi: opsi.dimensi ?? null,
        ukuran: ["jumlah"],
        agregasi: "SUM",
        urutan: template === "KPI" ? "NONE" : "DESC",
        batas: opsi.batas ?? null,
        filterKolom: opsi.filterNilai ? opsi.filterKolom ?? null : null,
        filterNilai: opsi.filterNilai ?? null,
      },
    });
    dibuat.push(`Grafik "${judul}"`);
    return chart.id;
  }

  const blocks: ReturnType<typeof blok>[] = [
    blok("hero", "penuh", {
      eyebrow: "Sumber: Neo Feeder PDDikti",
      judul: "Statistik PDDikti",
      deskripsi: "Ringkasan mahasiswa, lulusan, dan dosen yang disinkronkan otomatis dari Neo Feeder PDDikti kampus.",
    }),
  ];

  const { mahasiswa: mhs, lulusan, dosen } = terpasang;
  const nilaiAktif = mhs ? cariNilai(mhs.rows, mhs.kolom.status, /^aktif$/i) : null;
  const nilaiLulus = lulusan ? cariNilai(lulusan.rows, lulusan.kolom.jenisKeluar, /^lulus$/i) : null;

  // Baris KPI: lebarnya dibagi rata sesuai jumlah KPI yang tersedia.
  const kpi: { datasetId: string; judul: string; filterKolom?: string; filterNilai?: string | null }[] = [];
  if (mhs) kpi.push({ datasetId: mhs.id, judul: "Total Mahasiswa" });
  if (mhs && nilaiAktif) kpi.push({ datasetId: mhs.id, judul: "Mahasiswa Aktif", filterKolom: mhs.kolom.status, filterNilai: nilaiAktif });
  if (dosen) kpi.push({ datasetId: dosen.id, judul: "Total Dosen" });
  if (lulusan && nilaiLulus) kpi.push({ datasetId: lulusan.id, judul: "Total Lulusan", filterKolom: lulusan.kolom.jenisKeluar, filterNilai: nilaiLulus });
  const lebarKpi: LebarBlok = kpi.length >= 3 ? "sepertiga" : kpi.length === 2 ? "setengah" : "penuh";
  for (const item of kpi.slice(0, 3)) {
    blocks.push(blok("grafik", lebarKpi, { chartId: await grafik(item.datasetId, "KPI", item.judul, item) }));
  }

  if (mhs) {
    blocks.push(blok("judul-bagian", "penuh", { judul: "Mahasiswa", deskripsi: "Jumlah mahasiswa per program studi dan status." }));
    blocks.push(
      blok("grafik", mhs.kolom.status ? "duapertiga" : "penuh", {
        chartId: await grafik(mhs.id, "BAR", "Mahasiswa per Program Studi", { dimensi: mhs.kolom.prodi, batas: 15 }),
      }),
    );
    if (mhs.kolom.status) {
      blocks.push(blok("grafik", "sepertiga", { chartId: await grafik(mhs.id, "DONUT", "Komposisi Status Mahasiswa", { dimensi: mhs.kolom.status }) }));
    }
  }

  if (lulusan || dosen) blocks.push(blok("judul-bagian", "penuh", { judul: "Lulusan & Dosen", deskripsi: "" }));
  if (lulusan) {
    const judul = nilaiLulus ? "Lulusan per Program Studi" : "Mahasiswa Keluar per Program Studi";
    blocks.push(
      blok("grafik", dosen ? "setengah" : "penuh", {
        chartId: await grafik(lulusan.id, "BAR", judul, { dimensi: lulusan.kolom.prodi, filterKolom: lulusan.kolom.jenisKeluar, filterNilai: nilaiLulus, batas: 15 }),
      }),
    );
  }
  if (dosen) {
    blocks.push(
      blok("grafik", lulusan ? "setengah" : "penuh", {
        chartId: await grafik(dosen.id, "DONUT", "Dosen per Status", { dimensi: dosen.kolom.statusDosen }),
      }),
    );
  }

  if (mhs) {
    blocks.push(
      blok("tabel", "penuh", {
        judul: "Rincian Mahasiswa per Program Studi",
        sumber: "dataset",
        datasetId: mhs.id,
        kolom: [
          kolomKosong({ label: "Program Studi", key: mhs.kolom.prodi, format: "tebal" }),
          ...(mhs.kolom.status ? [kolomKosong({ label: "Status", key: mhs.kolom.status })] : []),
          kolomKosong({ label: "Jumlah", key: "jumlah", format: "angka", rata: "kanan" }),
        ],
        baris: [],
        total: "otomatis",
        cari: true,
      }),
    );
  }

  blocks.push(
    blok("catatan", "penuh", {
      judul: "Tentang data ini",
      teks: `Data disinkronkan otomatis dari Neo Feeder (${sumber.nama}). Jadwal sinkronisasi bisa diubah di menu Sumber Data, dan tampilan halaman ini bisa disunting di menu Halaman & Menu.`,
      nada: "info",
    }),
  );

  await prisma.page.create({
    data: {
      path: TEMPLATE_PATH,
      judul: "Statistik PDDikti",
      blocks: { create: blocks.map((item, urutan) => ({ ...item, urutan })) },
    },
  });
  dibuat.push(`Halaman ${TEMPLATE_PATH}`);
  return { path: TEMPLATE_PATH, dibuat, dilewati };
}
