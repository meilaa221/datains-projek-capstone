# Datains — Backend (BE)

Backend dashboard data kampus Datains: REST API ([Hono](https://hono.dev) di Node.js + TypeScript), database
PostgreSQL milik Datains (Prisma), konektor sumber data (Neo Feeder PDDikti, MySQL/MariaDB, PostgreSQL, SQL Server,
Oracle, REST API, CSV/Excel), dan penjadwal sinkronisasi ETL. Datains hanya **membaca** sistem sumber lalu menyalin
datanya ke database sendiri.

Tampilan dashboard dan panel admin ada di repo **[FE](https://github.com/Capstone-Datains-UNISA/FE)** (Next.js).

```
Browser ──► FE (Next.js, port 3000) ──► BE (REST API, port 4000) ──► PostgreSQL Datains
                                                  └──► sistem sumber kampus (hanya baca)
```

Browser hanya berbicara dengan FE. FE memanggil BE dari sisi server dengan token sesi login
(`Authorization: Bearer ...`), jadi di produksi BE tidak perlu dibuka ke luar.

- Menjalankan di laptop untuk mencoba/mengembangkan: lihat panduan di bawah.
- Memasang di server kampus (produksi, Docker, FE + BE sekaligus): lihat [docs/INSTALASI.md](docs/INSTALASI.md).

## Menjalankan di laptop

### 1. Yang perlu dipasang

- [Node.js 22](https://nodejs.org)
- [Git](https://git-scm.com)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) — untuk database PostgreSQL milik Datains

### 2. Ambil kode kedua repo

```bash
mkdir datains && cd datains
git clone https://github.com/Capstone-Datains-UNISA/BE.git
git clone https://github.com/Capstone-Datains-UNISA/FE.git
cd BE
```

### 3. Buat file `.env.local`

File ini berisi rahasia, jadi **tidak ikut ke GitHub**. Buat sendiri di folder `BE` dengan isi:

```env
DATABASE_URL=postgresql://datains:datains_dev@localhost:5433/datains
PORT=4000

# Samakan dengan ADMIN_LOGIN_PATH di FE (agar alamat itu tidak terpakai oleh halaman dashboard)
ADMIN_LOGIN_PATH=masuk-admin
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=isi-dari-langkah-5
ADMIN_SESSION_SECRET=isi-nilai-acak
SUMBER_DATA_SECRET=isi-nilai-acak
```

`DATABASE_URL` di atas sudah sesuai dengan `docker-compose.yml`, tidak perlu diubah.

### 4. Pasang dependensi

```bash
npm install
```

### 5. Isi nilai rahasia di `.env.local`

```bash
# Jalankan 2 kali: hasil pertama untuk ADMIN_SESSION_SECRET, hasil kedua untuk SUMBER_DATA_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"

# Hasilnya untuk ADMIN_PASSWORD_HASH (ganti dengan password pilihan sendiri)
node scripts/hash-admin-password.mjs "password-pilihan-sendiri"
```

> Jangan mengganti `SUMBER_DATA_SECRET` setelah menambahkan sumber data — password sumber data yang tersimpan
> tidak akan bisa dibuka dan harus dimasukkan ulang.

### 6. Nyalakan BE

```bash
npm run db:up        # nyalakan PostgreSQL Datains (Docker, port 5433)
npm run db:deploy    # buat tabel-tabel Datains
npm run dev          # jalankan BE di http://localhost:4000
```

Cek dengan membuka http://localhost:4000/api/sehat (balasannya `{"ok":true,"database":"terhubung",…}`; status 503 bila database tidak bisa dihubungi).

**Opsional:** `npm run db:seed` mengisi contoh menu, halaman, dan grafik beserta data contohnya.

Lalu nyalakan FE di terminal lain (lihat README repo FE) dan buka **http://localhost:3000/masuk-admin**.
Login dengan `admin` dan password dari langkah 5.

> Folder `uji/` dan perintah `npm run uji:*` adalah lab data uji (sistem kampus tiruan). **Tidak perlu dijalankan**
> bila sudah punya data sendiri. Panduannya ada di [uji/README.md](uji/README.md).

## Perintah yang sering dipakai

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Jalankan BE di http://localhost:4000 (memuat ulang otomatis saat kode berubah) |
| `npm run build` lalu `npm start` | Bangun ke `dist/` lalu jalankan versi produksi |
| `npm run typecheck` | Periksa tipe TypeScript |
| `npm run db:up` | Nyalakan database PostgreSQL Datains |
| `npm run db:deploy` | Terapkan migrasi database |
| `npm run db:migrate` | Buat migrasi baru setelah mengubah `prisma/schema.prisma` |
| `npm run db:studio` | Lihat isi database lewat browser |
| `npm run db:seed` | Isi contoh menu, halaman, dan grafik |
| `npm run db:ekspor` | Simpan isi database (`DATABASE_URL`) ke file `cadangan/*.dump` |
| `npm run db:impor` | Timpa isi database (`DATABASE_URL`) dengan file `.dump` terbaru, atau `npm run db:impor -- <file>` |

## Berbagi isi database dengan tim

Grafik, halaman, menu, dataset, dan akun yang dibuat di panel admin tersimpan di database, bukan di Git. Untuk
memakainya di laptop lain ada dua cara. Keduanya hanya butuh Docker Desktop menyala (PostgreSQL tidak perlu dipasang).

**Kirim file** (sekali-sekali menyamakan isi):

```bash
npm run db:ekspor                                   # laptop asal → cadangan/datains-<waktu>-pg16.dump
npm run db:impor -- cadangan/datains-...-pg16.dump  # laptop tujuan (setelah npm run db:up), menimpa isinya
```

**Satu database cloud bersama** (Neon/Supabase, isi selalu sama):

1. Buat project di [neon.tech](https://neon.tech) (region Singapore), salin *connection string* tanpa pooling.
2. Di laptop yang punya isi terbaru: `npm run db:ekspor` (selagi `DATABASE_URL` masih lokal).
3. Ganti `DATABASE_URL` di `.env.local` dengan URL Neon, lalu `npm run db:impor`.
4. Anggota tim memakai `DATABASE_URL` yang sama. Penjadwal sinkronisasi cukup menyala di satu laptop;
   yang lain menambahkan `SINKRON_TERJADWAL=off`. Panduan lengkap untuk anggota tim:
   [docs/MENYAMBUNG-DATABASE-TIM.md](docs/MENYAMBUNG-DATABASE-TIM.md).

Di kedua cara, `SUMBER_DATA_SECRET` harus sama dengan laptop asal (agar password sumber data bisa dibuka).
File `.dump` dan URL database berisi data pribadi/password: bagikan lewat jalur pribadi, jangan di-commit.

## Struktur kode

| Folder | Isi |
|---|---|
| `src/index.ts` | Titik masuk: menyalakan server HTTP dan penjadwal sinkronisasi (tiap menit; matikan dengan `SINKRON_TERJADWAL=off`) |
| `src/app.ts` | Aplikasi Hono: middleware konteks (token & IP pengunjung), penanganan galat akses |
| `src/rute/` | Endpoint: `publik.ts` (`/api/publik/*`), `auth.ts` (`/api/auth/*`), `admin.ts` (`/api/admin/*`), `cron.ts` |
| `src/layanan/` | Logika tiap fitur panel admin (validasi, hak akses, pencatatan log aktivitas) |
| `src/lib/` | Akses database, sesi login, grafik, blok halaman, konektor & sinkronisasi sumber data |
| `src/shared/` | Tipe dan konstanta yang juga dipakai FE |
| `prisma/` | Skema, migrasi, dan seed database |

## Ringkasan API

| Endpoint | Akses | Fungsi |
|---|---|---|
| `GET /api/sehat` | publik | Cek BE & database siap (200) atau database mati (503); untuk healthcheck Docker/monitoring |
| `GET /api/publik/halaman?path=`, `/menu`, `/pengaturan`, `/dosen/:nidn` | publik | Data halaman dashboard |
| `GET /api/publik/cari?q=` | publik | Pencarian halaman, menu, dan grafik untuk kotak Cari di dashboard (min. 2 huruf, maks. 12 hasil) |
| `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/sesi` | — | Login (menghasilkan token sesi), logout, sesi aktif |
| `/api/admin/*` | token sesi | Beranda, data, impor, grafik & folder, halaman & blok, menu, pengaturan, pengguna, log, sumber data |
| `GET /api/cron/sinkron` | `CRON_SECRET` | Sinkronisasi untuk cron eksternal |
| `/api/admin/asisten`, `/asisten/tanya`, `/asisten/terapkan` | Superadmin, Editor | Asisten Datains (lihat di bawah) |
| `POST /api/admin/asisten/uji-sql` | Superadmin | Jalankan query saran asisten di sistem sumber (hanya baca) |

Hak akses mengikuti peran: **Superadmin** (semua), **Editor** (menyusun dashboard), **Pimpinan** (hanya melihat).
Permintaan tanpa token dibalas 401, peran yang tidak berhak dibalas 403.

### Lapisan keamanan

Setiap request melewati beberapa lapisan berurutan; bila satu lapisan bobol, lapisan berikutnya masih menahan.

| # | Lapisan | Di mana | Melindungi dari |
|---|---|---|---|
| 1 | Alamat login rahasia (`ADMIN_LOGIN_PATH`); semua `/superadmin/*` dibalas 404 tanpa sesi | FE `src/proxy.ts` | Orang luar menemukan panel admin |
| 2 | Header keamanan + Content-Security-Policy, `X-Frame-Options`, HSTS (produksi) | FE `next.config.ts` | Skrip sisipan (XSS), clickjacking, kebocoran referrer |
| 3 | Cookie sesi `httpOnly`, `SameSite=Strict`, awalan `__Host-` di produksi; halaman admin `no-store` & `noindex` | FE `src/lib/admin-session.ts` | Pencurian cookie lewat skrip, CSRF, cache bersama |
| 4 | **Kunci internal FE → BE** (`INTERNAL_API_KEY`, header `X-Datains-Kunci`) | BE `src/lib/kunci-internal.ts` | Pemanggilan API langsung bila port backend terbuka |
| 5 | Batas jumlah request per IP per menit: publik 300, login 20, admin 600 (balasan 429) | BE `src/lib/batas-request.ts` | Banjir request, pemindaian |
| 6 | Batas percobaan login: 5 gagal per (IP, username), 20 per IP, 30 per username dari IP mana pun, dalam 15 menit | BE `src/lib/batas-login.ts` | Tebak kata sandi, termasuk dari banyak IP |
| 7 | Kata sandi di-hash scrypt; perbandingan waktu-konstan; hash tiruan untuk username yang tidak ada | BE `src/lib/admin-session.ts` | Kebocoran database, tebakan lewat waktu respons |
| 8 | Aturan kata sandi: min. 10 karakter, huruf + angka, bukan nama email / kata umum | BE & FE `shared/pengguna.ts` | Kata sandi lemah |
| 9 | **Token sesi bisa dicabut**: logout mencabut token; mengganti kata sandi atau menonaktifkan akun mematikan semua token lama | BE `src/lib/auth.ts`, `src/lib/sesi-dicabut.ts` | Token curian dipakai terus |
| 10 | Peran diperiksa di setiap endpoint admin (Superadmin / Editor / Pimpinan); akses ditolak dicatat di log | BE `src/lib/auth.ts` | Naik hak akses |
| 11 | Batas ukuran body 16 MB; validasi isian di setiap layanan | BE `src/app.ts`, `src/layanan/*` | Unggahan raksasa, data rusak |
| 12 | Log Aktivitas: login berhasil/gagal/diblokir dan setiap perubahan data | BE `src/lib/audit.ts` | Jejak audit & investigasi |
| 13 | Kredensial sumber data dienkripsi (`SUMBER_DATA_SECRET`); akun sumber dianjurkan hanya-baca | BE `src/lib/sumber-data/` | Kebocoran kata sandi database kampus |

Catatan: hitungan batas request/login dan daftar token yang dicabut disimpan di memori proses (berlaku per instance
backend, kosong lagi saat backend dimulai ulang). Token tetap mati setelah kata sandi diganti atau akun dinonaktifkan.

### Daftar periksa produksi

- [ ] Isi `ADMIN_SESSION_SECRET`, `SUMBER_DATA_SECRET`, dan `INTERNAL_API_KEY` dengan nilai acak berbeda (32 byte), mis. `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`.
- [ ] Pakai HTTPS lewat reverse proxy (Nginx/Caddy) di depan frontend; cookie `__Host-` hanya berfungsi di HTTPS. Atur `TRUSTED_PROXY_COUNT` sesuai jumlah proxy agar IP asli pengunjung terbaca.
- [ ] Hanya port frontend yang dibuka ke luar; port backend (4000) dan database tidak dipublikasikan (sudah begitu di `docker-compose.prod.yml`).
- [ ] `ADMIN_LOGIN_PATH` sulit ditebak dan tidak dibagikan ke publik; ganti kata sandi akun superadmin cadangan dari bawaan.
- [ ] Akun database untuk sumber data memakai hak hanya-baca.
- [ ] Cadangkan database secara berkala (`npm run db:ekspor`) dan simpan di tempat aman.

### Lainnya

- Request yang gagal di server (5xx) atau lebih lambat dari 2 detik dicatat di log container (`[datains] GET /api/… → 500 (… ms)`).
- Backend berhenti dengan rapi saat menerima `SIGTERM`/`SIGINT` (menunggu request berjalan, menutup koneksi database).

## Asisten Datains

Menu **Asisten Datains** di panel admin menerima permintaan dalam bahasa sehari-hari, mis. *"grafik batang
perbandingan jumlah mahasiswa dan dosen per fakultas"*, lalu:

1. mencari dataset & kolom yang cocok (dataset berbeda digabung per kategori menjadi dataset baru),
2. memeriksa kualitas datanya (kolom kosong, NIM/NIDN ganda, penulisan tidak seragam, nilai janggal, data lama),
3. menampilkan pratinjau grafik, langkah membuatnya sendiri, dan query SQL untuk sistem sumbernya,
4. menyimpan dataset/grafik hanya setelah admin menekan **Simpan**.

Kode ada di `src/lib/asisten/` (`rencana.ts` memahami kalimat, `bangun.ts` menyusun grafik, `screening.ts`,
`sql.ts`, `llm.ts`) dan `src/layanan/asisten.ts`.

**Mesin.** Bawaannya aturan (gratis, tanpa internet, hasil pasti). Model AI bisa dipasang lewat `AI_URL`, `AI_MODEL`,
`AI_KEY` (format OpenAI-compatible, contoh di `.env.example`). Model hanya dipakai untuk *memahami* kalimat dan
memilih dataset/kolom; angka, validasi, SQL, dan pemeriksaan data tetap dihitung kode, dan pilihan model yang tidak
ada di katalog ditolak. Yang dikirim ke model: nama dataset, nama kolom, dan contoh nilai kategori (bukan isi baris).
Bila model gagal, asisten otomatis memakai aturan bawaan. Untuk Ollama, naikkan panjang konteks (mis.
`OLLAMA_CONTEXT_LENGTH=16384`) karena katalog dataset dikirim di setiap pertanyaan.

**Batasan.** Dataset gabungan berisi salinan angka saat dibuat (tidak ikut sinkron). Urutan kategori tahun mengikuti
urutan baris dataset; asisten memberi tahu bila tidak berurutan.

## Pemecahan masalah

| Gejala | Penyebab umum |
|---|---|
| `npm install` gagal karena `DATABASE_URL` | File `.env.local` belum dibuat (langkah 3) |
| `Can't reach database server at localhost:5433` | Docker Desktop belum menyala, atau `npm run db:up` belum dijalankan |
| "Username atau password salah" saat uji koneksi | Akun database sumber salah atau belum diberi hak baca |
| "Password tersimpan tidak bisa dibuka" | `SUMBER_DATA_SECRET` berubah; masukkan ulang password sumber data |
