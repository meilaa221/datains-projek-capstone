# Datains — Frontend (FE)

Tampilan dashboard data kampus Datains: halaman dashboard publik dan panel admin, dibangun dengan
[Next.js](https://nextjs.org) (React). Semua data diambil dari REST API di repo
**[BE](https://github.com/Capstone-Datains-UNISA/BE)**.

```
Browser ──► FE (Next.js, port 3000) ──► BE (REST API, port 4000) ──► PostgreSQL Datains
```

Browser hanya berbicara dengan FE. Server Component dan Server Action di FE memanggil BE lewat `BE_URL` dengan
token sesi dari cookie login (httpOnly), jadi BE tidak perlu dibuka ke luar.

Pemasangan produksi (Docker, FE + BE sekaligus) dijalankan dari repo BE: lihat
[docs/INSTALASI.md di repo BE](https://github.com/Capstone-Datains-UNISA/BE/blob/main/docs/INSTALASI.md).

## Menjalankan di laptop

1. Siapkan dan nyalakan **BE** terlebih dahulu (ikuti README repo BE). Pastikan
   http://localhost:4000/api/sehat membalas `{"ok":true}`.
2. Di folder `FE`, buat file `.env.local` (tidak ikut ke GitHub):

   ```env
   # Alamat REST API backend
   BE_URL=http://localhost:4000
   # Alamat halaman login admin: http://localhost:3000/masuk-admin (samakan dengan BE)
   ADMIN_LOGIN_PATH=masuk-admin
   ```

3. Pasang dependensi dan nyalakan:

   ```bash
   npm install
   npm run dev
   ```

4. Buka **http://localhost:3000** untuk dashboard, dan **http://localhost:3000/masuk-admin** untuk panel admin.

## Perintah yang sering dipakai

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Jalankan FE di http://localhost:3000 |
| `npm run build` lalu `npm start` | Bangun dan jalankan versi produksi |
| `npm run lint` | Periksa kode dengan ESLint |
| `npm run typecheck` | Periksa tipe TypeScript |

## Struktur kode

| Folder | Isi |
|---|---|
| `src/app/[[...slug]]/`, `src/app/dosen/` | Halaman dashboard publik (isi halaman diatur dari panel admin) dan profil dosen. Rangka (sidebar, bilah atas, kaki) dipasang di `layout.tsx`; `loading.tsx`, `error.tsx`, `not-found.tsx` menampilkan kerangka pemuatan, galat, dan 404 di dalam rangka |
| `src/components/layout/` | Rangka dashboard publik: `DashboardFrame` (laci menu di HP), `TopNavbar` (pencarian Ctrl K, salin tautan, cetak/PDF), `StatusHalaman` (404/galat/kerangka) |
| `src/app/api/cari/` | Route pencarian untuk browser; diteruskan ke BE `/api/publik/cari` dari sisi server |
| `src/components/superadmin/bantuan/` | Panel Bantuan (dimuat saat pertama kali dibuka) dan pemutar video tutorial bergambar |
| `src/lib/bantuan/` | Isi Bantuan: `panduan.ts` (ringkasan per menu), `fitur-*.ts` (penjelasan tiap fitur), `rincian-*.ts` (contoh tabel), `topik.ts` (tanya-jawab), `adegan-*.ts` (adegan video) |
| `src/components/shared/` | Komponen bersama: `LineIcons` (ikon, per kelompok di `ikon/`), `KotakCari`, `LaciSamping` |
| `src/lib/hooks/`, `src/lib/teks.ts` | Hook & utilitas bersama: tutup popover saat klik di luar, kunci layar untuk modal/laci, pintasan Ctrl K, navigasi daftar, peringatan perubahan belum disimpan |
| `src/app/superadmin/` | Panel admin: beranda, data, grafik, halaman, menu, sumber data, pengguna, log, pengaturan |
| `src/app/superadmin/(panel)/*/actions.ts` | Server Action yang meneruskan perubahan ke BE |
| `src/app/superadmin/(panel)/asisten/`, `src/components/superadmin/asisten/` | Menu Asisten Datains (chat pembuat grafik); logikanya di BE `src/lib/asisten/` |
| `src/components/` | Komponen tampilan (layout, blok halaman, grafik, panel admin) |
| `src/lib/api.ts` | Pemanggil REST API BE (hanya di server) |
| `src/proxy.ts` | Menyembunyikan panel admin bagi pengunjung yang belum login |

## Pemecahan masalah

| Gejala | Penyebab umum |
|---|---|
| Halaman galat / `fetch failed` | BE belum menyala atau `BE_URL` salah |
| Halaman login 404 | Buka `/masuk-admin` (sesuai `ADMIN_LOGIN_PATH`), bukan `/superadmin/login` |
| Login berhasil tapi langsung keluar lagi | `ADMIN_SESSION_SECRET` di BE berubah, atau BE dan FE memakai database berbeda |
