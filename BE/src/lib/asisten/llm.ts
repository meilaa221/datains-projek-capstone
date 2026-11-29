import { AGREGASI, CHART_TEMPLATES, URUTAN, type Agregasi, type ChartTemplate, type Urutan } from "@/lib/charts/types";
import type { DatasetKatalog } from "./katalog";
import { cariKolomDimensi, type RencanaGrafik, type SeriRencana } from "./rencana";
import { hurufBesarAwal } from "./teks";

// Colokan model AI (opsional). Model hanya diminta MEMAHAMI pertanyaan dan memilih dataset/kolom dari
// katalog; angka, validasi, SQL, dan pemeriksaan data tetap dikerjakan kode yang sama dengan mesin aturan.
//
// Diaktifkan lewat .env (format OpenAI-compatible: Ollama, Groq, Gemini, OpenAI, OpenRouter, dll.):
//   AI_URL=http://localhost:11434/v1      (Ollama)  |  https://api.groq.com/openai/v1  |  ...
//   AI_MODEL=qwen2.5:7b                    nama model di penyedia tersebut
//   AI_KEY=...                             kosongkan untuk Ollama
// Isi data (baris) tidak pernah dikirim; hanya nama dataset, nama kolom, dan beberapa contoh nilai kategori.

export const aiAktif = () => Boolean(process.env.AI_URL?.trim() && process.env.AI_MODEL?.trim());
export const namaModel = () => (aiAktif() ? process.env.AI_MODEL!.trim() : "");
const BATAS_WAKTU_MS = Number(process.env.AI_TIMEOUT_MS) || 45_000;

function ringkasKatalog(katalog: DatasetKatalog[]) {
  return katalog
    .filter((dataset) => dataset.rows.length > 0)
    .map((dataset) => {
      const kolom = dataset.kolom
        .map((column) => {
          if (column.tipe === "ukuran") return `${column.key}:angka`;
          if (column.key === dataset.kolomIdentitas) return `${column.key}:id`;
          const contoh = [...new Set(dataset.rows.slice(0, 300).map((row) => String(row[column.key] ?? "").trim()).filter(Boolean))];
          return contoh.length <= 12 ? `${column.key}[${contoh.slice(0, 6).join("|")}]` : column.key;
        })
        .join(", ");
      return `- ${dataset.key} | "${dataset.nama}" | ${dataset.rows.length} baris${dataset.kolomIdentitas ? " (1 baris = 1 objek)" : " (rekap)"} | ${kolom}`;
    })
    .join("\n");
}

const PETUNJUK = `Kamu asisten pembuat grafik dashboard kampus Datains. Pahami permintaan admin (bahasa Indonesia), lalu pilih dataset & kolom dari KATALOG.
Jawab HANYA dengan satu objek JSON:
{"cek": boolean, "template": "BAR"|"LINE"|"DONUT"|"KPI"|"TABLE"|"PROGRES"|"PETA"|null, "dimensi": "kata kategori, mis. fakultas/tahun/prodi" | "" | null,
 "seri": [{"dataset": "<kode dataset>", "kolom": "<kode kolom angka>" | null, "agregasi": "COUNT"|"SUM"|"AVG"|"UNIK"|"MIN"|"MAX", "label": "nama seri", "filter": {"kolom": "<kode>", "nilai": "<nilai persis>"} | null}],
 "urutan": "ASC"|"DESC"|null, "batas": number|null, "judul": string|null}
Aturan:
- "cek": true bila admin hanya minta memeriksa kualitas data (isi "seri" dengan dataset yang diperiksa, kolom null).
- Menghitung banyak orang/objek di dataset "1 baris = 1 objek": agregasi COUNT, kolom null.
- Dataset rekap: SUM kolom angka yang sesuai.
- Membandingkan dua hal dari dataset berbeda (mis. mahasiswa vs dosen): satu seri per dataset; dimensi harus kolom yang ada di semua dataset itu.
- "dimensi": "" bila admin meminta satu angka total; null bila tidak disebut.
- "template": null bila admin tidak menyebut bentuk grafik. Maksimal 4 seri. Hanya pakai kode dataset & kolom dari KATALOG.`;

interface JsonAi {
  cek?: unknown;
  template?: unknown;
  dimensi?: unknown;
  seri?: unknown;
  urutan?: unknown;
  batas?: unknown;
  judul?: unknown;
}

async function panggil(pertanyaan: string, katalog: DatasetKatalog[]): Promise<JsonAi> {
  const url = `${process.env.AI_URL!.trim().replace(/\/+$/, "")}/chat/completions`;
  const kunci = process.env.AI_KEY?.trim();
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(kunci ? { Authorization: `Bearer ${kunci}` } : {}) },
    body: JSON.stringify({
      model: process.env.AI_MODEL!.trim(),
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: `${PETUNJUK}\n\nKATALOG (kode | nama | jumlah baris | kolom[contoh nilai]):\n${ringkasKatalog(katalog)}` },
        { role: "user", content: pertanyaan },
      ],
    }),
    signal: AbortSignal.timeout(BATAS_WAKTU_MS),
  });
  if (!response.ok) throw new Error(`Model AI membalas HTTP ${response.status}.`);
  const isi = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  const teks = isi.choices?.[0]?.message?.content ?? "";
  // Sebagian model membungkus JSON dengan ```json ... ```.
  const json = /\{[\s\S]*\}/.exec(teks)?.[0];
  if (!json) throw new Error("Model AI tidak membalas dengan JSON.");
  return JSON.parse(json) as JsonAi;
}

const pilihan = <T extends string>(nilai: unknown, daftar: readonly T[]): T | null =>
  typeof nilai === "string" && (daftar as readonly string[]).includes(nilai.toUpperCase()) ? (nilai.toUpperCase() as T) : null;

/** Rencana dari model AI, sudah divalidasi terhadap katalog. Melempar galat bila tidak bisa dipakai. */
export async function rencanaDariAi(pertanyaan: string, katalog: DatasetKatalog[]): Promise<RencanaGrafik> {
  const hasil = await panggil(pertanyaan, katalog);
  const byKey = new Map(katalog.map((dataset) => [dataset.key, dataset]));
  const seri: SeriRencana[] = [];
  for (const raw of Array.isArray(hasil.seri) ? hasil.seri.slice(0, 4) : []) {
    const item = (raw ?? {}) as Record<string, unknown>;
    const dataset = byKey.get(String(item.dataset ?? ""));
    if (!dataset) continue;
    const adaKolom = (key: unknown) => typeof key === "string" && dataset.kolom.some((column) => column.key === key);
    const agregasi = pilihan<Agregasi>(item.agregasi, AGREGASI.filter((a) => a !== "RUMUS")) ?? (adaKolom(item.kolom) ? "SUM" : "COUNT");
    const kolom = adaKolom(item.kolom) ? String(item.kolom) : null;
    if (agregasi !== "COUNT" && !kolom) continue;
    const filterRaw = (item.filter ?? null) as Record<string, unknown> | null;
    const filter =
      filterRaw && adaKolom(filterRaw.kolom) && typeof filterRaw.nilai === "string" && filterRaw.nilai.trim()
        ? { kolom: String(filterRaw.kolom), nilai: filterRaw.nilai.trim() }
        : null;
    const label = typeof item.label === "string" && item.label.trim() ? item.label.trim().slice(0, 60) : hurufBesarAwal(kolom ?? dataset.nama);
    seri.push({ dataset, kolom, agregasi, label, filter });
  }
  if (!seri.length) throw new Error("Model AI memilih dataset atau kolom yang tidak ada di katalog.");

  let dimensiKata: string | null = typeof hasil.dimensi === "string" ? hasil.dimensi.trim().toLowerCase() : null;
  // Kata kategori harus bisa dicocokkan ke semua dataset; bila tidak, biarkan kode memilih sendiri.
  if (dimensiKata && !seri.every((item) => cariKolomDimensi(item.dataset, dimensiKata!))) dimensiKata = null;

  const batas = Number(hasil.batas);
  return {
    cekSaja: hasil.cek === true,
    template: pilihan<ChartTemplate>(hasil.template, CHART_TEMPLATES.filter((t) => t !== "RINCIAN")),
    dimensiKata,
    seri,
    urutan: pilihan<Urutan>(hasil.urutan, URUTAN),
    batas: Number.isInteger(batas) && batas > 0 && batas <= 50 ? batas : null,
    judul: typeof hasil.judul === "string" && hasil.judul.trim() ? hasil.judul.trim().slice(0, 120) : null,
    tidakDikenal: [],
    alternatif: [],
    catatan: [],
  };
}
