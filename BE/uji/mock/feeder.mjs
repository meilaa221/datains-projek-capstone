// Neo Feeder PDDikti tiruan untuk lab uji Datains.
// Meniru web service Feeder: POST JSON ke /ws/live2.php, GetToken → token, lalu act Get... dengan
// filter/limit/offset. Datanya dari uji/data/kampus.mjs.
// Jalankan: node uji/mock/feeder.mjs  (atau lewat docker-compose.uji.yml)
import http from "node:http";
import { DOSEN, LULUSAN, MAHASISWA, PRODI, PT, prodiByKode } from "../data/kampus.mjs";

const PORT = Number(process.env.PORT ?? 3003);
const USERNAME = process.env.FEEDER_USERNAME ?? "admin_feeder";
const PASSWORD = process.env.FEEDER_PASSWORD ?? "FeederUji2026";
const token = new Set();

const STATUS_FEEDER = { AKTIF: ["A", "Aktif"], CUTI: ["C", "Cuti"], "NON-AKTIF": ["N", "Non-Aktif"], LULUS: ["L", "Lulus"], DO: ["D", "Dikeluarkan"], "MENGUNDURKAN DIRI": ["K", "Mengundurkan diri"] };
const JENJANG_ID = { D3: "22", S1: "30", S2: "35" };
const periode = (tahun, ganjil = true) => `${tahun}/${tahun + 1} ${ganjil ? "Ganjil" : "Genap"}`;

const prodiFeeder = (kode) => {
  const prodi = prodiByKode[kode];
  return { id_prodi: `prodi-${prodi.kode}`, kode_program_studi: prodi.kode, nama_program_studi: `${prodi.nama}`, nama_jenjang_pendidikan: prodi.jenjang };
};

const DATA = {
  GetProfilPT: () => [
    { id_perguruan_tinggi: "pt-uji", kode_perguruan_tinggi: PT.kode, nama_perguruan_tinggi: PT.nama, nama_singkat: PT.singkatan, jalan: PT.alamat, status_perguruan_tinggi: "A" },
  ],
  GetProdi: () =>
    PRODI.map((prodi) => ({
      ...prodiFeeder(prodi.kode),
      status: "A",
      id_jenjang_pendidikan: JENJANG_ID[prodi.jenjang],
    })),
  GetListMahasiswa: () =>
    MAHASISWA.map((mhs) => ({
      id_mahasiswa: mhs.id,
      id_registrasi_mahasiswa: `reg-${mhs.id}`,
      nim: mhs.nim,
      nama_mahasiswa: mhs.nama,
      jenis_kelamin: mhs.jenis_kelamin,
      ...prodiFeeder(mhs.prodi_kode),
      id_status_mahasiswa: STATUS_FEEDER[mhs.status][0],
      nama_status_mahasiswa: STATUS_FEEDER[mhs.status][1],
      id_periode: `${mhs.angkatan}1`,
      nama_periode_masuk: periode(mhs.angkatan),
      ipk: mhs.ipk.toFixed(2),
      total_sks: String(mhs.sks_lulus),
    })),
  GetListMahasiswaLulusDO: () =>
    LULUSAN.map((lulus) => ({
      id_registrasi_mahasiswa: `reg-${lulus.nim}`,
      nim: lulus.nim,
      nama_mahasiswa: lulus.nama,
      ...prodiFeeder(lulus.prodi_kode),
      id_jenis_keluar: lulus.jenis_keluar === "Lulus" ? "1" : lulus.jenis_keluar === "Dikeluarkan" ? "3" : "4",
      nama_jenis_keluar: lulus.jenis_keluar,
      tanggal_keluar: lulus.tanggal_keluar,
      id_periode_keluar: `${lulus.tahun_keluar}${Number(lulus.tanggal_keluar.slice(5, 7)) >= 8 ? 1 : 2}`,
      ipk: lulus.ipk === null ? null : lulus.ipk.toFixed(2),
    })),
  GetListDosen: () =>
    DOSEN.map((dosen) => ({
      id_dosen: `dsn-${dosen.nidn}`,
      nidn: dosen.nidn,
      nama_dosen: dosen.nama,
      jenis_kelamin: dosen.jenis_kelamin,
      id_status_aktif: dosen.status_aktif === "Aktif" ? "1" : dosen.status_aktif === "Tugas Belajar" ? "20" : "21",
      nama_status_aktif: dosen.status_aktif,
      nama_jabatan_fungsional: dosen.jabatan_fungsional,
    })),
  GetListPenugasanDosen: () =>
    DOSEN.flatMap((dosen) =>
      [2023, 2024].map((tahun) => ({
        id_registrasi_dosen: `reg-${dosen.nidn}-${tahun}`,
        nidn: dosen.nidn,
        nama_dosen: dosen.nama,
        ...prodiFeeder(dosen.prodi_kode),
        id_tahun_ajaran: String(tahun),
        nama_tahun_ajaran: `${tahun}/${tahun + 1}`,
      })),
    ),
  GetAktivitasKuliahMahasiswa: () =>
    MAHASISWA.filter((mhs) => ["AKTIF", "CUTI"].includes(mhs.status)).flatMap((mhs) =>
      ["20231", "20232", "20241"].map((semester, index) => ({
        id_registrasi_mahasiswa: `reg-${mhs.id}`,
        nim: mhs.nim,
        nama_mahasiswa: mhs.nama,
        ...prodiFeeder(mhs.prodi_kode),
        id_semester: semester,
        nama_semester: periode(Number(semester.slice(0, 4)), semester.endsWith("1")),
        nama_status_mahasiswa: mhs.status === "CUTI" && index === 2 ? "Cuti" : "Aktif",
        ips: Math.min(4, mhs.ipk + ((index % 2) - 0.5) * 0.2).toFixed(2),
        ipk: mhs.ipk.toFixed(2),
        sks_semester: mhs.status === "CUTI" && index === 2 ? "0" : "20",
        sks_total: String(Math.max(0, mhs.sks_lulus - (2 - index) * 20)),
      })),
    ),
};
const cache = new Map();
const ambilData = (act) => {
  if (!cache.has(act)) cache.set(act, DATA[act]());
  return cache.get(act);
};

/** Filter gaya Feeder: "kolom='nilai'", "kolom like '%teks%'", digabung dengan AND. */
function saring(rows, filter) {
  if (!filter?.trim()) return rows;
  const syarat = filter.split(/\s+and\s+/i).map((bagian) => {
    const sama = /^\s*(\w+)\s*=\s*'([^']*)'\s*$/.exec(bagian);
    if (sama) return (row) => String(row[sama[1]] ?? "") === sama[2];
    const mirip = /^\s*(\w+)\s+like\s+'([^']*)'\s*$/i.exec(bagian);
    if (mirip) {
      const pola = new RegExp(`^${mirip[2].replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*")}$`, "i");
      return (row) => pola.test(String(row[mirip[1]] ?? ""));
    }
    throw new Error(`Filter tidak dikenali: ${bagian}`);
  });
  return rows.filter((row) => syarat.every((cocok) => cocok(row)));
}

function balas(res, body) {
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
}

http
  .createServer((req, res) => {
    if (req.method === "GET") return balas(res, { error_code: 0, error_desc: "Neo Feeder tiruan (lab uji Datains). Gunakan POST JSON." });
    if (!["/ws/live2.php", "/ws/sandbox2.php"].includes(req.url ?? "")) {
      res.statusCode = 404;
      return res.end("Not Found");
    }
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      let p;
      try {
        p = JSON.parse(body || "{}");
      } catch {
        return balas(res, { error_code: 400, error_desc: "Body bukan JSON", data: [] });
      }
      const act = String(p.act ?? "");
      if (act === "GetToken") {
        if (p.username === USERNAME && p.password === PASSWORD) {
          const baru = `tok-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
          token.add(baru);
          return balas(res, { error_code: 0, error_desc: "", data: { token: baru } });
        }
        return balas(res, { error_code: 103, error_desc: "Username atau password salah", data: [] });
      }
      if (!token.has(p.token)) return balas(res, { error_code: 100, error_desc: "Invalid Token. Token lama atau tidak valid", data: [] });
      if (/^(Insert|Update|Delete)/.test(act)) return balas(res, { error_code: 999, error_desc: "Server uji hanya-baca: operasi tulis ditolak", data: [] });
      if (!DATA[act]) return balas(res, { error_code: 104, error_desc: `Fungsi ${act} tidak ditemukan`, data: [] });
      let rows;
      try {
        rows = saring(ambilData(act), p.filter);
      } catch (error) {
        return balas(res, { error_code: 105, error_desc: error.message, data: [] });
      }
      const offset = Number(p.offset ?? 0) || 0;
      const limit = Number(p.limit ?? 0) || rows.length;
      balas(res, { error_code: 0, error_desc: "", jumlah: rows.length, data: rows.slice(offset, offset + limit) });
    });
  })
  .listen(PORT, () => console.log(`Neo Feeder tiruan berjalan di http://localhost:${PORT}/ws/live2.php`));
