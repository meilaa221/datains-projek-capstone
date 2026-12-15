// Membangkitkan skrip init database lab uji dari uji/data/kampus.mjs.
// Pemakaian: node uji/generate.mjs   (hasilnya sudah ikut disimpan di repo, jadi tidak wajib dijalankan)
import { mkdirSync, writeFileSync } from "node:fs";
import writeXlsxFile from "write-excel-file/node";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  AKTIVITAS_MBKM,
  ANGGARAN,
  AUDIT,
  BEASISWA,
  DOKUMEN_KERJA_SAMA,
  DOSEN,
  FAKULTAS,
  KEBIJAKAN,
  KEGIATAN_SDGS,
  KUOTA_HIBAH,
  LAPORAN_ANJANI,
  LULUSAN,
  LUARAN_KERJA_SAMA,
  MAHASISWA,
  PELANGGARAN,
  PENDAFTAR,
  PENDAPATAN,
  PENDAPATAN_RINCI,
  PENELITIAN,
  PRESTASI,
  PRODI,
  PROPOSAL,
  PUBLIKASI,
  REKOGNISI,
  SAKIP,
  TARGET_PENDAPATAN,
  TENDIK,
  TRACER,
  USULAN_ZI,
  ZONA_INTEGRITAS,
} from "./data/kampus.mjs";

const dir = dirname(fileURLToPath(import.meta.url));
export const PASSWORD_RO = "BacaSaja#2026";

function sqlNilai(value, dialek) {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "boolean") return dialek === "postgres" ? String(value) : value ? "1" : "0";
  if (typeof value === "number") return String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return dialek === "oracle" ? `DATE '${value}'` : `'${value}'`;
  return (dialek === "mssql" ? "N" : "") + `'${String(value).replace(/'/g, "''")}'`;
}

function insert(tabel, kolom, rows, dialek, ukuranBatch = 500) {
  if (dialek === "oracle") {
    return rows.map((row) => `INSERT INTO ${tabel} (${kolom.join(", ")}) VALUES (${kolom.map((k) => sqlNilai(row[k], dialek)).join(", ")});`).join("\n");
  }
  const potongan = [];
  for (let i = 0; i < rows.length; i += ukuranBatch) {
    const isi = rows.slice(i, i + ukuranBatch).map((row) => `(${kolom.map((k) => sqlNilai(row[k], dialek)).join(", ")})`);
    potongan.push(`INSERT INTO ${tabel} (${kolom.join(", ")}) VALUES\n${isi.join(",\n")};`);
  }
  return potongan.join("\n");
}

function tulis(path, isi) {
  const lengkap = join(dir, path);
  mkdirSync(dirname(lengkap), { recursive: true });
  writeFileSync(lengkap, isi);
  console.log(`  ${path} (${(isi.length / 1024).toFixed(0)} KB)`);
}

const jenjangByProdi = Object.fromEntries(PRODI.map((p) => [p.kode, p.jenjang]));
const prodiRows = PRODI.map((p) => ({ kode: p.kode, nama: p.nama, jenjang: p.jenjang, fakultas_kode: p.fakultas, akreditasi: p.akreditasi, kuota: p.kuota }));
const kolomProdi = ["kode", "nama", "jenjang", "fakultas_kode", "akreditasi", "kuota"];
const kolomMhs = ["nim", "nama", "jenis_kelamin", "prodi_kode", "angkatan", "status", "ipk", "sks_lulus", "provinsi_asal", "jalur_masuk"];
const mahasiswaRows = MAHASISWA.map((mhs) => {
  if (mhs.status === "LULUS") return mhs;
  const jenjang = jenjangByProdi[mhs.prodi_kode] ?? "S1";
  const keluar = mhs.status === "DO" || mhs.status === "MENGUNDURKAN DIRI";
  const maksSks = jenjang === "S2" ? (keluar ? 24 : 38) : jenjang === "D3" ? (keluar ? 84 : 108) : keluar ? 110 : 142;
  return { ...mhs, sks_lulus: Math.max(0, Math.min(maksSks, mhs.sks_lulus)) };
});
// Status kerja/waktu tunggu lulusan adalah data tracer study (CDC), jadi ada di file tracer, bukan di SIAKAD.
const kolomLulusan = ["nim", "prodi_kode", "jenis_keluar", "tanggal_keluar", "tahun_keluar", "ipk", "masa_studi_bulan"];
const kolomMbkm = ["id", "nim", "tahun", "kategori", "mitra", "sks_diakui"];
// SIMPEG mencatat fakultas homebase dosen (unit kerja) selain prodinya.
const dosenSimpeg = DOSEN.map((dosen) => ({ ...dosen, fakultas_kode: PRODI.find((prodi) => prodi.kode === dosen.prodi_kode)?.fakultas }));
const kolomDosenSimpeg = ["nidn", "nama", "jenis_kelamin", "prodi_kode", "fakultas_kode", "pendidikan", "jabatan_fungsional", "sertifikasi_dosen", "status_aktif", "tahun_masuk", "praktisi"];
const kolomDosen = ["nidn", "nama", "jenis_kelamin", "prodi_kode", "pendidikan", "jabatan_fungsional", "sertifikasi_dosen", "status_aktif", "tahun_masuk", "praktisi"];
const kolomTendik = ["nip", "nama", "jenis_kelamin", "unit", "pendidikan", "golongan", "status"];
// Publikasi dosen yang sudah divalidasi kampus (BKD/LPPM), termasuk penanda kolaborasi internasional untuk IKU 6.
const kolomPublikasi = ["id", "nidn", "judul", "tahun", "jenis", "peringkat_sinta", "kuartil_scopus", "sitasi", "kolaborasi_internasional"];
const kolomPenelitian = ["id", "nidn", "judul", "tahun", "skema", "sumber_dana", "dana"];
// Proposal hibah LPPM: yang "Didanai" tertaut ke tabel penelitian (penelitian_id).
const kolomProposal = ["id", "nidn", "judul", "tahun", "skema", "sumber_dana", "dana_diusulkan", "status", "penelitian_id"];
const kolomDokumen = ["nomor_dokumen", "jenis_dokumen", "mitra", "kategori_mitra", "lingkup", "negara", "unit", "bidang", "tanggal_mulai", "tanggal_berakhir", "tahun", "status"];
const kolomPendaftar = ["tahun", "prodi_kode", "jalur", "pendaftar", "diterima", "daftar_ulang"];

console.log("Membangkitkan skrip init lab uji:");

// ---------------- MariaDB: SIAKAD ----------------
tulis(
  "db/mariadb/01-siakad.sql",
  `-- SIAKAD tiruan (MariaDB). Dibangkitkan oleh uji/generate.mjs — jangan diedit manual.
CREATE DATABASE IF NOT EXISTS siakad CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE siakad;

CREATE TABLE fakultas (kode VARCHAR(10) PRIMARY KEY, nama VARCHAR(100) NOT NULL);
CREATE TABLE prodi (kode VARCHAR(10) PRIMARY KEY, nama VARCHAR(100) NOT NULL, jenjang VARCHAR(5) NOT NULL, fakultas_kode VARCHAR(10) NOT NULL, akreditasi VARCHAR(20), kuota INT);
CREATE TABLE mahasiswa (
  nim VARCHAR(15) PRIMARY KEY, nama VARCHAR(100) NOT NULL, jenis_kelamin CHAR(1), prodi_kode VARCHAR(10) NOT NULL,
  angkatan INT NOT NULL, status VARCHAR(20) NOT NULL, ipk DECIMAL(3,2), sks_lulus INT, provinsi_asal VARCHAR(50), jalur_masuk VARCHAR(20),
  INDEX (prodi_kode), INDEX (status)
);
CREATE TABLE lulusan (
  nim VARCHAR(15) PRIMARY KEY, prodi_kode VARCHAR(10) NOT NULL, jenis_keluar VARCHAR(30) NOT NULL, tanggal_keluar DATE, tahun_keluar INT,
  ipk DECIMAL(3,2), masa_studi_bulan INT
);
-- Kegiatan MBKM yang diakui SKS-nya (IKU 3): magang, proyek berdampak, pertukaran pelajar, penelitian.
CREATE TABLE aktivitas_mbkm (
  id INT PRIMARY KEY, nim VARCHAR(15) NOT NULL, tahun INT NOT NULL, kategori VARCHAR(40) NOT NULL, mitra VARCHAR(80), sks_diakui INT,
  INDEX (nim)
);

${insert("fakultas", ["kode", "nama"], FAKULTAS, "mariadb")}
${insert("prodi", kolomProdi, prodiRows, "mariadb")}
${insert("mahasiswa", kolomMhs, mahasiswaRows, "mariadb")}
${insert("lulusan", kolomLulusan, LULUSAN, "mariadb")}
${insert("aktivitas_mbkm", kolomMbkm, AKTIVITAS_MBKM, "mariadb")}

-- View siap pakai untuk menguji query ke view.
CREATE VIEW v_mahasiswa_aktif_per_prodi AS
  SELECT f.nama AS fakultas, p.nama AS prodi, m.angkatan, COUNT(*) AS jumlah
  FROM mahasiswa m JOIN prodi p ON p.kode = m.prodi_kode JOIN fakultas f ON f.kode = p.fakultas_kode
  WHERE m.status = 'AKTIF' GROUP BY f.nama, p.nama, m.angkatan;

-- Akun khusus Datains: hanya boleh membaca.
CREATE USER IF NOT EXISTS 'datains_ro'@'%' IDENTIFIED BY '${PASSWORD_RO}';
GRANT SELECT ON siakad.* TO 'datains_ro'@'%';
FLUSH PRIVILEGES;
`,
);

// ---------------- PostgreSQL: SIMPEG (skema "sdm") ----------------
tulis(
  "db/postgres/01-simpeg.sql",
  `-- SIMPEG tiruan (PostgreSQL), tabel di skema "sdm". Dibangkitkan oleh uji/generate.mjs — jangan diedit manual.
CREATE SCHEMA sdm;
SET search_path TO sdm;

CREATE TABLE fakultas (kode VARCHAR(10) PRIMARY KEY, nama VARCHAR(100) NOT NULL);
CREATE TABLE prodi (kode VARCHAR(10) PRIMARY KEY, nama VARCHAR(100) NOT NULL, jenjang VARCHAR(5) NOT NULL, fakultas_kode VARCHAR(10) NOT NULL, akreditasi VARCHAR(20), kuota INT);
CREATE TABLE dosen (
  nidn VARCHAR(12) PRIMARY KEY, nama VARCHAR(120) NOT NULL, jenis_kelamin CHAR(1), prodi_kode VARCHAR(10) NOT NULL, fakultas_kode VARCHAR(10) NOT NULL,
  pendidikan VARCHAR(5), jabatan_fungsional VARCHAR(30), sertifikasi_dosen BOOLEAN, status_aktif VARCHAR(20), tahun_masuk INT, praktisi BOOLEAN
);
CREATE TABLE tendik (nip VARCHAR(20) PRIMARY KEY, nama VARCHAR(100) NOT NULL, jenis_kelamin CHAR(1), unit VARCHAR(60), pendidikan VARCHAR(5), golongan VARCHAR(6), status VARCHAR(10));
CREATE TABLE publikasi (id INT PRIMARY KEY, nidn VARCHAR(12) NOT NULL, judul TEXT NOT NULL, tahun INT, jenis VARCHAR(40), peringkat_sinta VARCHAR(3), kuartil_scopus VARCHAR(3), sitasi INT, kolaborasi_internasional VARCHAR(5));
CREATE TABLE penelitian (id INT PRIMARY KEY, nidn VARCHAR(12) NOT NULL, judul TEXT NOT NULL, tahun INT, skema VARCHAR(40), sumber_dana VARCHAR(40), dana BIGINT);
-- Usulan hibah penelitian & pengabdian (SIM LPPM) dan kuota pendanaan per tahun & skema.
CREATE TABLE proposal (id INT PRIMARY KEY, nidn VARCHAR(12) NOT NULL, judul TEXT NOT NULL, tahun INT, skema VARCHAR(40), sumber_dana VARCHAR(40), dana_diusulkan BIGINT, status VARCHAR(20), penelitian_id INT);
CREATE TABLE kuota_hibah (tahun INT NOT NULL, skema VARCHAR(40) NOT NULL, kuota INT NOT NULL, PRIMARY KEY (tahun, skema));

${insert("fakultas", ["kode", "nama"], FAKULTAS, "postgres")}
${insert("prodi", kolomProdi, prodiRows, "postgres")}
${insert("dosen", kolomDosenSimpeg, dosenSimpeg, "postgres")}
${insert("tendik", kolomTendik, TENDIK, "postgres")}
${insert("publikasi", kolomPublikasi, PUBLIKASI, "postgres")}
${insert("penelitian", kolomPenelitian, PENELITIAN, "postgres")}
${insert("proposal", kolomProposal, PROPOSAL, "postgres")}
${insert("kuota_hibah", ["tahun", "skema", "kuota"], KUOTA_HIBAH, "postgres")}

-- SIKERMA (sistem informasi kerja sama) menumpang di server PostgreSQL yang sama, skema "sikerma".
-- 1 baris = 1 dokumen MoU / MoA / IA; status dicatat Kantor Kerja Sama per 1 Januari 2026.
CREATE SCHEMA sikerma;
CREATE TABLE sikerma.dokumen (
  nomor_dokumen VARCHAR(30) PRIMARY KEY, jenis_dokumen VARCHAR(5) NOT NULL, mitra VARCHAR(100) NOT NULL, kategori_mitra VARCHAR(40), lingkup VARCHAR(15),
  negara VARCHAR(40), unit VARCHAR(100), bidang VARCHAR(60), tanggal_mulai DATE, tanggal_berakhir DATE, tahun INT, status VARCHAR(25)
);
${insert("sikerma.dokumen", kolomDokumen, DOKUMEN_KERJA_SAMA, "postgres")}

-- Aplikasi SPI (Satuan Pengawas Internal), skema "spi": usulan Zona Integritas per periode dan
-- laporan Sistem Anjani (pengaduan integritas akademik), status per 31 Desember 2025.
CREATE SCHEMA spi;
CREATE TABLE spi.usulan_zi (
  id INT PRIMARY KEY, periode INT NOT NULL, unit VARCHAR(100) NOT NULL, lokasi VARCHAR(60), kategori VARCHAR(5) NOT NULL,
  status VARCHAR(40) NOT NULL, lolos_tpi BOOLEAN NOT NULL, tanggal_update DATE
);
CREATE TABLE spi.laporan_anjani (
  kode VARCHAR(20) PRIMARY KEY, tanggal_masuk DATE NOT NULL, jenis_laporan VARCHAR(40) NOT NULL, fakultas VARCHAR(100),
  status VARCHAR(20) NOT NULL, tanggal_selesai DATE, lama_penanganan_hari INT
);
${insert("spi.usulan_zi", ["id", "periode", "unit", "lokasi", "kategori", "status", "lolos_tpi", "tanggal_update"], USULAN_ZI, "postgres")}
${insert("spi.laporan_anjani", ["kode", "tanggal_masuk", "jenis_laporan", "fakultas", "status", "tanggal_selesai", "lama_penanganan_hari"], LAPORAN_ANJANI, "postgres")}

-- Akun khusus Datains: hanya boleh membaca skema sdm, sikerma, dan spi.
CREATE ROLE datains_ro LOGIN PASSWORD '${PASSWORD_RO}';
GRANT USAGE ON SCHEMA sdm, sikerma, spi TO datains_ro;
GRANT SELECT ON ALL TABLES IN SCHEMA sdm TO datains_ro;
GRANT SELECT ON ALL TABLES IN SCHEMA sikerma TO datains_ro;
GRANT SELECT ON ALL TABLES IN SCHEMA spi TO datains_ro;
`,
);

// ---------------- SQL Server: Keuangan ----------------
tulis(
  "db/mssql/01-keuangan.sql",
  `-- Sistem keuangan tiruan (SQL Server). Dibangkitkan oleh uji/generate.mjs — jangan diedit manual.
-- Dijalankan setiap kali layanan mssql-init menyala; bila database sudah ada, sisa skrip dilewati.
IF DB_ID('keuangan') IS NOT NULL BEGIN PRINT 'Database keuangan sudah ada, init dilewati.'; SET NOEXEC ON; END
GO
CREATE DATABASE keuangan;
GO
USE keuangan;
GO
CREATE TABLE pendapatan (tahun INT NOT NULL, sumber NVARCHAR(60) NOT NULL, jumlah BIGINT NOT NULL);
-- Rincian penerimaan per sumber & triwulan (IKU 9: pendapatan non-UKT).
CREATE TABLE pendapatan_rinci (id INT PRIMARY KEY, tahun INT NOT NULL, triwulan INT NOT NULL, sumber NVARCHAR(80) NOT NULL, kategori NVARCHAR(40) NOT NULL, mitra NVARCHAR(80), jumlah BIGINT NOT NULL);
CREATE TABLE beasiswa (tahun INT NOT NULL, jenis NVARCHAR(60) NOT NULL, jumlah_penerima INT NOT NULL, total_nominal BIGINT NOT NULL);
-- Pagu & realisasi anggaran per unit dan jenis belanja, serta target pendapatan per sumber (RKAT).
CREATE TABLE anggaran (tahun INT NOT NULL, unit NVARCHAR(80) NOT NULL, jenis_belanja NVARCHAR(40) NOT NULL, pagu BIGINT NOT NULL, realisasi BIGINT NOT NULL);
CREATE TABLE target_pendapatan (tahun INT NOT NULL, sumber NVARCHAR(60) NOT NULL, target BIGINT NOT NULL);
CREATE TABLE prodi (kode VARCHAR(10) PRIMARY KEY, nama NVARCHAR(100) NOT NULL, jenjang VARCHAR(5) NOT NULL, fakultas_kode VARCHAR(10) NOT NULL, akreditasi NVARCHAR(20), kuota INT);
GO
${insert("pendapatan", ["tahun", "sumber", "jumlah"], PENDAPATAN, "mssql")}
${insert("pendapatan_rinci", ["id", "tahun", "triwulan", "sumber", "kategori", "mitra", "jumlah"], PENDAPATAN_RINCI, "mssql")}
${insert("beasiswa", ["tahun", "jenis", "jumlah_penerima", "total_nominal"], BEASISWA, "mssql")}
${insert("anggaran", ["tahun", "unit", "jenis_belanja", "pagu", "realisasi"], ANGGARAN, "mssql")}
${insert("target_pendapatan", ["tahun", "sumber", "target"], TARGET_PENDAPATAN, "mssql")}
${insert("prodi", kolomProdi, prodiRows, "mssql")}
GO
CREATE LOGIN datains_ro WITH PASSWORD = '${PASSWORD_RO}', CHECK_POLICY = OFF;
CREATE USER datains_ro FOR LOGIN datains_ro;
ALTER ROLE db_datareader ADD MEMBER datains_ro;
GO
SET NOEXEC OFF;
GO
`,
);

// ---------------- Oracle: PMB ----------------
tulis(
  "db/oracle/01-pmb.sql",
  `-- Sistem PMB tiruan (Oracle). Dibangkitkan oleh uji/generate.mjs — jangan diedit manual.
ALTER SESSION SET CONTAINER = FREEPDB1;
CREATE USER pmb IDENTIFIED BY "UjiPmb2026" QUOTA UNLIMITED ON USERS;
GRANT CREATE SESSION, CREATE TABLE, CREATE VIEW TO pmb;
CREATE TABLE pmb.prodi (kode VARCHAR2(10) PRIMARY KEY, nama VARCHAR2(100) NOT NULL, jenjang VARCHAR2(5) NOT NULL, fakultas_kode VARCHAR2(10) NOT NULL, akreditasi VARCHAR2(20), kuota NUMBER(5));
CREATE TABLE pmb.pendaftar (tahun NUMBER(4) NOT NULL, prodi_kode VARCHAR2(10) NOT NULL, jalur VARCHAR2(20) NOT NULL, pendaftar NUMBER(6), diterima NUMBER(6), daftar_ulang NUMBER(6));
${insert("pmb.prodi", kolomProdi, prodiRows, "oracle")}
${insert("pmb.pendaftar", kolomPendaftar, PENDAFTAR, "oracle")}
COMMIT;
CREATE USER datains_ro IDENTIFIED BY "${PASSWORD_RO}";
GRANT CREATE SESSION TO datains_ro;
GRANT SELECT ON pmb.prodi TO datains_ro;
GRANT SELECT ON pmb.pendaftar TO datains_ro;
`,
);

console.log(
  `Selesai: ${MAHASISWA.length} mahasiswa, ${LULUSAN.length} lulusan/keluar, ${DOSEN.length} dosen, ${TENDIK.length} tendik, ${PUBLIKASI.length} publikasi, ${PENELITIAN.length} penelitian, ${PENDAFTAR.length} baris PMB.`,
);

// ---------------- File Excel (data yang dikelola unit, bukan sistem) ----------------
/** Baris objek → lembar Excel: baris pertama judul kolom, sel angka bertipe angka. */
function lembar(rows, judul) {
  const kunci = Object.keys(judul);
  return [
    kunci.map((key) => ({ value: judul[key], fontWeight: "bold" })),
    ...rows.map((row) => kunci.map((key) => (typeof row[key] === "number" ? { type: Number, value: row[key] } : { type: String, value: row[key] === null || row[key] === undefined ? "" : String(row[key]) }))),
  ];
}

async function tulisExcel(nama, sheets) {
  const filePath = join(dir, "file-contoh", nama);
  await writeXlsxFile(
    sheets.map((sheet) => lembar(sheet.rows, sheet.judul)),
    { sheets: sheets.map((sheet) => sheet.nama), filePath },
  );
  console.log(`  file-contoh/${nama} (${sheets.map((sheet) => `${sheet.nama}: ${sheet.rows.length} baris`).join(", ")})`);
}

// Tracer study tahun survei T menelusuri lulusan tahun T-1, jadi satu file per tahun survei.
// File 2026 dipakai untuk mencoba unggah "Tambahkan ke dataset (arsip)".
const judulTracer = { nim: "NIM", nama: "Nama", prodi: "Prodi", jenjang: "Jenjang", tahun_lulus: "Tahun Lulus", status: "Status", kriteria: "Kriteria", masa_tunggu_bulan: "Masa Tunggu Bulan" };
for (const tahunSurvei of [2025, 2026]) {
  await tulisExcel(`tracer-study-${tahunSurvei}.xlsx`, [{ nama: "Responden", rows: TRACER.filter((row) => row.tahun_lulus === tahunSurvei - 1), judul: judulTracer }]);
}
await tulisExcel("prestasi-mahasiswa-2025.xlsx", [
  {
    nama: "Prestasi",
    rows: PRESTASI,
    judul: { no: "No", nim: "NIM", nama: "Nama", prodi: "Prodi", jenjang: "Jenjang", nama_kegiatan: "Nama Kegiatan", tingkat: "Tingkat", peringkat: "Peringkat", tahun: "Tahun" },
  },
]);
await tulisExcel("rekognisi-dosen-2025.xlsx", [
  {
    nama: "Rekognisi",
    rows: REKOGNISI,
    judul: { no: "No", nidn: "NIDN", nama: "Nama", fakultas: "Fakultas", kategori: "Kategori", judul_karya: "Judul Karya", tahun: "Tahun", bukti: "Bukti" },
  },
]);
await tulisExcel("luaran-kerja-sama-2025.xlsx", [
  {
    nama: "Luaran",
    rows: LUARAN_KERJA_SAMA,
    judul: { no: "No", judul: "Judul", jenis_luaran: "Jenis Luaran", mitra: "Mitra", jenis_mitra: "Jenis Mitra", nidn_ketua: "NIDN Ketua", tahun: "Tahun" },
  },
]);
await tulisExcel("kegiatan-sdgs-2025.xlsx", [
  { nama: "Kegiatan SDGs", rows: KEGIATAN_SDGS, judul: { no: "No", sdg: "SDG", kelompok: "Kelompok", nama_kegiatan: "Nama Kegiatan", unit: "Unit", tahun: "Tahun" } },
]);
await tulisExcel("keterlibatan-kebijakan-2025.xlsx", [
  {
    nama: "Keterlibatan",
    rows: KEBIJAKAN,
    judul: {
      no: "No",
      nidn: "NIDN",
      nama: "Nama",
      jabatan: "Jabatan",
      bentuk_keterlibatan: "Bentuk Keterlibatan",
      tingkat_kebijakan: "Tingkat Kebijakan",
      nama_kebijakan: "Nama Kebijakan",
      instansi_mitra: "Instansi Mitra",
      tahun: "Tahun",
    },
  },
]);
await tulisExcel("zona-integritas-2025.xlsx", [
  {
    nama: "Usulan ZI",
    rows: ZONA_INTEGRITAS,
    judul: { no: "No", unit: "Unit", jenis_usulan: "Jenis Usulan", tahun: "Tahun", status_pengajuan: "Status Pengajuan", nomor_surat: "Nomor Surat", tanggal_update: "Tanggal Update" },
  },
]);
await tulisExcel("akuntabilitas-2025.xlsx", [
  { nama: "Opini Audit", rows: AUDIT, judul: { tahun_audit: "Tahun Audit", auditor: "Auditor", opini: "Opini", nomor_laporan: "Nomor Laporan", tanggal_audit: "Tanggal Audit" } },
  { nama: "SAKIP", rows: SAKIP, judul: { tahun: "Tahun", nilai_sakip: "Nilai SAKIP", predikat: "Predikat", evaluator: "Evaluator", nomor_hasil: "Nomor Hasil" } },
  {
    nama: "Pelanggaran",
    rows: PELANGGARAN,
    judul: {
      nomor_laporan: "Nomor Laporan",
      tanggal: "Tanggal",
      jenis_pelanggaran: "Jenis Pelanggaran",
      unit_terlapor: "Unit Terlapor",
      status_verifikasi: "Status Verifikasi",
      status_tindak_lanjut: "Status Tindak Lanjut",
    },
  },
]);
