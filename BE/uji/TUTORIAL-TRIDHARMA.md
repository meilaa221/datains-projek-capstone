# Tutorial Tridharma: Penelitian, Proposal, dan Kerja Sama

Mengganti 5 halaman Tridharma (yang masih berisi angka ketikan & data contoh) dengan grafik dari data lab:

| Halaman | Menu sidebar |
|---|---|
| `/tridharma/penelitian` | Tridharma → Penelitian & Pengabdian |
| `/tridharma/penelitian/proposal-masuk` | (tombol *Berikutnya* dari halaman di atas) |
| `/tridharma/penelitian/proposal-didanai` | (tombol *Berikutnya*) |
| `/tridharma/mitra` | Tridharma → Mitra & Kerjasama |
| `/tridharma/mitra/dokumen` | (tombol *Berikutnya*) |

Semua data diambil dari sumber **SIMPEG** yang sudah terdaftar (PostgreSQL, port 5442):

- `sdm.penelitian` — penelitian & pengabdian yang didanai (sudah ada sejak awal).
- `sdm.proposal` — **baru**: semua usulan hibah ke LPPM; yang berstatus *Didanai* tertaut ke `sdm.penelitian`.
- `sdm.kuota_hibah` — **baru**: kuota pendanaan per tahun & skema.
- `sikerma.dokumen` — **baru**: dokumen kerja sama MoU / MoA / IA dari aplikasi SIKERMA (Kantor Kerja Sama) yang
  menumpang di server PostgreSQL yang sama, skema `sikerma`. Status dokumen per 1 Januari 2026.

> Tabel baru ini sudah dimasukkan ke container `uji-simpeg-postgres` yang sedang jalan. Kalau lab dibuat ulang
> (`npm run uji:down` lalu `uji:up`), tabelnya otomatis ikut dari `uji/db/postgres/01-simpeg.sql`.

---

## Langkah 1 — Empat dataset (menu **Sumber Data** → baris **SIMPEG** → Atur Dataset → Tambah Dataset dari Query → tab **Tulis SQL**)

Query memakai nama skema lengkap (`sdm.` / `sikerma.`), jadi semuanya bisa dibuat dari sumber SIMPEG.

### Dataset A — "Penelitian & Pengabdian (SIMPEG)" → **205 baris**

```sql
SELECT pn.judul, d.nama AS ketua, f.nama AS fakultas, pn.tahun, pn.skema,
       CASE WHEN pn.skema = 'Pengabdian Masyarakat' THEN 'Pengabdian' ELSE 'Penelitian' END AS jenis_kegiatan,
       pn.sumber_dana, pn.dana,
       CASE WHEN pn.skema = 'Pengabdian Masyarakat' THEN 0 ELSE 1 END AS penelitian,
       CASE WHEN pn.skema = 'Pengabdian Masyarakat' THEN 1 ELSE 0 END AS pengabdian
FROM   sdm.penelitian pn
JOIN   sdm.dosen d    ON d.nidn = pn.nidn
JOIN   sdm.fakultas f ON f.kode = d.fakultas_kode
WHERE  pn.tahun >= 2021
ORDER  BY pn.tahun, pn.id
```

### Dataset B — "Proposal Hibah (SIMPEG)" → **552 baris**

Kolom `"2021"` … `"2025"` berisi 1/0 supaya tabel *fakultas × tahun* bisa dibuat. Di Datains kuncinya menjadi
`k_2021` … `k_2025`, labelnya tetap "2021" … "2025".

```sql
SELECT pr.id, pr.judul, d.nama AS pengusul, f.nama AS fakultas, pr.tahun, pr.skema,
       pr.sumber_dana, pr.dana_diusulkan, pr.status,
       CASE WHEN pr.tahun = 2021 THEN 1 ELSE 0 END AS "2021",
       CASE WHEN pr.tahun = 2022 THEN 1 ELSE 0 END AS "2022",
       CASE WHEN pr.tahun = 2023 THEN 1 ELSE 0 END AS "2023",
       CASE WHEN pr.tahun = 2024 THEN 1 ELSE 0 END AS "2024",
       CASE WHEN pr.tahun = 2025 THEN 1 ELSE 0 END AS "2025",
       1 AS total
FROM   sdm.proposal pr
JOIN   sdm.dosen d    ON d.nidn = pr.nidn
JOIN   sdm.fakultas f ON f.kode = d.fakultas_kode
WHERE  pr.tahun >= 2021
ORDER  BY f.nama, pr.tahun, pr.id
```

### Dataset C — "Rekap Proposal per Tahun (SIMPEG)" → **5 baris**

```sql
SELECT p.tahun, p.masuk, k.kuota, p.didanai,
       ROUND(p.didanai * 100.0 / p.masuk, 1) AS persen_didanai
FROM  (SELECT tahun, COUNT(*) AS masuk,
              SUM(CASE WHEN status = 'Didanai' THEN 1 ELSE 0 END) AS didanai
       FROM sdm.proposal GROUP BY tahun) p
JOIN  (SELECT tahun, SUM(kuota) AS kuota FROM sdm.kuota_hibah GROUP BY tahun) k ON k.tahun = p.tahun
WHERE  p.tahun >= 2021
ORDER  BY p.tahun
```

### Dataset D — "Dokumen Kerja Sama (SIKERMA)" → **247 baris**

Tanggal diubah ke teks `YYYY-MM-DD` di query; tanpa itu tanggal tersimpan dengan jam & zona waktu.

```sql
SELECT nomor_dokumen, jenis_dokumen, mitra, kategori_mitra, lingkup, negara, unit, bidang,
       TO_CHAR(tanggal_mulai, 'YYYY-MM-DD') AS tanggal_mulai,
       TO_CHAR(tanggal_berakhir, 'YYYY-MM-DD') AS tanggal_berakhir,
       tahun, status,
       CASE WHEN tahun >= 2021 THEN 'Ya' ELSE 'Tidak' END AS lima_tahun,
       CASE WHEN lingkup = 'Nasional'          THEN 1 ELSE 0 END AS nasional,
       CASE WHEN lingkup = 'Internasional'     THEN 1 ELSE 0 END AS internasional,
       CASE WHEN status = 'Aktif'              THEN 1 ELSE 0 END AS aktif,
       CASE WHEN status = 'Dalam Perpanjangan' THEN 1 ELSE 0 END AS perpanjangan,
       CASE WHEN status = 'Kadaluarsa'         THEN 1 ELSE 0 END AS kadaluarsa
FROM   sikerma.dokumen
ORDER  BY tanggal_mulai, nomor_dokumen
```

---

## Langkah 2 — Menu **Pembuat Grafik**: buat folder **tridharma**, lalu grafik di bawah

Kartu Angka: gaya & warna samakan dengan kartu Dosen/Publikasi. "Hasil benar" sudah dicocokkan langsung ke database lab.

### 2.1 Untuk halaman Penelitian & Pengabdian — dataset **A**

| # | Grafik | Pengaturan | Hasil benar |
|---|---|---|---|
| 1 | Kartu Angka **Total Penelitian** | Rumus `COUNT(jenis_kegiatan = "Penelitian")` · ikon `journal-richtext` · keterangan `2021–2025` | **153** |
| 2 | Kartu Angka **Total Pengabdian** | Rumus `COUNT(jenis_kegiatan = "Pengabdian")` · ikon `people` · keterangan `2021–2025` | **52** |
| 3 | Kartu Angka **Dana Penelitian** | Rumus `SUM(dana, jenis_kegiatan = "Penelitian") / 1000000000` · desimal **2** · satuan `M` · label `Dana Penelitian (Rp)` · ikon `cash-stack` | **9,79 M** |
| 4 | Kartu Angka **Dana Pengabdian** | Rumus `SUM(dana, jenis_kegiatan = "Pengabdian") / 1000000000` · desimal 2 · satuan `M` · label `Dana Pengabdian (Rp)` · ikon `wallet2` | **2,51 M** |
| 5 | Batang **Tren Kegiatan (5 Tahun Terakhir)** | Kategori `tahun` · Jumlah total (SUM) · nilai `penelitian`, `pengabdian` · tanpa urutan | 2021 = 27/14 · 2022 = 39/12 · 2023 = 29/11 · 2024 = 29/8 · 2025 = 29/7 |
| 6 | Daftar Progres **Sumber Pendanaan** | Kategori `sumber_dana` · Banyak baris · urutan terbesar → terkecil · Panjang bar: Persentase dari total | Internal 107 · Kemdiktisaintek 64 · Mitra Industri 25 · Hibah Luar Negeri 9 |
| 7 | Tabel Rincian **Daftar Kegiatan 2025** | Filter `tahun` = `2025` · Nomor ✓ · Pencarian ✓ · kolom: `judul` (tebal), `ketua`, `fakultas`, `jenis_kegiatan` (badge: *Penelitian* hijau, *Pengabdian* biru), `sumber_dana`, `dana` (angka, kanan) | **36 baris** |

### 2.2 Untuk halaman Proposal Masuk & Proposal Didanai — dataset **B** dan **C**

| # | Grafik | Dataset | Pengaturan | Hasil benar |
|---|---|---|---|---|
| 8 | Batang **Jumlah Proposal Masuk per Tahun** | B | Kategori `tahun` · Banyak baris | 99 · 130 · 110 · 104 · 109 (2021→2025) |
| 9 | Tabel **Data Jumlah Proposal Masuk** | B | Template **Tabel** · Kategori `fakultas` · Jumlah total (SUM) · nilai `2021`, `2022`, `2023`, `2024`, `2025`, `Total` | lihat tabel A di bawah |
| 10 | Batang **Jumlah Proposal Didanai per Tahun** | B | Seperti #8 + Filter `status` = `Didanai` | 41 · 51 · 40 · 37 · 36 |
| 11 | Tabel **Data Jumlah Proposal Didanai** | B | Seperti #9 + Filter `status` = `Didanai` | lihat tabel B di bawah |
| 12 | Garis **Tren Jumlah Proposal (2021–2025)** | C | Kategori `tahun` · SUM · nilai `masuk`, `kuota`, `didanai` | lihat tabel C |
| 13 | Tabel **Data Rincian Proposal** | C | Template **Tabel** · Kategori `tahun` · SUM · nilai `masuk`, `kuota`, `didanai`, `persen_didanai` | lihat tabel C |

**Tabel A — proposal masuk** (2021 / 2022 / 2023 / 2024 / 2025 / Total)

| Fakultas | 2021 | 2022 | 2023 | 2024 | 2025 | Total |
|---|---|---|---|---|---|---|
| Ekonomi dan Bisnis | 26 | 35 | 32 | 38 | 23 | 154 |
| Hukum | 5 | 19 | 7 | 9 | 17 | 57 |
| Ilmu Kesehatan | 13 | 24 | 22 | 9 | 22 | 90 |
| Keguruan dan Ilmu Pendidikan | 15 | 17 | 22 | 24 | 21 | 99 |
| Teknik | 40 | 35 | 27 | 24 | 26 | 152 |

**Tabel B — proposal didanai**

| Fakultas | 2021 | 2022 | 2023 | 2024 | 2025 | Total |
|---|---|---|---|---|---|---|
| Ekonomi dan Bisnis | 7 | 17 | 15 | 9 | 7 | 55 |
| Hukum | 1 | 6 | 2 | 3 | 4 | 16 |
| Ilmu Kesehatan | 4 | 10 | 7 | 4 | 6 | 31 |
| Keguruan dan Ilmu Pendidikan | 6 | 3 | 8 | 13 | 10 | 40 |
| Teknik | 23 | 15 | 8 | 8 | 9 | 63 |

**Tabel C — rekap per tahun**

| Tahun | Masuk | Kuota | Didanai | % Didanai |
|---|---|---|---|---|
| 2021 | 99 | 46 | 41 | 41,4 |
| 2022 | 130 | 60 | 51 | 39,2 |
| 2023 | 110 | 45 | 40 | 36,4 |
| 2024 | 104 | 38 | 37 | 35,6 |
| 2025 | 109 | 39 | 36 | 33,0 |

Proposal didanai per tahun (tabel B/C) sama dengan banyak penelitian + pengabdian per tahun di halaman Penelitian
(mis. 2025: 29 + 7 = 36) karena setiap kegiatan berasal dari satu proposal yang didanai.

### 2.3 Untuk halaman Mitra & Kerjasama dan Dokumen Kerjasama — dataset **D**

Buat **#17** dan **#18** lebih dulu karena dipakai sebagai *Grafik pembanding*.

| # | Grafik | Pengaturan | Hasil benar |
|---|---|---|---|
| 14 | Kartu Angka **Total Mitra** | Rumus `UNIK(mitra)` · ikon `building` | **40** |
| 15 | Kartu Angka **Kerja Sama Aktif** | Rumus `COUNT(status = "Aktif")` · ikon `check-circle` · pembanding **#17** · keterangan `dari {pembanding} dokumen` | **153** · "dari 247 dokumen" |
| 16 | Kartu Angka **Mitra Internasional** | Rumus `UNIK(mitra, lingkup = "Internasional")` · ikon `globe` · pembanding **#18** · badge `{pembanding} Negara` | **11** · badge "10 Negara" |
| 17 | Kartu Angka **Total Dokumen** | Banyak baris · ikon `archive` · badge `Arsip Digital` | **247** |
| 18 | Kartu Angka **Negara Mitra** | Rumus `UNIK(negara, lingkup = "Internasional")` · *hanya pembanding, tidak perlu ditempel* | **10** |
| 19 | Batang **Tren Kerja Sama (5 Tahun Terakhir)** | Kategori `tahun` · SUM · nilai `nasional`, `internasional` · Filter `lima_tahun` = `Ya` | 2021 = 16/7 · 2022 = 21/10 · 2023 = 17/9 · 2024 = 42/10 · 2025 = 57/31 |
| 20 | Daftar Progres **Kategori Mitra** | Kategori `kategori_mitra` · **Banyak nilai berbeda (unik)** pada kolom `mitra` · urutan terbesar → terkecil · Persentase dari total | Industri & Korporasi 13 · Perguruan Tinggi 12 · Instansi Pemerintah 10 · LSM / NGO 5 |
| 21 | Tabel Rincian **Daftar Perjanjian Kerja Sama (MoA)** | Filter `jenis_dokumen` = `MoA` · Nomor ✓ · Pencarian ✓ · kolom: `mitra` (tebal), `unit`, `bidang`, `status` (badge), `tanggal_berakhir` (teks, tengah) | **81 baris** |
| 22 | Kartu Angka **MoU Aktif** | Rumus `COUNT(jenis_dokumen = "MoU" DAN status = "Aktif")` · ikon `file-earmark-text` | **25** |
| 23 | Kartu Angka **MoA Aktif** | Rumus `COUNT(jenis_dokumen = "MoA" DAN status = "Aktif")` · ikon `file-earmark-check` | **54** |
| 24 | Kartu Angka **IA Aktif** | Rumus `COUNT(jenis_dokumen = "IA" DAN status = "Aktif")` · ikon `clipboard-check` | **74** |
| 25 | Batang **Status Dokumen Kerja Sama** | Kategori `jenis_dokumen` · SUM · nilai `aktif`, `perpanjangan`, `kadaluarsa` | MoU 25/2/13 · MoA 54/4/23 · IA 74/7/45 |
| 26 | Batang **Dokumen Kerja Sama per Unit** | Kategori `unit` · SUM · nilai `aktif`, `perpanjangan`, `kadaluarsa` · **Tumpuk** ✓ · urutan terbesar → terkecil | lihat tabel D |
| 27 | Tabel Rincian **Daftar MoU** | Filter `jenis_dokumen` = `MoU` · Nomor ✓ · Pencarian ✓ · kolom: `nomor_dokumen` (mono), `mitra` (tebal), `kategori_mitra`, `negara`, `status` (badge), `tanggal_berakhir` (teks, tengah) | **40 baris** |

Badge kolom `status` (#21 dan #27) — ketik persis: `Aktif` = hijau, `Dalam Perpanjangan` = kuning, `Kadaluarsa` = merah.

**Tabel D — dokumen per unit** (aktif / perpanjangan / kadaluarsa)

| Unit | Aktif | Perpanjangan | Kadaluarsa |
|---|---|---|---|
| Fakultas Teknik | 36 | 0 | 9 |
| Fakultas Ekonomi dan Bisnis | 34 | 2 | 12 |
| Fakultas Ilmu Kesehatan | 25 | 5 | 14 |
| Universitas (MoU) | 25 | 2 | 13 |
| Fakultas Keguruan dan Ilmu Pendidikan | 19 | 0 | 10 |
| Fakultas Hukum | 14 | 4 | 23 |

---

## Langkah 3 — Menu **Halaman Dashboard**: tempel ke halaman

Di setiap halaman: **hero** dan **navigasi** (Kembali / Berikutnya) tetap dipakai; **hapus** semua blok lain
(Kartu Statistik ketikan, grafik lama dari data contoh, Daftar Progres manual, tabel manual).
Lalu tempel dari **Dari Folder → tridharma**, letakkan di antara hero dan navigasi:

| Halaman | Urutan blok (lebar) |
|---|---|
| `/tridharma/penelitian` | #1 · #2 · #3 · #4 (¼ masing-masing) → #5 (⅔) · #6 (⅓) → #7 (penuh) |
| `/tridharma/penelitian/proposal-masuk` | #8 (penuh) → #9 (penuh) |
| `/tridharma/penelitian/proposal-didanai` | #10 (penuh) → #11 (penuh) → #12 (½) · #13 (½) |
| `/tridharma/mitra` | #14 · #15 · #16 · #17 (¼ masing-masing) → #19 (⅔) · #20 (⅓) → #21 (penuh) |
| `/tridharma/mitra/dokumen` | #17 · #22 · #23 · #24 (¼ masing-masing) → #25 (penuh) → #26 (penuh) → #27 (penuh) |

Menu sidebar sudah mengarah ke halaman-halaman ini, jadi **Pemetaan Menu** tidak perlu diubah.

## Bila hasil tidak sesuai

- **Grafik per tahun urutannya terbalik / acak** → pastikan `ORDER BY` di query sama seperti di atas lalu sinkronkan ulang;
  urutan kategori mengikuti urutan baris dataset.
- **Badge abu-abu** → nilai badge harus sama persis dengan isi kolom (lihat dataset di menu **Data**).
- **Kolom 2021–2025 tidak muncul sebagai nilai** → di menu **Data**, pastikan tipe kolom `2021` … `2025` dan `Total` adalah *ukuran*.
- **Tahun tampil "2.025"** → format kolom tahun di tabel harus *teks*, bukan *angka*.
