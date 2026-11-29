# Tutorial Panel Admin Datains (praktik dengan Lab Uji)

Tutorial ini mengajak Anda membangun satu halaman dashboard **dari nol**: menghubungkan database kampus,
mengambil datanya, membuat grafik, menyusun halaman, sampai halaman itu tampil di menu dashboard.
Semua latihan memakai data kampus fiktif dari Lab Uji, jadi aman untuk dicoba.

**Alur kerja Datains** (urutannya sama dengan menu di sidebar):

```
1. Sumber Data  →  2. Data  →  3. Pembuat Grafik  →  4. Halaman Dashboard  →  5. Pemetaan Menu  →  Dashboard pimpinan
   (koneksi)        (dataset)      (visualisasi)          (susun halaman)           (tampil di sidebar)
```

Setiap langkah punya **✅ Cek**: hasil yang seharusnya Anda lihat. Bila berbeda, lihat bagian *Bila ada masalah* di akhir.

---

## 0. Persiapan (sekali saja)

```bash
npm run uji:up        # nyalakan database & sistem tiruan kampus
npm run dev           # nyalakan Datains
```

1. Buka `http://localhost:3000/<ADMIN_LOGIN_PATH>`. Nilai `ADMIN_LOGIN_PATH` ada di file `.env.local`.
2. Login sebagai **`superadmin@uji.test`**, kata sandi **`UjiDatains2026!`**.
   (Akun uji dibuat oleh `npx tsx uji/siapkan-datains.mts`; jalankan bila belum ada.)

✅ Cek: Beranda menampilkan **Panduan Memulai** dan sidebar berisi Sumber Data, Data, Pembuat Grafik,
Halaman Dashboard, Pemetaan Menu.

---

## 1. Isi identitas kampus — menu **Pengaturan**

1. Buka **Pengaturan**.
2. Isi **Nama Universitas**: `Universitas Nusantara Uji`, **Nama Singkat**: `UNU Datalab`, **Tahun Akademik**: `2025/2026`.
3. (Opsional) klik kotak **Logo Institusi** dan pilih file PNG/JPG logo apa saja.
4. Klik **Simpan Perubahan**.

✅ Cek: tulisan di kiri atas sidebar berubah menjadi **UNU Datalab**. Langkah 1 di Panduan Memulai (Beranda) tercentang.

---

## 2. Hubungkan database SIAKAD — menu **Sumber Data**

1. Buka **Sumber Data**, klik **Tambah Sumber Data Baru**.
2. Isi form:

   | Isian | Nilai |
   |---|---|
   | Nama Sistem | `SIAKAD` |
   | Tipe Database | `MySQL / MariaDB` |
   | Host | `127.0.0.1` |
   | Port | `3316` |
   | Nama Database | `siakad` |
   | Username | `datains_ro` |
   | Password | `BacaSaja#2026` |
   | Interval Sinkronisasi | `Harian` |

3. Klik **Uji Koneksi**, lalu **Simpan Koneksi**.

✅ Cek: muncul pesan hijau "Koneksi berhasil", lalu SIAKAD tampil di tabel dengan status **Terhubung** dan latensi (ms).

> Coba juga salah ketik password lalu Uji Koneksi → muncul "Username atau password salah". Ini memastikan
> admin kampus mendapat pesan yang jelas saat konfigurasi salah.

---

## 3. Ambil data dari SIAKAD — tombol **Atur Dataset** (tanpa SQL)

Koneksi saja belum memindahkan data. Sekarang pilih **data apa** yang diambil — cukup dengan klik.

1. Di baris SIAKAD, klik ikon **database** (Atur dataset) → **Tambah Dataset dari Query**.
2. Pastikan tab **Pilih dari tabel (tanpa SQL)** yang aktif.
3. **1. Pilih tabel** → klik **Mahasiswa**. Isi tabelnya (10 baris contoh) langsung tampil — begini cara admin
   mengetahui isi database tanpa membuka aplikasi lain.
4. **2. Bentuk data** → **Ringkasan (dihitung per kelompok)**.
5. **3. Kelompokkan per** → centang **Prodi** dan **Angkatan**.
   Karena kolom prodi berisi kode (`prodi_kode`), muncul pilihan *"Tampilkan nama dari tabel prodi"* yang sudah
   tercentang — hasilnya nama prodi, bukan kode.
6. **4. Yang dihitung** → biarkan **Banyaknya data (hitung baris)**.
7. **5. Saring data** → **Tambah saringan** → kolom **Status**, *sama dengan*, nilai pilih **AKTIF** dari daftar.
8. **Nama Dataset** sudah terisi otomatis: *Mahasiswa per Prodi & Angkatan (AKTIF)*. Ubah bila perlu.
9. Klik **Pratinjau**, lalu **Simpan & Sinkronkan**.

✅ Cek pratinjau: kolom **Prodi** berisi nama prodi (mis. *Informatika*), **Angkatan**, dan **Jumlah**.
✅ Cek setelah simpan: dataset muncul di daftar, dengan ringkasan "Tabel: Mahasiswa · Per: Prodi, Angkatan · Saringan: Status sama dengan AKTIF".

> Untuk tim IT: tab **Tulis SQL** tetap tersedia, dan **Lihat SQL yang dibuat otomatis** (setelah Pratinjau)
> menampilkan query yang dihasilkan. Query tulis seperti `DELETE` selalu ditolak — Datains hanya membaca.

---

## 4. (Cepat) Hubungkan Neo Feeder & pasang template

1. **Tambah Sumber Data Baru** → Tipe `Neo Feeder PDDikti`, Host `127.0.0.1`, Port `3003`,
   Path dikosongkan, Username `admin_feeder`, Password `FeederUji2026` → **Uji Koneksi** → **Simpan Koneksi**.
2. Klik ikon **Atur dataset** pada baris Neo Feeder → **Pasang Template** (tunggu sampai selesai).
3. Klik tautan **Buka halaman /statistik-pddikti**.

✅ Cek: halaman Statistik PDDikti tampil dengan **Total Mahasiswa 1.949**, grafik per prodi, status mahasiswa,
lulusan, dan dosen.

---

## 5. Kelola dataset — menu **Data**

1. Buka **Data**. Dataset dari langkah 3 berlabel **Sinkron otomatis** (hijau), lengkap dengan nama sumbernya.
2. Klik **Lihat Data** pada dataset dari langkah 3.
   - Barisnya terkunci karena isinya selalu mengikuti SIAKAD.
   - Ganti nama kolom **Jumlah** menjadi `Mahasiswa Aktif`, lalu klik **Simpan**.
3. Kembali ke **Data**, klik **Unggah CSV / Excel**, pilih file `uji/file-contoh/kerja-sama-2024-2025.csv`.
   - Pilih **Dataset baru**, nama `Kerja Sama Mitra`, klik **Simpan Dataset**.

✅ Cek: *Kerja Sama Mitra* berlabel **Unggahan file**, 8 baris; kolom *Nilai Kerja Sama (Rp)* terbaca sebagai nilai.

> Tiga asal dataset: **Sinkron otomatis** (dari Sumber Data), **Unggahan file** (Excel/CSV), **Diisi manual**
> (tombol Buat Dataset Baru). Hanya dua yang terakhir yang isinya bisa diedit langsung.

---

## 6. Buat grafik — menu **Pembuat Grafik**

Cara tercepat: buka dataset dari langkah 3 di menu Data, klik **Buat Grafik dari Dataset Ini**.

**Grafik A — batang:**
1. **1. Pilih Template**: Batang.
2. **2. Pilih Data**: Dataset sudah terpilih; **Kategori (sumbu X / irisan)**: `Prodi`; kolom nilai: centang `Mahasiswa Aktif`; **Cara menghitung**: Jumlah (SUM).
3. **3. Atur Tampilan**: **Urutan** besar ke kecil.
4. **4. Beri Judul**: `Mahasiswa Aktif per Program Studi` → **Simpan Grafik**.

**Grafik B — angka KPI:**
1. **Buat Grafik Baru** → template **Angka KPI**, dataset yang sama, nilai `Mahasiswa Aktif`.
2. Judul: `Total Mahasiswa Aktif` → **Simpan Grafik**.

✅ Cek: pratinjau di kanan langsung berubah saat Anda memilih. Grafik B menampilkan **905**.

---

## 7. Susun halaman — menu **Halaman Dashboard**

1. Klik **Buat Halaman Baru**. **Judul halaman**: `Akademik`, **Alamat halaman**: `/akademik`, lalu buat.
2. Di panel kiri tab **Pilih Blok**, klik (atau seret ke kanan) blok-blok berikut:
   - **Judul Halaman** → klik ikon edit pada blok, ubah judul menjadi `Akademik`, **Simpan Blok**.
   - **Grafik** → edit, **Pilih grafik**: *Total Mahasiswa Aktif* → **Simpan Blok**. Lalu klik bloknya, buka tab
     **Tampilan** di panel kiri, dan pada **Lebar blok** pilih **1/3**.
   - **Grafik** → pilih *Mahasiswa Aktif per Program Studi* → **Simpan Blok**. Lebar blok **2/3**.
   - **Tabel · Standar** → edit: **Sumber data** = Dataset, pilih *Mahasiswa Aktif per Prodi*, atur kolomnya → **Simpan Blok**.
3. Klik ikon mata / tautan alamat halaman untuk melihat hasilnya.

✅ Cek: `http://localhost:3000/akademik` menampilkan angka 905, grafik batang, dan tabel dengan tombol **Unduh**.

> Lebar blok: Penuh, 2/3, 1/2, 1/3. Blok 1/3 + 2/3 akan tampil sejajar dalam satu baris.

---

## 8. Tampilkan di sidebar dashboard — menu **Pemetaan Menu**

Halaman yang belum dimasukkan ke menu tetap bisa dibuka lewat alamatnya, tapi tidak terlihat di sidebar.

1. Buka **Pemetaan Menu**, klik **Tambah Menu Utama**.
2. Pada menu baru: **Nama menu** `Akademik`, pilih ikon, **Alamat tujuan** `/akademik`
   (daftar alamat halaman muncul saat mengetik) → **Simpan**.
3. Ulangi untuk `Statistik PDDikti` → `/statistik-pddikti` (bisa sebagai **Tambah submenu** di bawah Akademik).
4. Klik **Lihat Dashboard ↗** di bawah sidebar.

✅ Cek: menu **Akademik** tampil di sidebar dashboard publik dan membuka halaman dari langkah 7.

---

## 9. Data kampus berubah → dashboard ikut berubah

1. Tambahkan 50 mahasiswa aktif baru di SIAKAD tiruan:
   ```bash
   docker exec uji-siakad-mariadb mariadb -uroot -pUjiRoot2026 siakad -e "INSERT INTO mahasiswa (nim, nama, jenis_kelamin, prodi_kode, angkatan, status, ipk, sks_lulus, provinsi_asal, jalur_masuk) SELECT CONCAT('25UJI', LPAD(seq, 4, '0')), CONCAT('Mahasiswa Baru ', seq), 'L', '55201', 2025, 'AKTIF', 3.20, 20, 'DI Yogyakarta', 'Mandiri' FROM seq_1_to_50;"
   ```
2. Di **Sumber Data**, klik ikon **panah melingkar** (Sinkronkan sekarang) pada SIAKAD.
3. Muat ulang `http://localhost:3000/akademik`.

✅ Cek: Total Mahasiswa Aktif menjadi **955** dan batang *Informatika* bertambah 50.
Tanpa klik apa pun, hal yang sama terjadi otomatis sesuai interval sinkronisasi.

---

## 10. Akun & hak akses — menu **Pengguna**

1. Buka **Pengguna** — tiga akun uji sudah ada. Coba **Tambah Pengguna Baru** dengan peran Editor.
2. Logout, lalu login sebagai **`pimpinan@uji.test`**.

✅ Cek: sebagai Pimpinan, sidebar hanya berisi Beranda, Data, dan Bantuan; dataset hanya bisa dilihat & diunduh.

3. Login sebagai **`editor@uji.test`**: bisa membuat grafik, halaman, menu, dan unggah Excel, tetapi tidak
   bisa membuka Sumber Data, Pengguna, atau Pengaturan.

---

## 11. Jejak audit & bantuan

- **Log Aktifitas** (superadmin): semua langkah di atas tercatat — siapa, kapan, apa yang diubah, dari IP mana.
  Coba filter "Gagal" untuk melihat percobaan login salah, lalu **Ekspor Log (CSV)**.
- **Bantuan**: panduan per menu, kolom pencarian, dan tautan *Lihat panduan* di form-form penting.

---

## Latihan lanjutan

| Latihan | Petunjuk |
|---|---|
| Sebaran asal mahasiswa di blok **Peta Sebaran** | Atur Dataset SIAKAD → tabel **Mahasiswa** → kelompokkan per **Provinsi Asal** |
| Dosen per jabatan dari **SIMPEG (PostgreSQL)** | Host `127.0.0.1`, port `5442`, database `simpeg`, skema `sdm`, akun `datains_ro` / `BacaSaja#2026`; tabel **Dosen** → kelompokkan per **Jabatan Fungsional**; tambah hitungan *Banyaknya nilai berbeda* bila perlu |
| Publikasi dari **API SINTA** | Tipe REST API, URL `http://127.0.0.1:3010`, header `X-API-Key`, token `uji-rahasia-123`; dataset path `/v1/publikasi`, lokasi data `data.items`, parameter halaman `page`, kelompok `jenis` (total 950) |
| Perbarui **tabel IKU lewat Excel** | Edit blok tabel di halaman IKU → **Unduh ke Excel** → ubah angka → **Isi dari Excel/CSV** → **Simpan Blok** |
| Uji file yang ditolak | Unggah `uji/file-contoh/terlalu-besar-6000-baris.csv` dan `file-rusak.xlsx` |

## Bila ada masalah

| Gejala | Solusi |
|---|---|
| Uji koneksi "Koneksi ditolak" | Lab belum menyala: `npm run uji:up`, cek `docker ps` |
| Halaman admin error / tombol tidak bereaksi setelah update kode | Hentikan lalu jalankan ulang `npm run dev` |
| Menu Sumber Data tidak terlihat | Anda login sebagai Editor/Pimpinan; login sebagai superadmin |
| Halaman baru tidak ada di sidebar | Belum ditambahkan di **Pemetaan Menu** |
| Angka dashboard belum berubah | Klik **Sinkronkan sekarang** di Sumber Data, lalu muat ulang halaman |

Selesai berlatih: `npm run uji:hapus` (hapus akun & sumber uji dari Datains) lalu `npm run uji:down`.
