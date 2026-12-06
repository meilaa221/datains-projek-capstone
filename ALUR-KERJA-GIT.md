# Alur Kerja Git & CI/CD — Datains

Repositori ini menggunakan **3 branch utama** (tidak ada branch `production` terpisah; `main` langsung menjadi branch produksi):

```text
Developer BE:  feature/login-api ──┐
                                   ├──► PR ke develop (CI otomatis BE / FE)
Developer FE:  feature/login-ui  ──┘
                                             │
                                             ▼ PR develop -> staging (CI penuh + Uji Integrasi FE & BE)
                                         [staging] ──► Deploy otomatis ke server staging
                                             │
                                             │  (Anda uji integrasi FE <-> BE di server staging)
                                             ▼ PR staging -> main (WAJIB ACC @meilaa221)
                                          [main]   ──► Deploy ke server VM (WAJIB ACC di GitHub Actions)
```

---

## 1. Peran Setiap Branch

| Branch | Fungsi | Cara Masuk | Otomatisasi |
|---|---|---|---|
| `feature/*` | Pengembangan fitur harian BE/FE (contoh: `feature/login-api`, `feature/login-ui`) | Dibuat dari `develop` | — |
| `develop` | Integrasi harian hasil kerja tim BE dan FE | Pull Request dari `feature/*` | CI cek `BE` / `FE` sesuai folder berubah + `CI Gate` |
| `staging` | Lingkungan pengujian integrasi FE + BE sebelum rilis | Pull Request dari `develop` | CI penuh (`BE` + `FE` + `Uji Integrasi FE + BE`) + deploy ke server staging |
| `main` | **Produksi (live)** | Pull Request dari `staging` (**wajib ACC `@meilaa221`**) | CI penuh + deploy ke VM live (**menunggu klik ACC** di Environment `production`) |

---

## 2. Alur Harian Developer

### Developer BE (contoh: `feature/login-api`)

```bash
git checkout develop
git pull origin develop
git checkout -b feature/login-api

# ... kerjakan perubahan di folder BE/ ...

npm --prefix BE run typecheck
npm --prefix BE run build
git add BE/
git commit -m "feat(be): tambah endpoint login API"
git push -u origin feature/login-api
```

Buka **Pull Request** di GitHub: `feature/login-api` → `develop`. GitHub Actions otomatis menjalankan **Uji Backend (BE)** dan **CI Gate**.

### Developer FE (contoh: `feature/login-ui`)

```bash
git checkout develop
git pull origin develop
git checkout -b feature/login-ui

# ... kerjakan perubahan di folder FE/ ...

cd FE && npx next typegen && npm run typecheck && npm run lint && cd ..
git add FE/
git commit -m "feat(fe): tambah tampilan halaman login"
git push -u origin feature/login-ui
```

Buka **Pull Request** di GitHub: `feature/login-ui` → `develop`. GitHub Actions otomatis menjalankan **Uji Frontend (FE)** dan **CI Gate**.

### Promosi ke Staging (`develop` → `staging`)

Setelah fitur BE dan FE tergabung di `develop`:
1. Buat Pull Request di GitHub: **`develop` → `staging`**.
2. GitHub Actions otomatis menjalankan pengujian penuh (`Uji Backend`, `Uji Frontend`, dan `Uji Integrasi FE + BE`).
3. Setelah hijau dan di-merge ke `staging`, workflow **Deploy ke Staging** otomatis memperbarui server staging.
4. Uji integrasi FE dengan BE langsung di server staging.

### Promosi ke Produksi (`staging` → `main`)

Jika pengujian di server staging berhasil:
1. Buat Pull Request di GitHub: **`staging` → `main`**.
2. PR hanya bisa di-merge setelah **CI Gate** hijau dan mendapat **ACC (Approve) dari `@meilaa221`**.
3. Setelah di-merge ke `main`, workflow **Deploy ke Production (main)** berjalan dan **berhenti menunggu ACC Anda** di tab **Actions → Review deployments → Approve and deploy**.

---

## 3. Pengaturan 1 Kali di GitHub (Agar ACC Wajib Aktif)

Pengaturan proteksi branch dan approval deployment disimpan di sisi GitHub, jadi perlu diaktifkan sekali di halaman **Settings** repositori:

### A. Aktifkan ACC sebelum Deploy ke Server Live (`main`)
1. Buka **Settings → Environments → New environment** → beri nama **`production`**.
2. Centang **Required reviewers**, tambahkan akun **`meilaa221`**.
3. *(Disarankan)* Di bagian **Deployment branches and tags**, pilih **Selected branches and tags** → tambahkan `main`.
4. Klik **Save protection rules**.

### B. Siapkan Environment `staging`
1. Buka **Settings → Environments → New environment** → beri nama **`staging`**.
2. Di **Environment secrets**, tambahkan:
   - `STAGING_VM_HOST` — IP/hostname server staging
   - `STAGING_VM_USER` — user SSH server staging
   - `STAGING_VM_PASSWORD` — password SSH server staging
   - `STAGING_URL` *(opsional)* — URL staging (mis. `https://staging.domain.ac.id`) untuk cek otomatis HTTP 200 setelah deploy
3. Di server staging, pasang skrip `deploy-staging.sh` sebagai `/opt/datains-staging/deploy-staging.sh` (`chmod +x`) dan siapkan `/opt/datains-staging/env.staging`.

### C. Proteksi Branch (`Settings → Branches → Add branch protection rule`)
Buat 3 aturan:

1. **Branch `main`** *(ketat — wajib ACC Anda)*:
   - Centang **Require a pull request before merging** → **Require approvals: 1** + **Require review from Code Owners** (`@meilaa221`).
   - Centang **Require status checks to pass before merging** → pilih **`CI Gate`**.
   - Centang **Do not allow bypassing the above settings** *(opsional, atau biarkan admin bisa darurat)*.
   - Jangan centang allow force push / deletion.

2. **Branch `staging`**:
   - Centang **Require a pull request before merging** → **Require approvals: 1**.
   - Centang **Require status checks to pass before merging** → pilih **`CI Gate`**.

3. **Branch `develop`**:
   - Centang **Require a pull request before merging** → **Require approvals: 1** *(atau 0 jika cukup CI hijau)*.
   - Centang **Require status checks to pass before merging** → pilih **`CI Gate`**.
