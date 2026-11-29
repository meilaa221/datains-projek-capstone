// REST API tiruan bergaya SINTA (publikasi & penulis) untuk lab uji Datains.
// Autentikasi: header "X-API-Key: <API_KEY>" atau "Authorization: Bearer <API_KEY>".
// Jalankan: node uji/mock/api.mjs  (atau lewat docker-compose.uji.yml)
import http from "node:http";
import { DOSEN, PUBLIKASI, fakultasByKode, prodiByKode } from "../data/kampus.mjs";

const PORT = Number(process.env.PORT ?? 3010);
const API_KEY = process.env.API_KEY ?? "uji-rahasia-123";

const dosenByNidn = Object.fromEntries(DOSEN.map((dosen) => [dosen.nidn, dosen]));
const afiliasi = (kode) => ({ prodi: prodiByKode[kode].nama, fakultas: fakultasByKode[prodiByKode[kode].fakultas].nama });

const PENULIS = DOSEN.map((dosen, index) => {
  const milik = PUBLIKASI.filter((pub) => pub.nidn === dosen.nidn);
  const sitasi = milik.reduce((total, pub) => total + pub.sitasi, 0);
  return {
    id: index + 1,
    nidn: dosen.nidn,
    nama: dosen.nama,
    afiliasi: afiliasi(dosen.prodi_kode),
    skor: { sinta: milik.length * 37 + sitasi * 3, h_index_scopus: Math.min(milik.length, Math.floor(Math.sqrt(sitasi))) },
    jumlah_publikasi: milik.length,
  };
});

const PUBLIKASI_API = PUBLIKASI.map((pub) => ({
  id: pub.id,
  judul: pub.judul,
  tahun: pub.tahun,
  jenis: pub.jenis,
  peringkat_sinta: pub.peringkat_sinta,
  kuartil_scopus: pub.kuartil_scopus,
  sitasi: pub.sitasi,
  kolaborasi_internasional: pub.kolaborasi_internasional,
  penulis: { nidn: pub.nidn, nama: dosenByNidn[pub.nidn].nama, ...afiliasi(dosenByNidn[pub.nidn].prodi_kode) },
}));

function halaman(rows, url, ukuranBawaan) {
  const ukuran = Math.min(100, Number(url.searchParams.get("per_page")) || ukuranBawaan);
  const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
  return {
    meta: { page, per_page: ukuran, total: rows.length, total_pages: Math.ceil(rows.length / ukuran) },
    data: { items: rows.slice((page - 1) * ukuran, page * ukuran) },
  };
}

http
  .createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const kirim = (status, body) => {
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(body));
    };
    const kunci = req.headers["x-api-key"] ?? String(req.headers.authorization ?? "").replace(/^Bearer\s+/i, "");
    if (kunci !== API_KEY) return kirim(401, { error: "API key tidak valid" });

    if (url.pathname === "/" || url.pathname === "/v1") {
      return kirim(200, { status: "ok", nama: "API SINTA tiruan (lab uji Datains)", endpoint: ["/v1/penulis", "/v1/publikasi", "/v1/ringkasan"] });
    }
    if (url.pathname === "/v1/penulis") return kirim(200, halaman(PENULIS, url, 25));
    if (url.pathname === "/v1/publikasi") {
      const tahun = url.searchParams.get("tahun");
      return kirim(200, halaman(tahun ? PUBLIKASI_API.filter((pub) => String(pub.tahun) === tahun) : PUBLIKASI_API, url, 50));
    }
    if (url.pathname === "/v1/ringkasan") {
      const perJenis = Object.entries(Object.groupBy(PUBLIKASI, (pub) => pub.jenis)).map(([jenis, isi]) => ({ jenis, jumlah: isi.length }));
      const perTahun = Object.entries(Object.groupBy(PUBLIKASI, (pub) => pub.tahun)).map(([tahun, isi]) => ({ tahun: String(tahun), jumlah: isi.length }));
      return kirim(200, { total_publikasi: PUBLIKASI.length, per_jenis: perJenis, per_tahun: perTahun });
    }
    kirim(404, { error: `Endpoint ${url.pathname} tidak ada` });
  })
  .listen(PORT, () => console.log(`API SINTA tiruan berjalan di http://localhost:${PORT} (API key: ${API_KEY})`));
