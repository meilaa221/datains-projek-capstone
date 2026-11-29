# Menyambung ke Database Tim (Neon)

Isi dashboard Datains (grafik, halaman, menu, dataset, akun) disimpan di satu database PostgreSQL bersama di
[Neon](https://neon.tech). Siapa pun yang BE-nya tersambung ke database ini melihat isi yang sama, jadi grafik yang
dibuat satu orang langsung muncul di laptop yang lain. Tidak perlu `npm run db:up` atau impor apa pun.

```
Laptop A:  FE → BE ─┐
                    ├──► PostgreSQL di Neon (isi sama untuk semua)
Laptop B:  FE → BE ─┘
```

## Yang perlu disiapkan

- [Node.js 22](https://nodejs.org) dan [Git](https://git-scm.com)
- **Nilai rahasia dari pemilik database**, dikirim lewat chat pribadi (bukan grup, bukan GitHub):
  `DATABASE_URL`, `SUMBER_DATA_SECRET`, `ADMIN_SESSION_SECRET`, `ADMIN_PASSWORD_HASH`
- Akun login panel admin (username + password) dari pemilik database

Docker Desktop **tidak** wajib. Docker hanya diperlukan untuk `npm run db:ekspor`/`db:impor` atau lab data uji.

## Langkah 1: Ambil kode

```bash
mkdir datains
cd datains
git clone https://github.com/Capstone-Datains-UNISA/BE.git
git clone https://github.com/Capstone-Datains-UNISA/FE.git
```

Pindah ke branch yang dipakai tim (tanyakan ke tim; saat ini `meila-be` di repo BE dan `meila-fe` di repo FE):

```bash
cd BE && git checkout meila-be && cd ..
cd FE && git checkout meila-fe && cd ..
```

Sudah punya repo-nya? Cukup `git pull` di masing-masing folder.

## Langkah 2: Buat `BE/.env.local`

Buat file baru `BE/.env.local` (file ini tidak ikut ke GitHub) dengan isi berikut, lalu ganti nilai `<...>` dengan
yang dikirim pemilik database:

```env
DATABASE_URL=<URL Neon dari pemilik database>
PORT=4000

ADMIN_LOGIN_PATH=masuk-admin
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=<dari pemilik database>
ADMIN_SESSION_SECRET=<dari pemilik database>
SUMBER_DATA_SECRET=<dari pemilik database>

# Wajib di laptop selain milik pemilik sumber data (lihat "Penting" di bawah)
SINKRON_TERJADWAL=off
```

Bentuk `DATABASE_URL` Neon:
`postgresql://neondb_owner:<password>@ep-....ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require`

## Langkah 3: Buat `FE/.env.local`

```env
BE_URL=http://localhost:4000
ADMIN_LOGIN_PATH=masuk-admin
```

`ADMIN_LOGIN_PATH` harus sama dengan yang di `BE/.env.local`.

## Langkah 4: Pasang dan jalankan

Terminal 1 (BE):

```bash
cd BE
npm install
npm run dev
```

Cek di browser: http://localhost:4000/api/sehat harus membalas `{"ok":true}`.

Terminal 2 (FE):

```bash
cd FE
npm install
npm run dev
```

## Langkah 5: Buka dan login

- Dashboard: http://localhost:3000
- Panel admin: http://localhost:3000/masuk-admin (login dengan akun dari pemilik database)

Grafik, halaman, dan menu tim sudah ada.

## Penting

1. **Perubahan berlaku untuk semua orang.** Menghapus grafik di laptopmu berarti menghapusnya untuk seluruh tim.
   Sebelum perubahan besar, buat cadangan: `npm run db:ekspor` (butuh Docker Desktop menyala).
2. **`SINKRON_TERJADWAL=off`.** Penjadwal sinkronisasi cukup menyala di satu laptop. Sumber data yang alamatnya
   `localhost` (mis. lab data uji) hanya ada di laptop pemiliknya; bila disinkron dari laptop lain akan gagal dan
   statusnya berubah menjadi "Gangguan" untuk semua orang. Karena alasan yang sama, jangan tekan **Sinkron** pada
   sumber data seperti itu dari laptopmu.
3. **`SUMBER_DATA_SECRET` harus sama persis** dengan pemilik database, agar password sumber data bisa dibuka.
4. **Migrasi database.** Jangan menjalankan `npm run db:migrate` langsung ke database tim. Ubah skema di database
   lokal dulu, push migrasinya, lalu satu orang menjalankan `npm run db:deploy` ke Neon setelah tim setuju.
   Setelah `git pull` yang membawa migrasi baru, BE bisa galat sampai migrasinya diterapkan.
5. **Rahasiakan `.env.local`.** Jangan di-commit, jangan dibagikan di grup, jangan ditempel di chat AI atau screenshot.
6. **Neon gratis "tidur" saat tidak dipakai.** Request pertama setelah lama diam bisa lambat beberapa detik; itu wajar.

## Pemecahan masalah

| Gejala | Penyebab dan solusi |
|---|---|
| `DATABASE_URL belum diatur` | File `BE/.env.local` belum dibuat atau salah nama (harus `.env.local`, bukan `.env.local.txt`) |
| `password authentication failed` | Password di `DATABASE_URL` salah atau sudah di-reset; minta URL terbaru ke pemilik database |
| `Can't reach database server` | Tidak ada internet, atau URL salah salin (periksa bagian `?sslmode=require`) |
| Halaman FE galat / `fetch failed` | BE belum menyala, atau `BE_URL` di `FE/.env.local` salah |
| Halaman login 404 | Buka `/masuk-admin`; `ADMIN_LOGIN_PATH` di FE dan BE harus sama |
| Login berhasil lalu langsung keluar | `ADMIN_SESSION_SECRET` berbeda dengan pemilik database |
| "Password tersimpan tidak bisa dibuka" di Sumber Data | `SUMBER_DATA_SECRET` berbeda dengan pemilik database |
| Peringatan `SECURITY WARNING: The SSL modes...` | Hanya pemberitahuan library `pg`; aman diabaikan |

## Kembali ke database lokal sendiri

Ganti `DATABASE_URL` di `BE/.env.local` dengan database Docker lokal, lalu ikuti langkah di [README](../README.md):

```env
DATABASE_URL=postgresql://datains:datains_dev@localhost:5433/datains
```

Isi database tim bisa disalin ke lokal dengan `npm run db:ekspor` (saat tersambung ke Neon), lalu ganti URL ke lokal,
`npm run db:up`, dan `npm run db:impor`.
