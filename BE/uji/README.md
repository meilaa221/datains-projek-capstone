# Lab Uji Datains

> **Baru pertama kali?** Ikuti [TUTORIAL.md](TUTORIAL.md): praktik langkah demi langkah dari koneksi sumber data sampai halaman tampil di dashboard.
> Lanjutan: [TUTORIAL-IKU.md](TUTORIAL-IKU.md) (12 halaman IKU) [TUTORIAL-TRIDHARMA.md](TUTORIAL-TRIDHARMA.md) (penelitian, proposal, kerja sama), dan [TUTORIAL-TATA-KELOLA.md](TUTORIAL-TATA-KELOLA.md) (keuangan, integritas, akuntabilitas).

Sistem kampus **tiruan** untuk mencoba panel admin Datains tanpa menyentuh sistem kampus sungguhan.
Semua data fiktif milik *Universitas Nusantara Uji* (5 fakultas, 12 prodi, ±1.950 mahasiswa, 178 dosen,
950 publikasi) dan konsisten di semua sistem: jumlah mahasiswa di SIAKAD sama dengan di Neo Feeder tiruan.

| Sistem tiruan | Teknologi | Isi | Profil |
|---|---|---|---|
| SIAKAD | MariaDB, port **3316** | fakultas, prodi, mahasiswa, lulusan, aktivitas_mbkm (IKU 3), view `v_mahasiswa_aktif_per_prodi` | ringan |
| SIMPEG | PostgreSQL, port **5442**, skema `sdm` (+ skema `sikerma`, `spi`) | fakultas, prodi, dosen (dengan fakultas homebase), tendik, publikasi tervalidasi (sumber IKU 6), penelitian, proposal & kuota_hibah (LPPM); `sikerma.dokumen` = dokumen MoU/MoA/IA; `spi.usulan_zi` & `spi.laporan_anjani` (Zona Integritas, Sistem Anjani) | ringan |
| Neo Feeder PDDikti | Node (tiruan), port **3003** | GetProfilPT, GetProdi, GetListMahasiswa, GetListMahasiswaLulusDO, GetListDosen, GetListPenugasanDosen, GetAktivitasKuliahMahasiswa | ringan |
| API SINTA | Node (tiruan), port **3010** | `/v1/penulis`, `/v1/publikasi` (berhalaman), `/v1/ringkasan` — hanya untuk menguji koneksi **REST API**; di lapangan IKU 6 memakai publikasi di SIMPEG | ringan |
| Keuangan | SQL Server, port **1443** | pendapatan, pendapatan_rinci (IKU 9), beasiswa, anggaran (pagu & realisasi per unit), target_pendapatan | lengkap |
| PMB | Oracle Free, port **1531** | pendaftar per tahun, prodi & jalur (daftar ulang = mahasiswa baru angkatan itu di SIAKAD) | lengkap |

## 1. Menyalakan lab

Butuh Docker Desktop. Dari folder proyek:

```bash
npm run uji:up             # profil ringan (±1 GB RAM)
npm run uji:up:lengkap     # + SQL Server & Oracle (±4 GB RAM tambahan, unduhan pertama besar)
npm run uji:siapkan        # buat akun uji + daftarkan semua sistem di atas sebagai sumber data
npm run dev                # jalankan Datains seperti biasa
```

Selesai menguji:

```bash
npm run uji:hapus          # hapus akun & sumber data uji dari Datains
npm run uji:down           # matikan lab & hapus seluruh datanya
```

## 2. Akun uji Datains

Dibuat oleh `npm run uji:siapkan`. Kata sandi semua akun: **`UjiDatains2026!`**

| Peran | Email login |
|---|---|
| Superadmin | `superadmin@uji.test` |
| Editor | `editor@uji.test` |
| Pimpinan | `pimpinan@uji.test` |

## 3. Data koneksi (untuk mengisi form Tambah Sumber Data secara manual)

`npm run uji:siapkan` sudah mendaftarkan semuanya dengan awalan **[UJI]**. Data di bawah ini untuk menguji
form **Tambah Sumber Data** sendiri. Semua database memakai akun hanya-baca **`datains_ro`** / **`BacaSaja#2026`**.

| Tipe | Host | Port | Nama database / path | Skema | Username | Password / token |
|---|---|---|---|---|---|---|
| MySQL / MariaDB | 127.0.0.1 | 3316 | `siakad` | – | datains_ro | BacaSaja#2026 |
| PostgreSQL | 127.0.0.1 | 5442 | `simpeg` | `sdm` | datains_ro | BacaSaja#2026 |
| Neo Feeder PDDikti | 127.0.0.1 | 3003 | (kosongkan) | – | admin_feeder | FeederUji2026 |
| REST API | `http://127.0.0.1:3010` | – | – | header `X-API-Key` | (kosong) | uji-rahasia-123 |
| SQL Server | 127.0.0.1 | 1443 | `keuangan` | – | datains_ro | BacaSaja#2026 |
| Oracle | 127.0.0.1 | 1531 | Service Name `FREEPDB1` | `PMB` | datains_ro | BacaSaja#2026 |

> Bila Datains sendiri dijalankan di dalam Docker, ganti host `127.0.0.1` dengan `host.docker.internal`.

## 4. Contoh query & konfigurasi dataset

**SIAKAD** – mahasiswa aktif per prodi & angkatan:
```sql
SELECT p.nama AS prodi, m.angkatan, COUNT(*) AS jumlah_mahasiswa
FROM mahasiswa m JOIN prodi p ON p.kode = m.prodi_kode
WHERE m.status = 'AKTIF'
GROUP BY p.nama, m.angkatan
```

**SIAKAD** – tracer study lulusan:
```sql
SELECT p.nama AS prodi, l.status_kerja, COUNT(*) AS jumlah, AVG(l.waktu_tunggu_bulan) AS rata_waktu_tunggu
FROM lulusan l JOIN prodi p ON p.kode = l.prodi_kode
WHERE l.jenis_keluar = 'Lulus' AND l.status_kerja IS NOT NULL
GROUP BY p.nama, l.status_kerja
```

**SIAKAD** – sebaran asal mahasiswa (cocok untuk blok Peta):
```sql
SELECT provinsi_asal AS provinsi, COUNT(*) AS jumlah FROM mahasiswa GROUP BY provinsi_asal
```

**SIMPEG** – dosen per jabatan fungsional:
```sql
SELECT jabatan_fungsional, pendidikan, COUNT(*) AS jumlah_dosen,
       SUM(CASE WHEN sertifikasi_dosen THEN 1 ELSE 0 END) AS tersertifikasi
FROM dosen GROUP BY jabatan_fungsional, pendidikan
```

**SIMPEG** – publikasi per tahun & jenis:
```sql
SELECT tahun, jenis, COUNT(*) AS jumlah, SUM(sitasi) AS sitasi FROM publikasi GROUP BY tahun, jenis
```

**Keuangan (SQL Server)** – `SELECT tahun, sumber, jumlah FROM pendapatan`

**PMB (Oracle)** – `SELECT tahun, jalur, SUM(pendaftar) AS pendaftar, SUM(diterima) AS diterima FROM pendaftar GROUP BY tahun, jalur`

**Neo Feeder** – pilih *Mahasiswa*, centang `nama_program_studi` + `nama_status_mahasiswa`. Filter contoh: `id_periode='20241'`.

**API SINTA** – Path `/v1/publikasi`, Lokasi data `data.items`, Parameter halaman `page`, centang `jenis`.
Untuk ringkasan: Path `/v1/ringkasan`, Lokasi data `per_tahun`.

## 5. File contoh untuk Unggah CSV / Excel (`uji/file-contoh/`)

| File | Untuk menguji |
|---|---|
| `tracer-study-2024.xlsx` | Excel 2 sheet (pilih sheet "Rekap Tracer 2024") |
| `akreditasi-prodi.xlsx` | Excel dengan kolom tanggal |
| `kerja-sama-2024-2025.csv` | CSV pemisah `;` dan angka gaya Indonesia (`1.250.000.000`) |
| `capaian-iku-2025.csv` | Persentase (`73,4%`) & isi tabel IKU lewat **Isi dari Excel/CSV** |
| `tracer-study-2025.xlsx` | IKU 2 — tracer study CDC survei 2025 (lulusan 2024), 1 baris = 1 lulusan (NIM sama dengan SIAKAD) |
| `tracer-study-2026.xlsx` | Survei 2026 (lulusan 2025) — uji unggah **Tambah data ke dataset yang ada** dengan Kolom periode `tahun_lulus` |
| `prestasi-mahasiswa-2025.xlsx` | IKU 3 — prestasi mahasiswa dari Bagian Kemahasiswaan |
| `rekognisi-dosen-2025.xlsx` | IKU 4 — rekognisi internasional dosen terverifikasi LPPM (NIDN sama dengan SIMPEG) |
| `luaran-kerja-sama-2025.xlsx` | IKU 5 — luaran kerja sama dari Kantor Kerja Sama |
| `kegiatan-sdgs-2025.xlsx` | IKU 7 — kegiatan per SDG |
| `keterlibatan-kebijakan-2025.xlsx` | IKU 8 — dosen terlibat penyusunan kebijakan |
| `zona-integritas-2025.xlsx` | IKU 10 — usulan WBK/WBBM per unit |
| `akuntabilitas-2025.xlsx` | IKU 11 — 3 sheet: Opini Audit, SAKIP, Pelanggaran |
| `terlalu-besar-6000-baris.csv` | Harus **ditolak** (lebih dari 5.000 baris) |
| `file-rusak.xlsx` | Harus **ditolak** dengan pesan file tidak bisa dibaca |

## 6. Daftar skenario uji

Centang setiap skenario setelah hasilnya sesuai.

**Akses & peran**
- [ ] Login `pimpinan@uji.test` → menu Sumber Data, Pengguna, Pengaturan, Log tidak tampil; membuka `/superadmin/sumber-data` langsung → 404.
- [ ] Login `editor@uji.test` → bisa unggah Excel di menu Data, tidak bisa membuka Sumber Data.
- [ ] Superadmin menonaktifkan `editor@uji.test` → sesi editor yang sedang terbuka langsung tidak berlaku.
- [ ] Login dengan kata sandi salah → muncul di Log Aktifitas sebagai "Percobaan login gagal".

**Sumber data**
- [ ] Tambah sumber MariaDB secara manual (tabel di bagian 3) → Uji Koneksi berhasil.
- [ ] Ganti password jadi salah → pesan "Username atau password salah".
- [ ] Ganti port jadi 3999 → pesan "Koneksi ditolak".
- [ ] Atur Dataset → query `DELETE FROM mahasiswa` → ditolak.
- [ ] Buat dataset dari contoh query bagian 4 → Pratinjau → Simpan & Sinkronkan → muncul di menu Data berlabel *Sinkron otomatis*.
- [ ] Sumber Neo Feeder → Atur Dataset → **Pasang Template** → buka `/statistik-pddikti`, angka total mahasiswa = 1.949.
- [ ] Sumber API SINTA → dataset publikasi per jenis (paginasi) → total 950.
- [ ] Ubah data di SIAKAD (lihat bagian 7) → klik Sinkronkan Sekarang → angka di dataset ikut berubah.
- [ ] Matikan lab (`docker stop uji-siakad-mariadb`) → Sinkronkan → status *Gangguan*, dataset tetap berisi data lama.

**Data, grafik & halaman**
- [ ] Unggah `kerja-sama-2024-2025.csv` → kolom *Nilai Kerja Sama* terbaca sebagai angka.
- [ ] Unggah `terlalu-besar-6000-baris.csv` dan `file-rusak.xlsx` → keduanya ditolak dengan pesan jelas.
- [ ] Dataset *Sinkron otomatis* → baris terkunci, nama & label kolom bisa diubah.
- [ ] Buat grafik batang dari dataset SIAKAD → pasang di halaman → tampil di dashboard.
- [ ] Editor tabel IKU → **Unduh ke Excel** → ubah angka → **Isi dari Excel/CSV** → Simpan Blok.
- [ ] Tombol **Unduh** di tabel dashboard publik menghasilkan file yang terbuka rapi di Excel.

**Sistem**
- [ ] Pengaturan → ganti nama singkat & logo → tampil di sidebar dashboard dan panel.
- [ ] Log Aktifitas → semua langkah di atas tercatat; Ekspor Log (CSV) berhasil.
- [ ] Beranda → Panduan Memulai menghitung langkah yang sudah selesai; Cek Ulang Semua berjalan.

## 7. Mengubah data uji (simulasi data kampus berubah)

```bash
# Tambah 50 mahasiswa aktif baru di Informatika
docker exec uji-siakad-mariadb mariadb -uroot -pUjiRoot2026 siakad -e "
  INSERT INTO mahasiswa (nim, nama, jenis_kelamin, prodi_kode, angkatan, status, ipk, sks_lulus, provinsi_asal, jalur_masuk)
  SELECT CONCAT('25UJI', LPAD(seq, 4, '0')), CONCAT('Mahasiswa Baru ', seq), 'L', '55201', 2025, 'AKTIF', 3.20, 20, 'DI Yogyakarta', 'Mandiri'
  FROM seq_1_to_50;"
```

Kembalikan ke data awal: `npm run uji:down` lalu `npm run uji:up`.

## 8. Mengubah isi data tiruan

Data dibangkitkan dari `uji/data/kampus.mjs` (seed tetap). Setelah mengubahnya, jalankan `npm run uji:generate`
untuk menulis ulang skrip SQL, lalu `npm run uji:down && npm run uji:up`. Neo Feeder & API tiruan langsung
membaca file tersebut saat dinyalakan ulang.
