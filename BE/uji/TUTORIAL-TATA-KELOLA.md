# Tutorial Tata Kelola: Keuangan, Integritas, Akuntabilitas

Lanjutan [TUTORIAL-TRIDHARMA.md](TUTORIAL-TRIDHARMA.md). Semua angka dibuat di **Pembuat Grafik**;
halaman hanya menempel grafik. Angka "✅ hasil benar" sudah dicek ke database lab.

Data lab yang dipakai:

| Sistem | Tabel | Isi |
|---|---|---|
| Keuangan (SQL Server) | `pendapatan`, `target_pendapatan` | pendapatan & target per sumber, 2021–2025 |
| Keuangan (SQL Server) | `anggaran` | pagu & realisasi per unit × jenis belanja, 2021–2025 (150 baris) |
| SIMPEG (PostgreSQL), skema `spi` | `spi.usulan_zi` | usulan Zona Integritas periode 2023–2025 (24 baris) |
| SIMPEG (PostgreSQL), skema `spi` | `spi.laporan_anjani` | laporan Sistem Anjani 2024–2025 (212 baris), status per 31 Des 2025 |

Lab yang sudah jalan sebelum tabel ini ada: tabel sudah dimasukkan manual, tidak perlu recreate container.

---

## Langkah 1 — Dataset (menu **Sumber Data**)

Klik ikon **database** (Atur Dataset) di baris sumber → **Tambah Dataset dari Query** → tab **Tulis SQL** →
tempel query → isi nama → **Pratinjau** → **Simpan & Sinkronkan**.

### E. Pendapatan & Target (Keuangan) — sumber **Keuangan**, ✅ 30 baris
```sql
SELECT p.tahun, p.sumber,
       CASE WHEN p.sumber = 'UKT Mahasiswa' THEN 'UKT' ELSE 'Non-UKT' END AS kelompok,
       p.jumlah, t.target
FROM   pendapatan p
JOIN   target_pendapatan t ON t.tahun = p.tahun AND t.sumber = p.sumber
WHERE  p.tahun >= 2021
ORDER  BY p.tahun, p.jumlah DESC
```

### F. Anggaran per Unit (Keuangan) — sumber **Keuangan**, ✅ 150 baris
```sql
SELECT tahun, unit, jenis_belanja, pagu, realisasi
FROM   anggaran
WHERE  tahun >= 2021
ORDER  BY tahun, unit, jenis_belanja
```

### G. Usulan Zona Integritas (SPI) — sumber **SIMPEG**, ✅ 24 baris
```sql
SELECT periode, unit, lokasi, kategori, status,
       CASE WHEN lolos_tpi THEN 'Ya' ELSE 'Tidak' END AS lolos_tpi,
       TO_CHAR(tanggal_update, 'YYYY-MM-DD') AS tanggal_update
FROM   spi.usulan_zi
ORDER  BY periode, id
```

### H. Laporan Sistem Anjani (SPI) — sumber **SIMPEG**, ✅ 212 baris
```sql
SELECT kode, TO_CHAR(tanggal_masuk, 'YYYY-MM-DD') AS tanggal_masuk,
       EXTRACT(YEAR FROM tanggal_masuk)::int AS tahun,
       (ARRAY['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'])[EXTRACT(MONTH FROM tanggal_masuk)::int] AS bulan,
       jenis_laporan, fakultas, status, lama_penanganan_hari,
       CASE WHEN jenis_laporan = 'Plagiarisme'         THEN 1 ELSE 0 END AS plagiarisme,
       CASE WHEN jenis_laporan = 'Fabrikasi Data'      THEN 1 ELSE 0 END AS fabrikasi,
       CASE WHEN jenis_laporan = 'Falsifikasi Data'    THEN 1 ELSE 0 END AS falsifikasi,
       CASE WHEN jenis_laporan = 'Duplikasi Publikasi' THEN 1 ELSE 0 END AS duplikasi
FROM   spi.laporan_anjani
ORDER  BY tanggal_masuk, kode
```

Dataset **Nilai SAKIP 2025** (Excel, dari tutorial IKU 11) dipakai ulang untuk kartu predikat.

---

## Langkah 2 — Grafik (menu **Pembuat Grafik**, folder baru **tata kelola**)

Kartu bertanda *(pembanding)* hanya dipakai kartu lain, tidak ditempel ke halaman. Buat lebih dulu.

### Keuangan

| # | Judul | Dataset | Template | Cara menghitung | Atur Tampilan | ✅ Hasil |
|---|---|---|---|---|---|---|
| 1 | Target UKT 2025 *(pembanding)* | E | Kartu Angka | Rumus `SUM(target, tahun = 2025 DAN kelompok = "UKT") / 1000000000` | desimal 2 | **196,20** |
| 2 | Target Non-UKT 2025 *(pembanding)* | E | Kartu Angka | Rumus `SUM(target, tahun = 2025 DAN kelompok = "Non-UKT") / 1000000000` | desimal 2 | **81,10** |
| 3 | Total Pendapatan | E | Kartu Angka | Rumus `SUM(jumlah, tahun = 2025) / 1000000000` | desimal 2, satuan `M`, label `Total Pendapatan (Rp)`, ikon `bank`, keterangan `Tahun anggaran 2025` | **239,65 M** |
| 4 | Pendapatan UKT | E | Kartu Angka | Rumus `SUM(jumlah, tahun = 2025 DAN kelompok = "UKT") / 1000000000` | desimal 2, satuan `M`, label `Pendapatan UKT (Rp)`, ikon `wallet2`, pembanding #1, keterangan `Target tercapai {persen}%` | **178,73 M** · "Target tercapai 91,10%" |
| 5 | Pendapatan Non-UKT | E | Kartu Angka | Rumus `SUM(jumlah, tahun = 2025 DAN kelompok = "Non-UKT") / 1000000000` | desimal 2, satuan `M`, label `Pendapatan Non-UKT (Rp)`, ikon `graph-up-arrow`, pembanding #2, keterangan `Target tercapai {persen}%` | **60,92 M** · "Target tercapai 75,11%" |
| 6 | Penyerapan Anggaran | F | Kartu Angka | Rumus `SUM(realisasi, tahun = 2025) / SUM(pagu, tahun = 2025) * 100` | desimal 2, satuan `%`, ikon `speedometer2`, badge `Baik`, centang **bar progres**, keterangan `Realisasi ÷ pagu 2025` | **88,70%** |
| 7 | Sebaran Pendapatan 2025 | E | Donut | Kategori `sumber` · Rumus `SUM(jumlah) / 1000000000` · Filter `tahun` = `2025` | – | UKT 178,73 (74,6%) · Bantuan Pemerintah 20,55 (8,6%) · Kerja Sama 15,09 (6,3%) · Hibah Penelitian 12,38 (5,2%) · Unit Usaha 8,63 (3,6%) · Donasi & Wakaf 4,27 (1,8%) |
| 8 | Realisasi Anggaran per Unit | F | Daftar Progres | Kategori `unit` · Rumus `SUM(realisasi) / SUM(pagu) * 100` · Filter `tahun` = `2025` · Urutan terbesar | Panjang bar: **Nilai sudah berupa persen** | FKIP 91,83% · Ilmu Kesehatan 90,88% · PTI 89,97% · Hukum 89,61% · FEB 89,46% · Teknik 87,69% · Biro Umum dan Keuangan 87,34% · Perpustakaan 86,41% · LPPM 85,38% · Lembaga Kemahasiswaan 84,20% |

Deskripsi #8: `Realisasi dibanding pagu anggaran tahun 2025`.

### Integritas

| # | Judul | Dataset | Template | Cara menghitung | Atur Tampilan | ✅ Hasil |
|---|---|---|---|---|---|---|
| 9 | Total Usulan | G | Kartu Angka | Banyak baris | ikon `file-earmark-text`, keterangan `Terakumulasi dari seluruh unit kerja (2023–2025)` | **24** |
| 10 | Lolos Verifikasi TPI | G | Kartu Angka | Rumus `COUNT(lolos_tpi = "Ya")` | ikon `shield-check`, pembanding #9, keterangan `{persen}% usulan lolos verifikasi internal` | **15** · "62,50% …" |
| 11 | Ditetapkan s.d. 2024 *(pembanding)* | G | Kartu Angka | Rumus `COUNT(status = "Ditetapkan" DAN periode <= 2024)` | – | **6** |
| 12 | Unit Lolos WBK/WBBM | G | Kartu Angka | Rumus `COUNT(status = "Ditetapkan")` | ikon `award`, pembanding #11, keterangan `{selisih} dari periode sebelumnya`, ikon tren **Otomatis** | **8** · "+2 dari periode sebelumnya" |
| 13 | Tabel Tracking Usulan 2025 | G | Tabel Rincian | Filter `periode` = `2025` · centang Nomor & Pencarian | kolom di bawah | **10 baris** |

Kolom #13: Fakultas / Unit Kerja (`unit`, tebal) · Lokasi (`lokasi`) · Kategori (`kategori`, badge `WBK` biru, `WBBM` hijau) ·
Status Saat Ini (`status`, badge `Ditetapkan` hijau, `Diajukan ke KemenPAN-RB` biru, `Verifikasi Internal TPI` kuning,
`Perbaikan Dokumen` merah, `Tidak Lolos` abu) · Tanggal Update (`tanggal_update`, teks).

### Akuntabilitas

| # | Judul | Dataset | Template | Cara menghitung | Atur Tampilan | ✅ Hasil |
|---|---|---|---|---|---|---|
| 14 | Laporan Masuk 2024 *(pembanding)* | H | Kartu Angka | Rumus `COUNT(tahun = 2024)` | – | **104** |
| 15 | Total Laporan Masuk | H | Kartu Angka | Rumus `COUNT(tahun = 2025)` | ikon `archive`, pembanding #14, keterangan `{selisih} laporan dibanding 2024`, tren Otomatis | **108** · "+4 laporan …" |
| 16 | Laporan Selesai | H | Kartu Angka | Rumus `COUNT(tahun = 2025 DAN status = "Selesai")` | ikon `check-circle`, pembanding #15, keterangan `{persen}% tingkat penyelesaian` | **92** · "85,19% …" |
| 17 | Rata-rata Penanganan 2024 *(pembanding)* | H | Kartu Angka | Rumus `AVG(lama_penanganan_hari, tahun = 2024 DAN status = "Selesai")` | desimal 1 | **5,6** |
| 18 | Rata-rata Penanganan | H | Kartu Angka | Rumus `AVG(lama_penanganan_hari, tahun = 2025 DAN status = "Selesai")` | desimal 1, satuan `Hari`, ikon `clock`, pembanding #17, keterangan `{selisih} hari dibanding 2024`, tren Otomatis | **4,8 Hari** · "−0,8 hari …" |
| 19 | Predikat SAKIP | Nilai SAKIP 2025 | Kartu Angka | Terbesar (MAX) → `nilai_sakip` · Filter `tahun` = `2025` | Tampilkan sebagai **Nama kategori dengan nilai tertinggi**, kategori `predikat`, desimal 1, ikon `patch-check`, badge `Tahun 2025`, centang tampilkan nilai kategori | **A** · 85,1 |
| 20 | Laporan Sistem Anjani per Bulan | H | Batang | Kategori `bulan` · SUM → `plagiarisme`, `fabrikasi`, `falsifikasi`, `duplikasi` · Filter `tahun` = `2025` | (opsional) Tumpuk | lihat tabel di bawah |
| 21 | Log Penanganan Laporan 2025 | H | Tabel Rincian | Filter `tahun` = `2025` · centang Nomor & Pencarian | kolom di bawah | **108 baris** |

✅ #20 (plagiarisme / fabrikasi / falsifikasi / duplikasi):
Jan 4/1/2/2 · Feb 3/1/2/0 · Mar 2/4/1/2 · Apr 4/0/0/2 · Mei 6/2/2/3 · Jun 3/1/2/2 · Jul 3/2/1/0 · Agu 6/1/3/2 · Sep 3/3/0/1 · Okt 6/2/1/0 · Nov 3/4/3/2 · Des 5/0/1/5.

Kolom #21: Jenis Laporan (`jenis_laporan`, tebal) · Kode (`kode`, mono) · Fakultas (`fakultas`) · Tanggal Masuk (`tanggal_masuk`, teks) ·
Status (`status`, badge `Selesai` hijau, `Investigasi` kuning, `Tertunda` merah) · Lama (Hari) (`lama_penanganan_hari`, angka, tengah).
Status 2025: Selesai 92, Investigasi 10, Tertunda 6.

✅ Folder **tata kelola** berisi **21 grafik**.

---

## Langkah 3 — Tempel ke halaman (menu **Halaman Dashboard**)

Hero tetap. Hapus blok berisi angka ketikan (Kartu Statistik, grafik lama, Daftar Progres, Tabel, Predikat), lalu tempel dari **Dari Folder → tata kelola**.

| Halaman | Susunan |
|---|---|
| `/tata-kelola/keuangan` | #3, #4, #5, #6 (¼) · #7 (⅓) + #8 (⅔) · blok **Status Kesehatan Finansial** & **Catatan** tetap (teks) |
| `/tata-kelola/integritas` | #9, #10, #12 (⅓) · #13 (penuh) · blok **Sorotan** tetap |
| `/tata-kelola/akuntabilitas` | #15, #16, #18 (⅓) · #19 (⅓) + #20 (⅔) · #21 (penuh) |

Status Kesehatan Finansial berisi teks ketikan; ganti kalimat yang menyebut angka agar sesuai data, mis.:
- Kapasitas Operasional — baik — `Pendapatan 2025 mencukupi seluruh realisasi belanja.`
- Efisiensi Biaya SDM — baik — `Belanja pegawai terserap hampir penuh sesuai rencana.`
- Penyerapan Hibah — peringatan — `Penyerapan anggaran LPPM di bawah rata-rata universitas karena pencairan hibah tertunda.`
