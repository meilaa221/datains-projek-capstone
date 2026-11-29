# Panduan Instalasi Datains

Datains dipasang di **server milik kampus** (on-premise), jadi seluruh data tetap berada di jaringan kampus.
Datains hanya **membaca** sistem sumber (SIAKAD, SIMPEG, Neo Feeder, dll) lalu menyalin datanya ke database
Datains sendiri sesuai jadwal.

Datains terdiri dari dua repo yang dipasang bersama:

- **BE** (repo ini) — REST API, database PostgreSQL Datains, konektor sumber data, dan penjadwal sinkronisasi.
- **FE** — tampilan dashboard publik dan panel admin (Next.js). Hanya FE yang dibuka ke jaringan;
  BE berjalan di jaringan internal Docker dan hanya dipanggil oleh FE.

## 1. Kebutuhan server

| Komponen | Minimum |
|---|---|
| OS | Linux (Ubuntu 22.04+ disarankan) atau Windows Server dengan Docker |
| CPU / RAM | 2 vCPU / 4 GB RAM |
| Disk | 20 GB |
| Perangkat lunak | Docker Engine 24+ dan Docker Compose v2 |
| Jaringan | Server bisa menjangkau database sumber & Neo Feeder (port 3003) di jaringan kampus |

## 2. Instalasi pertama

```bash
# 1. Ambil kedua repo, berdampingan dalam satu folder
mkdir datains && cd datains
git clone https://github.com/Capstone-Datains-UNISA/BE.git
git clone https://github.com/Capstone-Datains-UNISA/FE.git

# 2. Semua perintah berikutnya dijalankan dari folder BE
cd BE
cp .env.example .env.production
```

Bila repo FE diletakkan di tempat lain, isi `FE_PATH` di `.env.production` dengan lokasinya.

Isi semua nilai di `.env.production`:

- **Nilai acak** (`POSTGRES_PASSWORD`, `ADMIN_SESSION_SECRET`, `SUMBER_DATA_SECRET`), buat dengan:
  ```bash
  docker run --rm node:22-alpine node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
  ```
- **Hash password admin cadangan** (`ADMIN_PASSWORD_HASH`):
  ```bash
  docker run --rm -v "$PWD/scripts:/s" node:22-alpine node /s/hash-admin-password.mjs "password-kuat-anda"
  ```
- **`ADMIN_LOGIN_PATH`**: alamat rahasia halaman login, misalnya `masuk-admin-7f3k`.

Lalu jalankan:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

Perintah ini membangun image BE dan FE, menyiapkan database PostgreSQL, menjalankan migrasi, menyalakan BE
(port 4000, hanya di jaringan internal Docker), lalu menyalakan FE di `http://<ip-server>:3000` (ubah lewat `APP_PORT`).

**Opsional – isi contoh halaman dashboard** (menu & halaman bawaan yang bisa disesuaikan):

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production run --rm migrate npx prisma db seed
```

## 3. Langkah setelah instalasi

1. Buka `http://<ip-server>:3000/<ADMIN_LOGIN_PATH>` dan login dengan `ADMIN_USERNAME` + password cadangan.
2. Ikuti **Panduan Memulai** di Beranda:
   1. **Pengaturan** → isi nama kampus, nama singkat, logo, dan tahun akademik.
   2. **Sumber Data** → hubungkan **Neo Feeder PDDikti** (host server Feeder, port 3003, akun Feeder).
   3. Di sumber Feeder, klik **Atur Dataset → Pasang Template** untuk membuat halaman *Statistik PDDikti*.
   4. Tambahkan database lain (SIAKAD/SIMPEG) atau **Unggah CSV/Excel** untuk data yang tidak punya database.
   5. **Pengguna** → buat akun *Editor* untuk staf dan *Pimpinan* untuk Rektor/WR.
3. Simpan akun cadangan `.env` hanya untuk pemulihan; sehari-hari gunakan akun di menu Pengguna.

## 4. Menghubungkan sumber data

| Tipe | Yang perlu disiapkan tim TI |
|---|---|
| Neo Feeder PDDikti | Akun login Feeder; port web service (bawaan 3003) bisa diakses dari server Datains |
| MySQL/MariaDB, PostgreSQL | Akun database **hanya baca** (`GRANT SELECT`) + izin firewall dari IP server Datains |
| SQL Server | Akun dengan peran `db_datareader`; port 1433 terbuka untuk server Datains |
| Oracle | Akun hanya baca; isi *Service Name* (bukan SID); port 1521 |
| REST API | URL dasar API dan token/API key bila diperlukan |
| CSV/Excel | Tidak perlu koneksi; unggah langsung dari menu Sumber Data |

Datains **tidak pernah mengubah** sistem sumber: query SQL dibatasi `SELECT` dan dijalankan di transaksi
hanya-baca (atau transaksi yang selalu dibatalkan untuk SQL Server); web service hanya dipanggil dengan operasi baca.
Password dan token disimpan terenkripsi (AES-256-GCM) memakai `SUMBER_DATA_SECRET`.

## 5. Jadwal sinkronisasi

Penjadwal bawaan berjalan di dalam aplikasi dan memeriksa setiap menit sumber mana yang sudah jatuh tempo
(5 menit / 1 jam / harian / mingguan). Tidak perlu cron tambahan.

Bila ingin memakai cron server, isi `CRON_SECRET` dan `SINKRON_TERJADWAL=off`, lalu jadwalkan (dari folder BE).
BE tidak dibuka ke luar, jadi endpoint dipanggil dari dalam container `be`:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production exec -T be wget -qO- --header "Authorization: Bearer <CRON_SECRET>" http://127.0.0.1:4000/api/cron/sinkron
```

## 6. Pembaruan versi

```bash
git pull                    # di folder BE
git -C ../FE pull           # perbarui repo FE juga
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

Migrasi database dijalankan otomatis oleh layanan `migrate` sebelum aplikasi menyala.

## 7. Cadangan (backup) & pemulihan

```bash
# Backup harian (jadwalkan dengan cron)
docker compose -f docker-compose.prod.yml --env-file .env.production exec -T db pg_dump -U datains --clean --if-exists --no-owner datains | gzip > backup-$(date +%F).sql.gz

# Pemulihan (isi database diganti dengan isi backup)
gunzip -c backup-YYYY-MM-DD.sql.gz | docker compose -f docker-compose.prod.yml --env-file .env.production exec -T db psql -q -U datains datains
```

Simpan juga salinan `.env.production` di tempat aman: tanpa `SUMBER_DATA_SECRET` yang sama, password sumber
data di backup tidak bisa dibuka.

### Memindahkan dashboard yang sudah disusun di laptop ke server

Grafik, halaman, menu, dataset, dan sumber data tidak perlu dibuat ulang. Ambil backup dari database laptop
(container `datains-postgres`), salin ke server, lalu pulihkan seperti di atas:

```bash
# Di laptop
docker exec datains-postgres pg_dump -U datains --clean --if-exists --no-owner datains | gzip > datains-laptop.sql.gz

# Di server (folder BE), setelah instalasi pertama selesai
gunzip -c datains-laptop.sql.gz | docker compose -f docker-compose.prod.yml --env-file .env.production exec -T db psql -q -U datains datains
```

Setelah dipindahkan:

- Akun Pengguna ikut pindah; akun cadangan tetap memakai `ADMIN_USERNAME` dan hash di `.env.production`.
- Pakai `SUMBER_DATA_SECRET` yang sama dengan laptop, atau masukkan ulang password tiap sumber data.
- Ubah host/port sumber data di menu **Sumber Data** bila alamatnya di server berbeda dengan di laptop
  (mis. `localhost` di laptop menjadi IP server database kampus), lalu klik **Uji Koneksi**.

## 8. HTTPS

Letakkan Datains (port FE, bawaan 3000) di belakang reverse proxy kampus (Nginx/Apache/Caddy) dengan sertifikat SSL,
dan teruskan header `X-Forwarded-For` agar alamat IP pengguna tercatat dengan benar di Log Aktifitas. FE meneruskan
IP tersebut ke BE.

## 9. Pemecahan masalah

| Gejala | Penyebab umum |
|---|---|
| Uji koneksi "Koneksi ditolak" | Firewall server sumber belum mengizinkan IP server Datains, atau port salah |
| "Username atau password salah" | Akun database/Feeder salah atau belum diberi hak akses |
| "Password tersimpan tidak bisa dibuka" | `SUMBER_DATA_SECRET` berubah; masukkan ulang password sumber data |
| Halaman login 404 | Pastikan membuka `/<ADMIN_LOGIN_PATH>`, bukan `/superadmin/login` |
| Halaman dashboard kosong / galat 500 | BE belum menyala atau migrasi gagal; cek `docker compose -f docker-compose.prod.yml --env-file .env.production ps` dan log `be`/`migrate` |
| Log aplikasi | `docker compose -f docker-compose.prod.yml --env-file .env.production logs -f be fe` |
