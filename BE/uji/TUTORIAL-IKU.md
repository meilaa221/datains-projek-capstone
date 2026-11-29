# Tutorial IKU: dari Sumber Data sampai Halaman Dashboard

Tujuan: **semua angka di 12 halaman Indikator Kinerja Utama diambil dari sistem asalnya**, tidak ada lagi angka
yang diketik. Yang boleh tetap diketik hanya teks (judul, uraian/definisi indikator).

Kerjakan **berurutan dari Langkah 1 sampai Langkah 4**, seperti alur menu di sidebar admin:

```
1. Sumber Data  →  2. Data  →  3. Pembuat Grafik  →  4. Halaman Dashboard
   (sambungkan       (siapkan      (hitung angka &       (tempel grafik
    sistem)           dataset)      atur tampilan)         ke halaman)
```

Setiap langkah punya tanda **✅ Cek** berisi hasil yang benar dari data lab uji. Bila hasil Anda berbeda, berhenti
dulu dan perbaiki sebelum lanjut — klik ikon ⓘ pada grafik untuk melihat cara angkanya dihitung.

---

## Langkah 0 — Persiapan

1. Pastikan sistem uji menyala: `docker ps` harus menampilkan `uji-siakad-mariadb` dan `uji-simpeg-postgres`
   (serta `uji-pmb-oracle` dari tutorial Dashboard Utama).
2. Nyalakan **sistem Keuangan** (SQL Server, untuk IKU 9). Butuh ±2 GB RAM; unduhan pertama ±1,5 GB:
   ```
   docker compose -f uji/docker-compose.yml --profile lengkap up -d keuangan keuangan-init
   ```
   Tunggu 1–2 menit sampai `docker ps` menampilkan `uji-keuangan-sqlserver` dengan status **healthy**.
3. Jalankan Datains (`npm run dev`) dan login sebagai superadmin.
4. Pastikan dua grafik dari Dashboard Utama sudah ada di **Pembuat Grafik** — keduanya dipakai sebagai **pembanding**:
   - **Total Mahasiswa Aktif** → 905
   - **Jumlah Dosen** → 158

### Peta sumber data IKU

| IKU | Data | Sistem/unit asli | Masuk lewat |
|---|---|---|---|
| 1 | Lulusan tepat waktu & mahasiswa per jenjang | SIAKAD | Sumber Data |
| 2 | Status lulusan (bekerja/studi/wirausaha) | Tracer study (CDC) | Data → Unggah Excel |
| 3 | Kegiatan MBKM | SIAKAD | Sumber Data |
| 3 | Prestasi mahasiswa | Bagian Kemahasiswaan | Data → Unggah Excel |
| 4 | Rekognisi internasional dosen | LPPM | Data → Unggah Excel |
| 5 | Luaran kerja sama | Kantor Kerja Sama | Data → Unggah Excel |
| 6 | Publikasi bereputasi internasional | SIMPEG (publikasi dosen tervalidasi BKD/LPPM) | Sumber Data |
| 7 | Kegiatan SDGs | Tim SDGs / LPM | Data → Unggah Excel |
| 8 | Keterlibatan penyusunan kebijakan | Biro SDM / LPPM | Data → Unggah Excel |
| 9 | Pendapatan non-UKT | Sistem Keuangan | Sumber Data (SQL Server) |
| 10 | Usulan Zona Integritas | Tim ZI / SPI | Data → Unggah Excel |
| 11 | Opini audit, SAKIP, pelanggaran | SPI, Perencanaan, Komite Etik | Data → Unggah Excel |

---

## Langkah 1 — Menu **Sumber Data**: sambungkan sistem

SIAKAD dan SIMPEG sudah tersambung dari tutorial Dashboard Utama. Tambahkan satu sistem lagi: **Keuangan**.

> **Kenapa publikasi (IKU 6) tidak diambil langsung dari SINTA?** SINTA adalah layanan Kemdiktisaintek di internet;
> menariknya langsung butuh akses/izin resmi dan membuat dashboard bergantung pada layanan luar. Di lapangan, publikasi
> dosen sudah ada di sistem internal kampus (diinput dosen untuk BKD/SISTER dan divalidasi LPPM), jadi IKU 6 diambil
> dari **SIMPEG**. Bila kampus belum punya sistem publikasi, LPPM bisa merekapnya ke Excel lalu diunggah di menu Data.
> Koneksi **REST API** tetap tersedia untuk kampus yang sudah punya akses resmi ke layanan luar.

### 1.1 Keuangan (SQL Server)

1. **Tambah Sumber Data Baru**, isi:

   | Isian | Nilai |
   |---|---|
   | Nama Sistem | `Keuangan` |
   | Tipe Database | `SQL Server` |
   | Host | `127.0.0.1` |
   | Port | `1443` |
   | Nama Database | `keuangan` |
   | Username | `datains_ro` |
   | Password | `BacaSaja#2026` |
   | Interval Sinkronisasi | `Harian` |

2. **Uji Koneksi** → **Simpan Koneksi**.

✅ Cek: Keuangan berstatus **Terhubung**. Bila "Koneksi ditolak", SQL Server belum selesai menyala (Langkah 0 nomor 2).

---

## Langkah 2 — Siapkan dataset

Ada dua jalan: dataset dari **sistem** (dibuat di menu Sumber Data) dan dataset dari **Excel** (dibuat di menu Data).

### 2A. Dataset dari sistem (menu **Sumber Data**)

Cara umum untuk setiap dataset di bawah:

1. Di baris sistemnya, klik ikon **database** (Atur Dataset) → **Tambah Dataset dari Query**.
2. Untuk SIAKAD dan Keuangan pilih tab **Tulis SQL**, lalu tempel query-nya.
3. Isi **Nama Dataset**.
4. Klik **Pratinjau** → periksa isinya → **Simpan & Sinkronkan**.

#### Dataset 1 — "AEE per Jenjang (SIAKAD)" · sistem **SIAKAD** · untuk IKU 1

```sql
SELECT p.jenjang,
       SUM(l.jenis_keluar = 'Lulus' AND l.tahun_keluar = 2025
           AND l.masa_studi_bulan <= CASE p.jenjang WHEN 'D3' THEN 36 WHEN 'D4' THEN 48 WHEN 'S1' THEN 48 WHEN 'S2' THEN 24 WHEN 'S3' THEN 36 END) AS lulus_tepat_waktu,
       SUM(m.status = 'AKTIF') AS mahasiswa_aktif
FROM   mahasiswa m
JOIN   prodi p ON p.kode = m.prodi_kode
LEFT JOIN lulusan l ON l.nim = m.nim
GROUP  BY p.jenjang
ORDER  BY p.jenjang
```

Query ini hanya mengambil **fakta** dari SIAKAD. Tepat waktu = masa studi normal: D3 ≤ 36 bulan, D4/S1 ≤ 48, S2 ≤ 24, S3 ≤ 36
(sama dengan kolom `batas_tepat_waktu_bulan` di Referensi IKU). Sesuaikan isi `jenjang` dengan penulisan di SIAKAD kampus.
AEE ideal **tidak** ditulis di query; nilainya dari dataset bawaan **Referensi IKU (bawaan Datains)** yang sudah
terpasang otomatis (isi Buku Panduan IKU untuk IKU 1–11). Rumus dihitung di Pembuat Grafik:
AEE Realisasi = lulus tepat waktu ÷ mahasiswa aktif × 100%; Tingkat Pencapaian = AEE Realisasi ÷ AEE ideal × 100%.

✅ Cek: **3 baris** — D3 6 / 33 · S1 95 / 841 · S2 1 / 31.

#### Dataset 2 — "Aktivitas MBKM (SIAKAD)" · sistem **SIAKAD** · untuk IKU 3

```sql
SELECT a.id, a.nim, m.nama, p.nama AS prodi, p.jenjang, a.tahun, a.kategori, a.mitra, a.sks_diakui
FROM   aktivitas_mbkm a
JOIN   mahasiswa m ON m.nim = a.nim
JOIN   prodi p ON p.kode = m.prodi_kode
ORDER  BY a.id
```

✅ Cek: **292 baris**.

#### Dataset 3 — "Publikasi Dosen (SIMPEG)" · sistem **SIMPEG** · untuk IKU 6

```sql
SELECT p.id, p.judul, p.tahun, p.jenis,
       COALESCE(p.kuartil_scopus, 'Tidak terindeks Scopus') AS kuartil_scopus,
       p.peringkat_sinta, p.kolaborasi_internasional,
       d.nidn, d.nama AS penulis, f.nama AS fakultas
FROM   sdm.publikasi p
JOIN   sdm.dosen d ON d.nidn = p.nidn
JOIN   sdm.fakultas f ON f.kode = d.fakultas_kode
ORDER  BY p.id
```

✅ Cek: **950 baris**, ada kolom `kuartil_scopus`, `kolaborasi_internasional`, `fakultas`.

#### Dataset 4 — "Penerimaan (Keuangan)" · sistem **Keuangan** · untuk IKU 9

```sql
SELECT tahun, triwulan, sumber, kategori, mitra, jumlah
FROM   pendapatan_rinci
ORDER  BY tahun, triwulan
```

✅ Cek: **72 baris**.

### 2B. Dataset dari Excel (menu **Data**)

File ada di folder `uji/file-contoh/`. Cara umum:

1. Buka **Data** → klik **Unggah CSV / Excel** → pilih file.
2. Bila file punya beberapa sheet, pilih di **Lembar Kerja (Sheet)**.
3. Di **Simpan ke**, pilih **Dataset baru** dan isi namanya.
4. Klik **Simpan Dataset**.

> **Data tahun berikutnya: simpan sebagai arsip.** Tahun depan, unggah file baru (mis. `tracer-study-2026.xlsx`) dengan
> **Simpan ke: Tambah data ke dataset yang ada** → pilih dataset yang sama → **Kolom periode** (mis. `tahun_lulus`).
> Data tahun lama tetap tersimpan; baris dengan periode yang sama di file menggantikan yang lama, jadi tidak dobel bila
> terunggah dua kali. Grafik cukup diganti saringan tahunnya, atau dibuat grafik tren antar tahun.
> Pilih **Ganti isi dataset yang ada** hanya bila memang ingin menghapus seluruh isi lama.

| No | File | Sheet | Nama dataset | ✅ Baris |
|---|---|---|---|---|
| 5 | `tracer-study-2025.xlsx` | Responden | Tracer Study (CDC) | 214 |
| 6 | `prestasi-mahasiswa-2025.xlsx` | Prestasi | Prestasi Mahasiswa (Kemahasiswaan) | 130 |
| 7 | `rekognisi-dosen-2025.xlsx` | Rekognisi | Rekognisi Dosen (LPPM) | 95 |
| 8 | `luaran-kerja-sama-2025.xlsx` | Luaran | Luaran Kerja Sama (KKS) | 48 |
| 9 | `kegiatan-sdgs-2025.xlsx` | Kegiatan SDGs | Kegiatan SDGs (LPM) | 73 |
| 10 | `keterlibatan-kebijakan-2025.xlsx` | Keterlibatan | Keterlibatan Kebijakan (SDM) | 14 |
| 11 | `zona-integritas-2025.xlsx` | Usulan ZI | Usulan Zona Integritas (SPI) | 6 |
| 12 | `akuntabilitas-2025.xlsx` | Opini Audit | Opini Audit (SPI) | 5 |
| 13 | `akuntabilitas-2025.xlsx` | SAKIP | Nilai SAKIP (Perencanaan) | 5 |
| 14 | `akuntabilitas-2025.xlsx` | Pelanggaran | Pelanggaran Integritas (Komite Etik) | 9 |

File `akuntabilitas-2025.xlsx` diunggah **3 kali**, setiap kali pilih sheet yang berbeda.

✅ Cek akhir Langkah 2: menu **Data** berisi 14 dataset baru — 4 berlabel **Sinkron otomatis**, 10 berlabel
**Unggahan file**.

---

## Langkah 3 — Menu **Pembuat Grafik**: hitung angka & atur tampilan

### 3.1 Buat folder

Di panel **Folder** (kiri) → **Folder baru** → ketik `IKU` → **Buat**. Lalu klik folder **IKU** supaya semua grafik
baru langsung tersimpan di sana.

### 3.2 Cara membuat satu grafik

Klik **Buat Grafik Baru**, lalu isi form dari atas ke bawah:

| Bagian form | Yang diisi |
|---|---|
| **1. Pilih Template** | Kartu Angka / Batang / Garis / Donut / Daftar Progres / Tabel |
| **2. Pilih Data** | **Dataset**, **Kategori** (untuk grafik berkategori), **Cara menghitung**, dan kolom **Nilai** |
| **3. Saring & Urutkan** | **Filter kolom** + **Nilai filter**, Urutan, Tampilkan maks. |
| **4. Beri Judul** | **Judul grafik**, Deskripsi, **Simpan di folder** = IKU |
| **5. Atur Tampilan** | Ikon, warna, satuan, format persen + pembanding, dll. |

Cocokkan angka **Pratinjau** dengan kolom ✅ di tabel bawah, lalu **Simpan Grafik**.

Istilah di tabel:
- **Banyak baris** = Cara menghitung *Banyak baris (hitung data)* → *Semua baris*
- **Unik `kolom`** = *Banyak nilai berbeda (unik)* → pilih kolomnya
- **Rumus** = *Rumus sendiri (tulis rumus)*. Ketik rumusnya, atau klik tombol nama kolom dan operasinya
- **Persen ÷ X** = di Atur Tampilan: *Tampilkan sebagai* **Persen**, *Grafik pembanding* **X**

### 3.3 Daftar grafik IKU

#### IKU 1 — dataset **AEE per Jenjang (SIAKAD)** + **Referensi IKU (bawaan Datains)**

Kartu 1a–1c dan tabel 1e memakai *Gabungkan dengan dataset lain* (langkah 2. Pilih Data): **Referensi IKU**,
kolom pencocok `jenjang` ↔ `jenjang`, *Hanya baris dengan* `kode_iku` = **IKU 1**. Rumus tingkat pencapaian: `lulus_tepat_waktu / mahasiswa_aktif * 100 / aee_ideal * 100`.

| Kode | Judul | Template | Data / Cara menghitung | Atur Tampilan | ✅ Hasil |
|---|---|---|---|---|---|
| 1a | Rata-rata AEE | Kartu Angka | gabung Referensi IKU · Rumus tingkat pencapaian | *Rata-rata nilai semua kategori*, kategori `jenjang`, satuan `%`, desimal 2, bar progres | **35,58** |
| 1b | Jenjang Terbaik | Kartu Angka | sama dengan 1a | *Nilai tertinggi*, kategori `jenjang`, satuan `%`, desimal 2 | **D3** (55,10%) |
| 1c | Perlu Perhatian | Kartu Angka | sama dengan 1a | *Nilai terendah*, kategori `jenjang`, satuan `%`, desimal 2 | **S2** (6,45%) |
| 1d | Periode Update | Kartu Angka | dataset Referensi IKU saja · *Banyak baris* · saring `kode_iku` = IKU 1 | *Nilai tertinggi*, kategori `periode_update`, nilai kategori dimatikan | **Tahunan** |
| 1e | Indikator Kinerja Utama 1 | Tabel Rincian | gabung Referensi IKU | kolom di bawah | 3 baris |

Kolom tabel 1e (Teks + isi kolom ditulis pada kolom bertanda ✎):

| Judul kolom | Isi |
|---|---|
| Sasaran | `sasaran` |
| Indikator Kinerja Utama | `indikator` |
| Uraian Penjelasan | `uraian_penjelasan` |
| Jumlah Kuantitatif | `lulus_tepat_waktu` |
| Jumlah/Persentase ✎ | `AEE Realisasi = ({lulus_tepat_waktu} ÷ {mahasiswa_aktif}) × 100% = {= lulus_tepat_waktu / mahasiswa_aktif * 100}%` |
| Sumber Data | `sumber_data` |
| Keterangan Lanjut ✎ | `AEE Ideal = {aee_ideal}%, Tingkat Pencapaian = ({= lulus_tepat_waktu / mahasiswa_aktif * 100}% ÷ {aee_ideal}%) × 100% = {= lulus_tepat_waktu / mahasiswa_aktif * 100 / aee_ideal * 100}%` |
| Terakhir Diupdate | `periode_update` |

✅ Baris D3: Jumlah/Persentase *AEE Realisasi = (6 ÷ 33) × 100% = 18,18%*; Keterangan *… = 55,1%*.
S1: 11,3% → 45,18%. S2: 3,23% → 6,45%.

#### IKU 2 — dataset **Tracer Study (CDC)** + **Referensi IKU (bawaan Datains)**

Lulusan "siap" = Bekerja, Melanjutkan Studi, atau Berwirausaha. Periode berjalan: lulusan **2024**; pembanding: lulusan **2023**.
Rumus capaian: `COUNT(status <> "Belum Bekerja") / COUNT() * 100`.

Kartu bantu (disimpan di folder, **tidak** ditempel di halaman — dipakai sebagai *Grafik pembanding*):

| Kode | Judul | Template | Cara menghitung | Saring | ✅ Hasil |
|---|---|---|---|---|---|
| 2p1 | Capaian IKU 2 (2023) | Kartu Angka | Rumus capaian | `tahun_lulus` = 2023 | **81,37** |
| 2p2 | Total Lulusan (2024) | Kartu Angka | Banyak baris | `tahun_lulus` = 2024 | **214** |
| 2p3 | Lanjutan Studi (2023) | Kartu Angka | Rumus `COUNT(status = "Melanjutkan Studi")` | `tahun_lulus` = 2023 | **22** |

Kartu halaman (semua Saring `tahun_lulus` = 2024):

| Kode | Judul | Cara menghitung | Atur Tampilan | ✅ Tampil |
|---|---|---|---|---|
| 2a | Capaian IKU 2 | Rumus capaian | satuan `%`, desimal 1, bar progres, pembanding **2p1**, badge `{selisih}%`, keterangan `Target Pencapaian Keseluruhan` | **83,2 %**, badge **+1,8%** |
| 2b | Lulusan Bekerja | Rumus `COUNT(status = "Bekerja")` | pembanding **2p2**, tren Naik, keterangan `{persen}% · Pencapaian periode ini` | **143**, "66,82% · …" |
| 2c | Lanjutan Studi | Rumus `COUNT(status = "Melanjutkan Studi")` | pembanding **2p3**, tren Otomatis, keterangan `{selisih} mhs · Diterima jenjang lebih tinggi` | **18**, "−4 mhs · …" |
| 2d | Berwirausaha | Rumus `COUNT(status = "Berwirausaha")` | keterangan `Aktif · Pendiri/freelancer aktif` | **17** |

Tabel 2e/2f/2g — template **Tabel Rincian**, dataset **Referensi IKU**, Saring `kelompok` = `IKU 2 D3` / `IKU 2 S1` / `IKU 2 S2`,
*Dataset untuk rumus {# …}* = **Tracer study**. Gaya garis hijau, nomor otomatis, Baris total *Tulis sendiri*.

| Judul kolom | Isi | Baris total |
|---|---|---|
| Indikator | `status` | `Total IKU 2 {jenjang}` |
| Kriteria | `kriteria` | *(kosong)* |
| Jumlah Capaian ✎ | `{# COUNT(jenjang = @jenjang DAN status = @status DAN kriteria = @kriteria DAN tahun_lulus = 2024)}` | `{# COUNT(jenjang = @jenjang DAN status <> "Belum Bekerja" DAN tahun_lulus = 2024)}` |
| Total Lulusan D3 ✎ | `{# COUNT(jenjang = @jenjang DAN tahun_lulus = 2024)}` | sama dengan isi |
| Persentase ✎ | `{# COUNT(jenjang = @jenjang DAN status = @status DAN kriteria = @kriteria DAN tahun_lulus = 2024) / COUNT(jenjang = @jenjang DAN tahun_lulus = 2024) * 100}%` | `{# COUNT(jenjang = @jenjang DAN status <> "Belum Bekerja" DAN tahun_lulus = 2024) / COUNT(jenjang = @jenjang DAN tahun_lulus = 2024) * 100}%` |

✅ Total: D3 **7 / 9 = 77,78%** · S1 **162 / 193 = 83,94%** · S2 **9 / 12 = 75%**. Semua 8 kriteria tampil walau 0.

#### IKU 3 — dataset **Aktivitas MBKM (SIAKAD)**, **Prestasi**, **Jenjang Prodi (SIAKAD)** + **Referensi IKU**

Dataset tambahan (Sumber Data → SIAKAD → Tulis SQL), nama **Jenjang Prodi (SIAKAD)**:
```sql
SELECT DISTINCT jenjang FROM prodi ORDER BY jenjang
```
✅ 3 baris: D3, S1, S2.

Kartu (periode **2025**):

| Kode | Judul | Dataset | Cara menghitung | Atur Tampilan | ✅ Tampil |
|---|---|---|---|---|---|
| 3a | Capaian IKU 3 | Aktivitas MBKM, *Tumpuk dengan* **Prestasi**, saring `tahun` = 2025 | Rumus `UNIK(nim)` | Persen ÷ **Total Mahasiswa Aktif**, desimal 2, bar progres, keterangan `/ 80% Target` | **21,99%** (199 mahasiswa; 8 ikut MBKM sekaligus berprestasi, dihitung sekali) |
| 3b | Kategori Kegiatan | Referensi IKU, saring `kode_iku` = IKU 3 | Unik `kategori` | keterangan `Magang, Berdampak, Pertukaran, Riset, Prestasi` (atau `{daftar:kategori}`) | **5** |
| 3c | Jenjang Tercakup | Jenjang Prodi (SIAKAD) | Unik `jenjang` | keterangan `{daftar:jenjang}` | **3**, "D3 · S1 · S2" |
| 3d | Periode Update | Referensi IKU, saring `kode_iku` = IKU 3 | Banyak baris | *Nilai tertinggi*, kategori `periode_update`, nilai kategori dimatikan, keterangan `Sumber: MBKM & PDDikti` | **Tahunan** |

Tabel 3e–3i — template **Tabel Rincian**, dataset **Jenjang Prodi (SIAKAD)**; *Gabungkan* **Referensi IKU** `jenjang` ↔ `jenjang`,
*Hanya baris dengan* `kelompok` = (lihat bawah); *Dataset untuk rumus {# …}* = (lihat bawah). Gaya garis hijau, **nomor otomatis dimatikan**,
Baris total *Tulis sendiri*.

| Kode | Kelompok | Dataset rumus | No | Jumlah Kuantitatif | Total |
|---|---|---|---|---|---|
| 3e | IKU 3 Magang | Aktivitas MBKM | `1.{no_baris}` | `{# UNIK(nim, jenjang = @jenjang DAN kategori = @kategori DAN tahun = 2025)}` | `{# UNIK(nim, kategori = @kategori DAN tahun = 2025)}` → **57** |
| 3f | IKU 3 Berdampak | Aktivitas MBKM | `2.{no_baris}` | sama dengan 3e | sama dengan 3e |
| 3g | IKU 3 Pertukaran | Aktivitas MBKM | `3.{no_baris}` | sama dengan 3e | sama dengan 3e |
| 3h | IKU 3 Riset | Aktivitas MBKM | `4.{no_baris}` | sama dengan 3e | sama dengan 3e |
| 3i | IKU 3 Prestasi | Prestasi | `5.{no_baris}` | `{# UNIK(nim, jenjang = @jenjang DAN tahun = 2025)}` | `{# UNIK(nim, tahun = 2025)}` → **64** |

Kolom lain: Sasaran `sasaran` · Indikator Kinerja Utama `indikator` · Uraian Penjelasan `uraian_penjelasan` · Sumber Data `sumber_data` ·
Keterangan Lanjut `keterangan_lanjut` · Terakhir Diupdate `periode_update`. Baris total: kolom Uraian Penjelasan diisi `Total`.

✅ 3e: D3 2 · S1 54 · S2 1 (total 57). 3i: D3 3 · S1 60 · S2 1 (total 64).

#### IKU 4 — dataset **Rekognisi dosen 2025**, **Daftar Dosen 1** + **Referensi IKU** · periode **2025**

| Kode | Judul | Data | Cara menghitung | Atur Tampilan | ✅ Tampil |
|---|---|---|---|---|---|
| 4a | Capaian IKU 4 | Rekognisi, saring `tahun` = 2025 | Unik `nidn` | Persen ÷ **Jumlah Dosen**, desimal 0, bar progres, keterangan `Target Pencapaian Keseluruhan`, ikon `check-circle` | **28%** (27,85 dengan desimal 2) |
| 4b | Kategori Rekognisi | Referensi IKU, saring `kode_iku` = IKU 4 | Unik `kategori` | keterangan `Publikasi hingga preservasi budaya`, ikon `award` | **9** |
| 4c | Sumber Utama | Rekognisi, saring `tahun` = 2025; *Gabungkan* Referensi IKU `kategori` ↔ `kategori`, hanya `kode_iku` = IKU 4 | Unik `nidn` | *Nilai tertinggi*, kategori `label_singkat`, satuan `dosen`, keterangan `Rekognisi terbanyak`, ikon `file-earmark-text` | **Publikasi**, "17 dosen" |
| 4d | Periode Update | salin Periode Update IKU 1, saring `kode_iku` = IKU 4 | – | keterangan `Siklus pelaporan berkala`, ikon `calendar3` | **Tahunan** |

Tabel 4e — **Tabel Rincian**, dataset **Referensi IKU**, saring `kelompok` = `IKU 4 Rekognisi`; *Dataset untuk rumus {# …}* =
**Rekognisi dosen 2025**; *Tumpuk dataset rumus dengan* **Daftar Dosen 1**. Garis hijau, nomor otomatis, tanpa baris total.

| Judul kolom | Isi |
|---|---|
| Sasaran | `sasaran` |
| Indikator Kinerja Utama | `indikator` |
| Uraian Penjelasan | `uraian_penjelasan` |
| Jumlah Kuantitatif ✎ | `{# UNIK(nidn, kategori = @kategori DAN tahun = 2025)} Dosen` |
| Jumlah/Persentase ✎ | `{# UNIK(nidn, kategori = @kategori DAN tahun = 2025) / COUNT(status_aktif = "Aktif") * 100}%` |
| Sumber Data | `sumber_data` |
| Keterangan Lanjut | `keterangan_lanjut` |
| Terakhir Diupdate | `periode_update` |

✅ Publikasi 17 Dosen · 10,76% · Karya rujukan 3 · 1,9% · Studi kasus 4 · 2,53% · Laporan penelitian 4 · 2,53% · Produk 4 · 2,53% ·
Invensi 6 · 3,8% · Seni 3 · 1,9% · Desain 5 · 3,16% · Preservasi 5 · 3,16%.

#### IKU 5 — dataset **Luaran kerja sama 2025** + **Referensi IKU** · periode **2025** (semua kartu saring `tahun` = 2025)

| Kode | Judul | Cara menghitung | Atur Tampilan | ✅ Tampil |
|---|---|---|---|---|
| 5a | Capaian IKU 5 | Banyak baris | Persen ÷ **Jumlah Dosen**, desimal 2, bar progres, keterangan `Target Pencapaian Keseluruhan`, ikon `bar-chart-line` | **15,82%** |
| 5b | Total Luaran | Banyak baris | keterangan `Dari seluruh kategori kolaborasi`, ikon `archive` | **25** |
| 5c | Mitra Aktif | Unik `jenis_mitra` | keterangan `{daftar:jenis_mitra}`, ikon `people` | **5** |
| 5d | Periode Update | salin Periode Update IKU 1, saring `kode_iku` = IKU 5 | keterangan `Siklus pelaporan berkala`, ikon `calendar3` | **Tahunan** |

Tabel 5e — **Tabel Rincian**, dataset **Referensi IKU**, saring `kelompok` = `IKU 5 Luaran`; *Dataset untuk rumus {# …}* =
**Luaran kerja sama 2025**. Garis hijau, nomor otomatis, Baris total *Tulis sendiri*.

| Judul kolom | Isi | Baris total |
|---|---|---|
| Jenis Luaran IKU 5 | `indikator` | `Total Luaran` |
| Jumlah (Judul/Produk) ✎ | `{# COUNT(jenis_luaran = @kategori DAN tahun = 2025)} {satuan}` | `{total} luaran` |

✅ 20 baris (jurnal 1 artikel, buku 2 buku, …, pertunjukan 3 pertunjukan), total **25 luaran**.

#### IKU 6 — dataset **Publikasi Dosen (SIMPEG)** + **Referensi IKU** · semua kartu saring `tahun` = 2025

Singkatan rumus (ketik lengkap di Pembuat Grafik):
- **BER** = `kuartil_scopus <> "Tidak terindeks Scopus" ATAU jenis = "Prosiding Internasional Bereputasi"`
- **R6** = `COUNT(kuartil_scopus = "Q1") * 1 + COUNT(kuartil_scopus = "Q2") * 0.75 + COUNT(kuartil_scopus = "Q3") * 0.5 + COUNT(kuartil_scopus = "Q4") * 0.25 + COUNT(jenis = "Prosiding Internasional Bereputasi") * 0.25`
- **KOLAB** = `COUNT((BER) DAN kolaborasi_internasional = "Ya")`

| Kode | Judul | Rumus | Atur Tampilan | ✅ Tampil |
|---|---|---|---|---|
| 6p | Kolaborasi Internasional (kartu bantu) | KOLAB | – | **13** |
| 6a | Capaian IKU 6 | R6 `+` KOLAB `* 0.25` | Persen ÷ **Jumlah Dosen**, desimal 2, bar progres, keterangan `Tingkat Capaian · 80% Target` | **12,50%** |
| 6b | Total Publikasi | `COUNT(BER)` | keterangan `Artikel jurnal dan prosiding terindeks`, ikon `file-earmark-text` | **27** |
| 6c | Total Nilai Bobot | R6 | desimal 2, keterangan `Nilai dasar sebelum bonus kolaborasi`, ikon `speedometer2` | **16,50** |
| 6d | Bonus Kolaborasi | KOLAB `* 0.25` | desimal 2, pembanding **6p**, keterangan `Dari {pembanding} Kolaborasi Internasional`, ikon `globe` | **3,25**, "Dari 13 …" |

Tabel 6e — **Tabel Rincian**, dataset **Referensi IKU**, saring `kelompok` = `IKU 6 Publikasi`; *Dataset untuk rumus {# …}* =
**Publikasi Dosen (SIMPEG)**. Garis hijau, nomor otomatis, Baris total *Tulis sendiri*.

| Judul kolom | Isi | Baris total |
|---|---|---|
| Jenis Publikasi Bereputasi Internasional | `indikator` | `Total` |
| Jumlah ✎ | `{# COUNT(@!syarat DAN tahun = 2025)}` | `{total}` |
| Bobot ✎ | `{=2 bobot}` | *(kosong)* |
| Nilai Bobot ✎ | `{#2 COUNT(@!syarat DAN tahun = 2025) * @bobot}` | `{total:2}` |
| Jumlah Kolaborasi Internasional ✎ | `{# COUNT(@!syarat DAN tahun = 2025 DAN kolaborasi_internasional = "Ya")}` | `{total}` |
| Nilai Bonus (0,25 × Jumlah Kolaborasi) ✎ | `{#2 COUNT(@!syarat DAN tahun = 2025 DAN kolaborasi_internasional = "Ya") * @bonus_kolaborasi}` | `{total:2}` |

✅ Q1 6 · 1,00 · 6,00 · 2 · 0,50 / Q2 9 · 0,75 · 6,75 · 5 · 1,25 / Q3 3 · 0,50 · 1,50 · 2 · 0,50 / Q4 2 · 0,25 · 0,50 · 1 · 0,25 /
Prosiding 7 · 0,25 · 1,75 · 3 · 0,75 / **Total 27 · 16,50 · 13 · 3,25**.

#### IKU 7 — dataset **Kegiatan sdgs 2025** + **Referensi IKU** · semua saring `tahun` = 2025

| Kode | Judul | Data / Cara menghitung | Atur Tampilan | ✅ Tampil |
|---|---|---|---|---|
| 7p | Target SDG (kartu bantu) | Referensi IKU, saring `kelompok` = IKU 7 · Jumlah total → `target` | – | **5** |
| 7a | Capaian IKU 7 | Unik `sdg` | Persen ÷ **7p**, desimal 0, bar progres, keterangan `Target Pencapaian Keseluruhan`, ikon `bar-chart-line` | **100%** |
| 7b | Total SDGs | Unik `sdg` | keterangan `3 Wajib · 2 Pilihan`, ikon `globe` | **5** |
| 7c | Total Kegiatan | Banyak baris | keterangan `Seluruh program SDGs terintegrasi kurikulum`, ikon `card-checklist` | **73** |
| 7d | Periode Update | salin Periode Update IKU 1, saring `kode_iku` = IKU 7 | keterangan `Siklus pelaporan berkala`, ikon `calendar3` | **Tahunan** |

Tabel 7e — **Tabel Rincian**, dataset **Referensi IKU**, saring `kelompok` = `IKU 7 SDG`; *Dataset untuk rumus {# …}* = **Kegiatan sdgs 2025**.
Garis hijau, nomor otomatis, tanpa baris total; *Sembunyikan baris yang angkanya 0 di kolom* = **Jumlah Kegiatan**.

| Judul kolom | Isi |
|---|---|
| SDGs | `indikator` |
| Contoh Program/Kegiatan yang Diakui | `uraian_penjelasan` |
| Jumlah Kegiatan ✎ | `{# COUNT(sdg = @kategori DAN tahun = 2025)}` |

✅ SDG 1 = 12 · SDG 4 = 25 · SDG 17 = 18 · SDG 3 = 10 · SDG 8 = 8 (SDG lain tidak tampil karena 0).

#### IKU 8 — dataset **Keterlibatan kebijakan 2025** · semua saring `tahun` = 2025

| Kode | Judul | Cara menghitung | Atur Tampilan | ✅ Tampil |
|---|---|---|---|---|
| 8a | Capaian IKU 8 | Unik `nidn` | Persen ÷ **Jumlah Dosen**, desimal 2, bar progres, keterangan `Target Pencapaian Keseluruhan`, ikon `check-circle` | **8,86%** |
| 8b | Total SDM Terlibat | Unik `nidn` | keterangan `Dosen dan peneliti aktif`, ikon `people` | **14** |
| 8c | Tingkat Kebijakan | Unik `tingkat_kebijakan` | keterangan `{daftar:tingkat_kebijakan}`, ikon `building` | **3**, "Daerah · Industri · Nasional" |
| 8d | Periode Update | salin Periode Update IKU 1, saring `kode_iku` = IKU 8 | keterangan `Siklus pelaporan berkala`, ikon `calendar3` | **Tahunan** |

Tabel 8e — **Tabel Rincian**, dataset **Keterlibatan kebijakan 2025**, saring `tahun` = 2025. Garis hijau, nomor otomatis.
Kolom: Nama SDM `nama` · NIDN/NIP `nidn` · Jabatan `jabatan` · Bentuk Keterlibatan `bentuk_keterlibatan` ·
Tingkat Kebijakan `tingkat_kebijakan` · Nama Kebijakan/Kegiatan `nama_kebijakan` · Instansi Mitra `instansi_mitra`. ✅ 14 baris.

#### IKU 9 — dataset **Penerimaan (Keuangan)** · semua: Saring `tahun` = 2025

| Kode | Judul | Template | Cara menghitung | Atur Tampilan | ✅ Hasil |
|---|---|---|---|---|---|
| 9a | Pendapatan Non-UKT | Kartu Angka | Rumus `SUM(jumlah, kategori <> "UKT")` | satuan `Rp`, ikon `cash-coin` | **1.372.551.658** |
| 9b | Porsi Pendapatan Non-UKT | Kartu Angka | Rumus `SUM(jumlah, kategori <> "UKT") / SUM(jumlah) * 100` | satuan `%`, desimal 2 | **0,88** |
| 9c | Non-UKT per Kategori | Daftar Progres | Kategori `kategori` · Rumus `SUM(jumlah, kategori <> "UKT")` | *Persentase dari total* | 3 kategori (UKT = 0) |
| 9d | Rincian Sumber Pendapatan | Tabel | Kategori `sumber` · Jumlah total → `jumlah` · Urutan besar ke kecil | – | 9 sumber |

#### IKU 10 — dataset **Usulan Zona Integritas (SPI)**

| Kode | Judul | Template | Cara menghitung | Saring | ✅ Hasil |
|---|---|---|---|---|---|
| 10a | Unit Ditetapkan ZI | Kartu Angka | Banyak baris | `status_pengajuan` = Ditetapkan | **2** |
| 10b | Total Unit Mengusulkan | Kartu Angka | Banyak baris | – | **6** |
| 10c | Usulan WBK | Kartu Angka | Rumus `COUNT(jenis_usulan = "WBK")` | – | **5** |
| 10d | Usulan WBBM | Kartu Angka | Rumus `COUNT(jenis_usulan = "WBBM")` | – | **1** |

#### IKU 11 — dataset **Opini Audit**, **Nilai SAKIP**, **Pelanggaran Integritas**

| Kode | Judul | Dataset | Template | Cara menghitung | Atur Tampilan | ✅ Hasil |
|---|---|---|---|---|---|---|
| 11a | Tahun dengan Opini WTP | Opini Audit | Kartu Angka | Rumus `COUNT(opini = "WTP")` | satuan `dari 5 tahun`, ikon `patch-check-fill` | **4** |
| 11b | Nilai SAKIP Terakhir | Nilai SAKIP | Kartu Angka | Terbesar (MAX) → `nilai_sakip` | desimal 1, ikon `clipboard-check` | **85,1** |
| 11c | Tren Nilai SAKIP | Nilai SAKIP | Garis | Kategori `tahun` · Jumlah total → `nilai_sakip` | – | 74,1 → 85,1 |
| 11d | Pelanggaran Selesai Ditangani | Pelanggaran | Kartu Angka | Rumus `COUNT(status_tindak_lanjut = "Selesai")` | satuan `dari 9 laporan`, ikon `shield-check` | **5** |

✅ Cek akhir Langkah 3: folder **IKU** berisi **43 grafik** (1a sampai 11d).

---

## Langkah 4 — Menu **Halaman Dashboard**: tempel ke halaman

### 4.1 Gerakan dasar di editor halaman

| Mau apa | Caranya |
|---|---|
| Buka halaman | **Halaman Dashboard** → klik halaman di daftar |
| Hapus blok lama | Klik bloknya → di bilah hitam di atas blok klik ikon **tempat sampah** → konfirmasi |
| Tempel grafik/kartu | Panel kiri tab **Dari Folder** → pilih folder **IKU** → **klik** kartu (masuk di akhir/setelah blok terpilih) atau **seret** ke posisi yang diinginkan |
| Atur lebar & ukuran | Klik blok → tab **Tampilan** → **Lebar** (1/4, 1/3, 1/2, …) dan **Ukuran** (Kecil–Sangat besar) |
| Pindah urutan | Seret blok, atau klik panah ↑ ↓ di bilah hitam |
| Tabel dari dataset | Tab **Blok** → kategori *Tabel & Daftar* → **Tabel · Standar** → **Edit isi** → **Sumber data: Dari dataset** → pilih dataset → atur kolom → **Simpan Blok** |
| Judul pemisah | Tab **Blok** → *Judul & Teks* → **Judul Bagian** → Edit isi |

Semua perubahan tersimpan otomatis. Klik **Buka halaman ↗** untuk melihat hasilnya.

### 4.2 Yang dipasang per halaman

Untuk setiap halaman: **hapus Kartu Statistik lama** (angka ketikan), lalu tempel kartu/grafik dari folder IKU.
Tabel definisi (kolom *Sasaran*, *Uraian Penjelasan*) boleh tetap sebagai teks — tetapi **hapus kolom angkanya**
(*Jumlah Kuantitatif*, *Jumlah/Persentase*, isi "n", "N", "….%") lewat **Edit isi** → kolom → ikon tempat sampah,
karena angkanya sekarang ada di grafik.

| Halaman | Hapus | Tempel dari folder IKU (lebar) | Tabel dari dataset |
|---|---|---|---|
| `/indikator-kinerja-utama/iku-1` | 4 kartu lama | 1a (1/3), 1b (1/3), 1c (penuh) | – |
| `…/iku-2` | 4 kartu lama, 3 tabel per jenjang | 2a, 2b, 2c, 2d (1/4); 2e, 2f, 2g (1/3) | – |
| `…/iku-3` | 4 kartu lama | 3a, 3d (1/4); 3b (1/3); 3c (1/2); 3e (1/3) | – |
| `…/iku-4` | 4 kartu lama | 4a (1/3), 4b (2/3) | Rekognisi Dosen: nama, fakultas, kategori, judul_karya, tahun |
| `…/iku-5` | 4 kartu lama, tabel 20 jenis luaran | 5a, 5b, 5c (1/3); 5d (penuh) | – |
| `…/iku-6` | 4 kartu lama, tabel bobot | 6c, 6a, 6b (1/3); 6d (penuh) | – |
| `…/iku-7` | 4 kartu lama, tabel SDGs | 7a, 7b (1/4); 7d (1/2); 7c (penuh) | – |
| `…/iku-8` | 4 kartu lama, tabel SDM | 8a (1/3), 8b (2/3) | Keterlibatan Kebijakan: nama, nidn, jabatan, bentuk_keterlibatan, tingkat_kebijakan, nama_kebijakan, instansi_mitra |
| `…/iku-9` | 4 kartu lama, tabel pendapatan | 9a, 9b (1/2); 9c (1/3); 9d (2/3) | – |
| `…/iku-10` | 4 kartu lama, tabel usulan | 10a, 10b, 10c, 10d (1/4) | Usulan Zona Integritas: unit, jenis_usulan, tahun, status_pengajuan (format **Badge**), nomor_surat |
| `…/iku-11` | 4 kartu lama, 3 tabel | 11a, 11b, 11d (1/3); 11c (penuh) | 3 tabel: Opini Audit, Nilai SAKIP, Pelanggaran Integritas (pasang di bawah Judul Bagian masing-masing) |

### 4.3 Halaman ringkasan `/indikator-kinerja-utama`

Tidak perlu grafik baru — cukup tempel ulang kartu capaian setiap IKU.

1. Hapus 4 kartu lama (Talenta 76%, Inovasi 61%, …) dan tabel **Status Capaian IKU** yang diketik.
2. Tambah 4 **Judul Bagian** dan tempel kartu di bawahnya (lebar **1/3**):

| Judul Bagian | Kartu |
|---|---|
| Talenta | 1a, 2a, 3a |
| Inovasi | 4a, 5a, 6c |
| Dampak | 7a, 8a |
| Tata Kelola | 9b, 10a, 11b |

> Kartu yang sama boleh dipasang di dua halaman (halaman IKU-nya dan halaman ringkasan); angkanya tetap dari
> satu sumber.

✅ Cek akhir: buka setiap halaman IKU lewat **Lihat Dashboard**. Tidak ada lagi angka contoh (87,7%, "n", "….%");
setiap kartu dan grafik punya ikon ⓘ yang menjelaskan asal angkanya.

---

## Bila hasil tidak sesuai

| Gejala | Penyebab umum |
|---|---|
| Kartu menampilkan 0 | *Jumlah/Rata-rata* dipakai pada kolom **teks** (kolomnya tampil redup berlabel "teks") |
| Persen terlalu besar/kecil | Grafik pembanding salah pilih — cek kalimat "Angka grafik ini (…) dibagi …" di kotak *Cara angka ini dihitung* |
| "Rumus: Kolom … tidak ada di dataset ini" | Nama kolom diketik berbeda — klik tombol nama kolom di editor rumus |
| Tahun lain ikut terhitung | **Filter kolom** `tahun` belum diisi |
| Angka tidak berubah setelah data diperbarui | Excel diunggah sebagai **Dataset baru**, bukan ke dataset yang sama (**Tambah data ke dataset yang ada** atau **Ganti isi**) |
| Data jadi dobel setelah unggah ulang | Mode arsip dipakai **tanpa** Kolom periode — hapus dataset lalu unggah ulang dengan Kolom periode diisi |
| "Koneksi ditolak" | Sistemnya belum menyala (cek `docker ps`) |
| Excel ditolak | Pakai .xlsx (bukan .xls), maksimal 5.000 baris |
