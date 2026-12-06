// Uji asap (smoke) dan integrasi otomatis BE + FE Datains.
// Dipakai di GitHub Actions CI maupun pengujian lokal.
//
// Pemakaian:
//   node scripts/uji-integrasi.mjs             (uji penuh BE + FE)
//   node scripts/uji-integrasi.mjs --be-only   (uji API BE saja)

const beOnly = process.argv.includes("--be-only");
const BE_URL = (process.env.BE_URL ?? "http://127.0.0.1:4000").replace(/\/+$/, "");
const FE_URL = (process.env.FE_URL ?? "http://127.0.0.1:3000").replace(/\/+$/, "");
const INTERNAL_API_KEY = process.env.INTERNAL_API_KEY ?? "";
const ADMIN_LOGIN_PATH = (process.env.ADMIN_LOGIN_PATH ?? "masuk-admin").replace(/^\/+/, "");
const ADMIN_USERNAME = process.env.ADMIN_USERNAME ?? "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "";

function assert(kondisi, pesan) {
  if (!kondisi) throw new Error(`GAGAL: ${pesan}`);
}

async function tungguSiap(url, label, maksDetik = 45) {
  const batas = Date.now() + maksDetik * 1000;
  let galatTerakhir = "";
  while (Date.now() < batas) {
    try {
      const res = await fetch(url, { redirect: "manual" });
      if (res.status < 500) {
        console.log(`[OK] ${label} siap (${url} -> HTTP ${res.status})`);
        return;
      }
      galatTerakhir = `HTTP ${res.status}`;
    } catch (err) {
      galatTerakhir = err instanceof Error ? err.message : String(err);
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`${label} tidak siap dalam ${maksDetik} detik (${url}): ${galatTerakhir}`);
}

function headerBe(ekstra = {}) {
  const h = { Accept: "application/json", ...ekstra };
  if (INTERNAL_API_KEY) h["X-Datains-Kunci"] = INTERNAL_API_KEY;
  return h;
}

async function ujiBackend() {
  console.log("\n=== 1. Uji Backend (API + Database + Autentikasi) ===");
  await tungguSiap(`${BE_URL}/api/sehat`, "Backend");

  // 1a. Endpoint kesehatan & koneksi PostgreSQL
  const resSehat = await fetch(`${BE_URL}/api/sehat`);
  assert(resSehat.status === 200, `GET /api/sehat harus 200, dapat ${resSehat.status}`);
  const sehat = await resSehat.json();
  assert(sehat.ok === true && sehat.database === "terhubung", `Status sehat tidak valid: ${JSON.stringify(sehat)}`);
  console.log("[OK] GET /api/sehat -> database terhubung");

  // 1b. Kunci internal FE -> BE (jika aktif)
  if (INTERNAL_API_KEY) {
    const resTanpaKunci = await fetch(`${BE_URL}/api/publik/pengaturan`);
    assert(resTanpaKunci.status === 404, `Request tanpa X-Datains-Kunci harus 404, dapat ${resTanpaKunci.status}`);
    console.log("[OK] Keamanan X-Datains-Kunci menolak request tanpa kunci (404)");
  }

  // 1c. Endpoint publik dapat diakses dengan kunci internal
  const resPengaturan = await fetch(`${BE_URL}/api/publik/pengaturan`, { headers: headerBe() });
  assert(resPengaturan.status === 200, `GET /api/publik/pengaturan harus 200, dapat ${resPengaturan.status}`);
  const resMenu = await fetch(`${BE_URL}/api/publik/menu`, { headers: headerBe() });
  assert(resMenu.status === 200, `GET /api/publik/menu harus 200, dapat ${resMenu.status}`);
  console.log("[OK] Endpoint publik (/pengaturan, /menu) merespons 200");

  // 1d. Login gagal dengan kata sandi salah
  const resGagal = await fetch(`${BE_URL}/api/auth/login`, {
    method: "POST",
    headers: headerBe({ "Content-Type": "application/json" }),
    body: JSON.stringify({ username: ADMIN_USERNAME, password: `invalid-${Date.now()}` }),
  });
  assert(resGagal.status === 200, `POST /api/auth/login (gagal) harus 200 JSON, dapat ${resGagal.status}`);
  const bodyGagal = await resGagal.json();
  assert(typeof bodyGagal.error === "string" && !bodyGagal.token, `Login sandi salah seharusnya ditolak: ${JSON.stringify(bodyGagal)}`);
  console.log("[OK] POST /api/auth/login menolak kata sandi salah");

  // 1e. Login berhasil, cek sesi, dan logout (cabut token)
  if (!ADMIN_PASSWORD) {
    console.log("[SKIP] ADMIN_PASSWORD tidak diset; melewati uji login berhasil.");
    return null;
  }

  const resLogin = await fetch(`${BE_URL}/api/auth/login`, {
    method: "POST",
    headers: headerBe({ "Content-Type": "application/json" }),
    body: JSON.stringify({ username: ADMIN_USERNAME, password: ADMIN_PASSWORD }),
  });
  assert(resLogin.status === 200, `POST /api/auth/login harus 200, dapat ${resLogin.status}`);
  const bodyLogin = await resLogin.json();
  assert(typeof bodyLogin.token === "string" && bodyLogin.token.length > 20, `Token login tidak diterima: ${JSON.stringify(bodyLogin)}`);
  console.log("[OK] POST /api/auth/login berhasil menerbitkan token sesi");

  const resSesi = await fetch(`${BE_URL}/api/auth/sesi`, {
    headers: headerBe({ Authorization: `Bearer ${bodyLogin.token}` }),
  });
  assert(resSesi.status === 200, `GET /api/auth/sesi harus 200, dapat ${resSesi.status}`);
  const sesi = await resSesi.json();
  assert(sesi && sesi.peran === "SUPERADMIN", `Sesi login tidak sesuai: ${JSON.stringify(sesi)}`);
  console.log(`[OK] GET /api/auth/sesi terverifikasi (${sesi.nama}, peran ${sesi.peran})`);

  // Uji logout mencabut token
  const resLogout = await fetch(`${BE_URL}/api/auth/logout`, {
    method: "POST",
    headers: headerBe({ Authorization: `Bearer ${bodyLogin.token}` }),
  });
  assert(resLogout.status === 200, `POST /api/auth/logout harus 200, dapat ${resLogout.status}`);
  const resSesiSetelahLogout = await fetch(`${BE_URL}/api/auth/sesi`, {
    headers: headerBe({ Authorization: `Bearer ${bodyLogin.token}` }),
  });
  const sesiSetelahLogout = await resSesiSetelahLogout.json();
  assert(sesiSetelahLogout === null, "Token seharusnya sudah dicabut setelah logout");
  console.log("[OK] POST /api/auth/logout mencabut token sesi");

  // Login ulang untuk dipakai uji integrasi FE (jika dijalankan)
  if (beOnly) return null;
  const resLoginUlang = await fetch(`${BE_URL}/api/auth/login`, {
    method: "POST",
    headers: headerBe({ "Content-Type": "application/json" }),
    body: JSON.stringify({ username: ADMIN_USERNAME, password: ADMIN_PASSWORD }),
  });
  const bodyUlang = await resLoginUlang.json();
  assert(typeof bodyUlang.token === "string", "Login ulang untuk uji FE gagal");
  return bodyUlang.token;
}

async function ujiIntegrasiFrontend(tokenAdmin) {
  console.log("\n=== 2. Uji Integrasi Frontend <-> Backend ===");
  await tungguSiap(`${FE_URL}/`, "Frontend");

  // 2a. Halaman dashboard publik (SSR memanggil BE)
  const resBeranda = await fetch(`${FE_URL}/`);
  assert(resBeranda.status === 200, `GET ${FE_URL}/ harus 200, dapat ${resBeranda.status}`);
  const htmlBeranda = await resBeranda.text();
  assert(htmlBeranda.includes("<!DOCTYPE html") || htmlBeranda.includes("<html"), "Respons beranda bukan HTML valid");
  console.log("[OK] GET / (dashboard publik SSR terhubung ke BE) -> 200");

  // 2b. Route proxy pencarian FE -> BE (/api/cari)
  const resCari = await fetch(`${FE_URL}/api/cari?q=mahasiswa`);
  assert(resCari.status === 200, `GET /api/cari?q=mahasiswa harus 200, dapat ${resCari.status}`);
  const hasilCari = await resCari.json();
  assert(Array.isArray(hasilCari), `Respons /api/cari harus berupa array JSON: ${JSON.stringify(hasilCari)}`);
  console.log(`[OK] GET /api/cari (proxy FE -> BE) -> 200 (${hasilCari.length} hasil)`);

  // 2c. Keamanan rute panel admin tanpa sesi harus 404
  const resAdminTanpaSesi = await fetch(`${FE_URL}/superadmin`, { redirect: "manual" });
  assert(resAdminTanpaSesi.status === 404, `GET /superadmin tanpa sesi harus 404, dapat ${resAdminTanpaSesi.status}`);
  const resLoginAsli = await fetch(`${FE_URL}/superadmin/login`, { redirect: "manual" });
  assert(resLoginAsli.status === 404, `GET /superadmin/login langsung harus 404, dapat ${resLoginAsli.status}`);
  console.log("[OK] Rute /superadmin dan /superadmin/login tersembunyi (404 tanpa sesi)");

  // 2d. Halaman login di path rahasia (ADMIN_LOGIN_PATH)
  const resLoginRahasia = await fetch(`${FE_URL}/${ADMIN_LOGIN_PATH}`, { redirect: "manual" });
  assert(resLoginRahasia.status === 200, `GET /${ADMIN_LOGIN_PATH} harus 200, dapat ${resLoginRahasia.status}`);
  console.log(`[OK] GET /${ADMIN_LOGIN_PATH} (halaman login admin rahasia) -> 200`);

  // 2e. Akses panel /superadmin memakai cookie token dari BE
  if (tokenAdmin) {
    const cookie = `__Host-datains_sesi=${tokenAdmin}; admin_session=${tokenAdmin}`;
    const resPanel = await fetch(`${FE_URL}/superadmin`, {
      headers: { Cookie: cookie },
      redirect: "manual",
    });
    assert(resPanel.status === 200, `GET /superadmin dengan sesi sah harus 200, dapat ${resPanel.status}`);
    console.log("[OK] GET /superadmin dengan token sesi BE -> 200 (integrasi auth FE <-> BE lulus)");
  }
}

try {
  const token = await ujiBackend();
  if (!beOnly) await ujiIntegrasiFrontend(token);
  console.log("\nSEMUA PENGUJIAN LULUS!");
} catch (error) {
  console.error("\nPENGUJIAN GAGAL:", error instanceof Error ? error.message : error);
  process.exit(1);
}
