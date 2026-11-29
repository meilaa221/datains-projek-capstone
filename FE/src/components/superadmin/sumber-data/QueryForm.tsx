"use client";

import { useState, useTransition } from "react";
import { pratinjau, pratinjauDariRancangan, tambahDataset, ubahQueryDataset } from "@/app/superadmin/(panel)/sumber-data/actions";
import type { DatasetColumn } from "@/lib/charts/types";
import { PembuatDataset } from "./PembuatDataset";
import { PratinjauTabel } from "./PratinjauTabel";
import { fungsiLabel, namaRapi, operatorLabel, rancanganKosong, usulNamaDataset, type Rancangan } from "./rancangan-shared";
import { FEEDER_DATA, tipeLabel, type DatasetSinkron, type Koneksi } from "./data";
import { TautanBantuan } from "@/components/superadmin/bantuan/TautanBantuan";

// Formulir query satu dataset sinkron: tanpa SQL, SQL, Neo Feeder, atau REST API.

const labelClassName = "font-inter text-xs font-bold leading-4 text-[#191c1d]";
const inputClassName =
  "w-full rounded-lg border border-[#d1d5db] bg-white px-4 py-2.5 font-inter text-sm text-[#191c1d] placeholder:text-[#9ca3af] focus:border-[#005032] focus:outline-none focus:ring-2 focus:ring-[#005032]/15";

type Pratinjau = { kolom: DatasetColumn[]; kolomAsli: string[]; rows: Record<string, unknown>[] };

interface FeederQuery {
  act: string;
  filter: string;
  kelompok: string[];
}

function parseFeeder(text: string | undefined): FeederQuery {
  try {
    const raw = JSON.parse(text ?? "") as Partial<FeederQuery>;
    if (raw.act) return { act: String(raw.act), filter: String(raw.filter ?? ""), kelompok: Array.isArray(raw.kelompok) ? raw.kelompok.map(String) : [] };
  } catch {}
  return { act: FEEDER_DATA[0].act, filter: "", kelompok: FEEDER_DATA[0].kelompok };
}

/** Ringkasan query yang mudah dibaca untuk daftar dataset. */
export function ringkasRancangan(rancangan: Rancangan) {
  return [
    `Tabel: ${namaRapi(rancangan.tabel)}`,
    rancangan.kolom.length
      ? `${rancangan.mode === "ringkas" ? "Per" : "Kolom"}: ${rancangan.kolom.map((item) => namaRapi(item.label ? item.label.tabel : item.kolom)).join(", ")}`
      : rancangan.mode === "ringkas"
        ? "Satu angka total"
        : null,
    rancangan.mode === "ringkas"
      ? `Dihitung: ${rancangan.hitung.map((item) => (item.kolom ? `${fungsiLabel[item.fungsi].replace(/ kolom$/, "")} ${namaRapi(item.kolom)}` : fungsiLabel[item.fungsi])).join(", ")}`
      : null,
    rancangan.saring.length
      ? `Saringan: ${rancangan.saring.map((item) => `${namaRapi(item.kolom)} ${operatorLabel[item.operator]} ${item.nilai}`.trim()).join("; ")}`
      : null,
  ]
    .filter(Boolean)
    .join("\n");
}

export function ringkasQuery(koneksi: Koneksi, query: string) {
  if (koneksi.tipe === "REST_API") {
    const rest = parseRest(query);
    return [
      `Endpoint: ${rest.path || "/"}`,
      rest.jalur ? `Lokasi data: ${rest.jalur}` : null,
      rest.parameterHalaman ? `Paginasi: ?${rest.parameterHalaman}=1,2,...` : null,
      rest.kelompok.length ? `Jumlah per: ${rest.kelompok.join(", ")}` : "Tanpa pengelompokan (data per baris)",
    ]
      .filter(Boolean)
      .join("\n");
  }
  if (koneksi.tipe !== "FEEDER") return query;
  const feeder = parseFeeder(query);
  const label = FEEDER_DATA.find((item) => item.act === feeder.act)?.label ?? feeder.act;
  return [
    `Data: ${label} (${feeder.act})`,
    feeder.filter ? `Filter: ${feeder.filter}` : null,
    feeder.kelompok.length ? `Jumlah per: ${feeder.kelompok.join(", ")}` : "Tanpa pengelompokan (data per baris)",
  ]
    .filter(Boolean)
    .join("\n");
}

/** Centang kolom untuk menghitung jumlah baris per kombinasinya (konektor web service). */
function PilihKelompok({ kelompok, kolomTersedia, onChange }: { kelompok: string[]; kolomTersedia: string[]; onChange: (kelompok: string[]) => void }) {
  const pilihanKolom = [...new Set([...kelompok, ...kolomTersedia])];
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className={`${labelClassName} pb-2`}>Hitung jumlah per kolom</legend>
      {pilihanKolom.length ? (
        <div className="flex flex-wrap gap-2">
          {pilihanKolom.map((key) => {
            const aktif = kelompok.includes(key);
            return (
              <label
                key={key}
                className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] ${
                  aktif ? "border-[#005032] bg-[#f0fdf4] text-[#003421]" : "border-[#d1d5db] bg-white text-[#404943]"
                }`}
              >
                <input
                  type="checkbox"
                  checked={aktif}
                  onChange={() => onChange(aktif ? kelompok.filter((item) => item !== key) : [...kelompok, key])}
                  className="size-3 accent-[#003421]"
                />
                {key}
              </label>
            );
          })}
        </div>
      ) : null}
      <span className="font-inter text-xs leading-5 text-[#6b7280]">
        Bila dicentang, dataset berisi jumlah data per kombinasi kolom (mis. jumlah mahasiswa per prodi). Tanpa centang, data disalin per baris (maksimal
        5.000). Klik &quot;Lihat Kolom&quot; untuk melihat semua kolom yang tersedia.
      </span>
    </fieldset>
  );
}

interface RestQuery {
  path: string;
  jalur: string;
  kelompok: string[];
  parameterHalaman: string;
}

function parseRest(text: string | undefined): RestQuery {
  try {
    const raw = JSON.parse(text ?? "") as Partial<RestQuery>;
    return {
      path: String(raw.path ?? ""),
      jalur: String(raw.jalur ?? ""),
      kelompok: Array.isArray(raw.kelompok) ? raw.kelompok.map(String) : [],
      parameterHalaman: String(raw.parameterHalaman ?? ""),
    };
  } catch {
    return { path: "", jalur: "", kelompok: [], parameterHalaman: "" };
  }
}

/** Isian dataset REST API: endpoint, lokasi data di JSON, paginasi, dan pengelompokan. */
function RestFields({ query, kolomTersedia, onChange }: { query: RestQuery; kolomTersedia: string[]; onChange: (query: RestQuery) => void }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2 sm:col-span-2">
          <span className={labelClassName}>Path Endpoint</span>
          <input
            value={query.path}
            onChange={(event) => onChange({ ...query, path: event.target.value.trim() })}
            placeholder="/mahasiswa?status=aktif"
            className={`${inputClassName} font-mono`}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClassName}>Lokasi Data di JSON (opsional)</span>
          <input
            value={query.jalur}
            onChange={(event) => onChange({ ...query, jalur: event.target.value.trim() })}
            placeholder="data.items"
            className={`${inputClassName} font-mono`}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClassName}>Parameter Halaman (opsional)</span>
          <input
            value={query.parameterHalaman}
            onChange={(event) => onChange({ ...query, parameterHalaman: event.target.value.trim() })}
            placeholder="page"
            className={`${inputClassName} font-mono`}
          />
        </label>
      </div>
      <PilihKelompok kelompok={query.kelompok} kolomTersedia={kolomTersedia} onChange={(kelompok) => onChange({ ...query, kelompok })} />
    </>
  );
}

/** Isian dataset Feeder: jenis data, filter, dan kolom pengelompokan (pengganti query SQL). */
function FeederFields({ query, kolomTersedia, onChange }: { query: FeederQuery; kolomTersedia: string[]; onChange: (query: FeederQuery) => void }) {
  const preset = FEEDER_DATA.find((item) => item.act === query.act);
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className={labelClassName}>Jenis Data Feeder</span>
          <select
            value={preset ? query.act : ""}
            onChange={(event) => {
              const next = FEEDER_DATA.find((item) => item.act === event.target.value);
              onChange(next ? { act: next.act, filter: query.filter, kelompok: next.kelompok } : { ...query, act: "", kelompok: [] });
            }}
            className={inputClassName}
          >
            {FEEDER_DATA.map((item) => (
              <option key={item.act} value={item.act}>
                {item.label}
              </option>
            ))}
            <option value="">Lainnya (ketik nama act)...</option>
          </select>
        </label>
        {preset ? null : (
          <label className="flex flex-col gap-2">
            <span className={labelClassName}>Nama Act</span>
            <input
              value={query.act}
              onChange={(event) => onChange({ ...query, act: event.target.value.trim() })}
              placeholder="GetListKelasKuliah"
              className={`${inputClassName} font-mono`}
            />
          </label>
        )}
        <label className="flex flex-col gap-2 sm:col-span-2">
          <span className={labelClassName}>Filter (opsional)</span>
          <input
            value={query.filter}
            onChange={(event) => onChange({ ...query, filter: event.target.value })}
            placeholder="Contoh: id_periode_masuk='20241'"
            className={`${inputClassName} font-mono`}
          />
        </label>
      </div>
      <PilihKelompok kelompok={query.kelompok} kolomTersedia={kolomTersedia} onChange={(kelompok) => onChange({ ...query, kelompok })} />
    </>
  );
}

/** Form tambah dataset baru, atau ubah query dataset yang sudah ada bila `dataset` diisi. */
export function QueryForm({
  koneksi,
  dataset,
  onCancel,
  onDone,
}: {
  koneksi: Koneksi;
  dataset: DatasetSinkron | null;
  onCancel: () => void;
  onDone: (koneksi: Koneksi[], pesan: string) => void;
}) {
  const [nama, setNama] = useState(dataset?.datasetNama ?? "");
  const mode = koneksi.tipe === "FEEDER" ? "feeder" : koneksi.tipe === "REST_API" ? "rest" : "sql";
  const [sqlText, setSqlText] = useState(dataset?.query ?? "");
  const [feeder, setFeeder] = useState(() => parseFeeder(dataset?.query));
  const [rest, setRest] = useState(() => parseRest(dataset?.query));
  const [kolomTersedia, setKolomTersedia] = useState<string[]>([]);
  // Sumber SQL: "mudah" = pilih tabel & centang (tanpa SQL), "sql" = tulis query sendiri (untuk tim IT).
  const [cara, setCara] = useState<"mudah" | "sql">(dataset && !dataset.rancangan ? "sql" : "mudah");
  const [rancangan, setRancangan] = useState<Rancangan>(() => dataset?.rancangan ?? rancanganKosong());
  const [namaDiubah, setNamaDiubah] = useState(Boolean(dataset));
  const [sqlTerbuat, setSqlTerbuat] = useState("");
  const pakaiPembuat = mode === "sql" && cara === "mudah";
  const namaEfektif = namaDiubah ? nama : usulNamaDataset(rancangan) || nama;
  const sql = mode === "feeder" ? JSON.stringify(feeder) : mode === "rest" ? JSON.stringify(rest) : sqlText;
  const siap = pakaiPembuat ? Boolean(rancangan.tabel) : Boolean(sql.trim());
  const kelompokAktif = mode === "feeder" ? feeder.kelompok : mode === "rest" ? rest.kelompok : [];
  const [hasil, setHasil] = useState<Pratinjau | null>(null);
  const [error, setError] = useState("");
  const [previewing, startPreview] = useTransition();
  const [saving, startSaving] = useTransition();

  /** `mentah` (Feeder/REST): pratinjau tanpa pengelompokan, untuk melihat semua kolom yang tersedia. */
  function handlePreview(mentah = false) {
    setError("");
    startPreview(async () => {
      if (pakaiPembuat) {
        const result = await pratinjauDariRancangan(koneksi.id, rancangan);
        if ("error" in result) {
          setHasil(null);
          setError(result.error ?? "Data gagal diambil.");
        } else {
          setHasil(result);
          setSqlTerbuat(result.sql);
        }
        return;
      }
      const query = mentah ? JSON.stringify({ ...(mode === "rest" ? rest : feeder), kelompok: [] }) : sql;
      const result = await pratinjau(koneksi.id, query);
      if ("error" in result) {
        setHasil(null);
        setError(result.error ?? "Query gagal dijalankan.");
      } else {
        setHasil(result);
        if (mode !== "sql" && (mentah || kelompokAktif.length === 0)) setKolomTersedia(result.kolomAsli);
      }
    });
  }

  function handleSave() {
    setError("");
    startSaving(async () => {
      const pakaiRancangan = pakaiPembuat ? rancangan : null;
      const result = dataset
        ? await ubahQueryDataset(dataset.id, sql, pakaiRancangan, nama)
        : await tambahDataset(koneksi.id, namaEfektif, sql, pakaiRancangan);
      if ("error" in result) setError(result.error);
      else onDone(result.koneksi, result.pesan);
    });
  }

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-[#bfc9c1] bg-[#f8f9fa] p-5">
      <p className="font-inter text-sm font-bold text-[#003421]">{dataset ? `Ubah pengambilan data "${dataset.datasetNama}"` : "Dataset baru"}</p>
      {mode === "sql" ? (
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#e5e7eb] p-1" role="tablist" aria-label="Cara mengambil data">
          {(
            [
              ["mudah", "Pilih dari tabel (tanpa SQL)"],
              ["sql", "Tulis SQL (untuk tim IT)"],
            ] as const
          ).map(([nilai, label]) => (
            <button
              key={nilai}
              type="button"
              role="tab"
              aria-selected={cara === nilai}
              onClick={() => {
                setCara(nilai);
                setHasil(null);
              }}
              className={`rounded-md px-3 py-2 font-inter text-xs font-semibold ${cara === nilai ? "bg-white text-[#003421] shadow-sm" : "text-[#404943] hover:text-[#191c1d]"}`}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}
      <label className="flex flex-col gap-2">
        <span className={labelClassName}>Nama Dataset{pakaiPembuat && !namaDiubah ? " (terisi otomatis, boleh diubah)" : ""}</span>
        <input
          value={namaEfektif}
          onChange={(event) => {
            setNama(event.target.value);
            setNamaDiubah(true);
          }}
          placeholder="Contoh: Dosen (SIMPEG)"
          maxLength={120}
          className={inputClassName}
        />
        <span className="font-inter text-xs text-[#6b7280]">
          Nama yang tampil di menu Dataset dan Pembuat Grafik. Sebaiknya sebutkan sistem asalnya, mis. &quot;Program Studi (SIAKAD)&quot;.
        </span>
      </label>
      {mode === "rest" ? (
        <RestFields
          query={rest}
          kolomTersedia={kolomTersedia}
          onChange={(next) => {
            setRest(next);
            setHasil(null);
          }}
        />
      ) : mode === "feeder" ? (
        <FeederFields
          query={feeder}
          kolomTersedia={kolomTersedia}
          onChange={(next) => {
            setFeeder(next);
            setHasil(null);
          }}
        />
      ) : pakaiPembuat ? (
        <PembuatDataset
          sumberId={koneksi.id}
          rancangan={rancangan}
          onChange={(next) => {
            setRancangan(next);
            setHasil(null);
            setSqlTerbuat("");
          }}
        />
      ) : (
        <label className="flex flex-col gap-2">
          <span className={labelClassName}>Query SQL ({tipeLabel[koneksi.tipe]})</span>
          <textarea
            value={sqlText}
            onChange={(event) => {
              setSqlText(event.target.value);
              setHasil(null);
            }}
            rows={6}
            spellCheck={false}
            placeholder={"SELECT prodi, angkatan, COUNT(*) AS jumlah_mahasiswa\nFROM mahasiswa\nWHERE status = 'AKTIF'\nGROUP BY prodi, angkatan"}
            className={`${inputClassName} font-mono text-xs leading-5`}
          />
          <span className="font-inter text-xs leading-5 text-[#6b7280]">
            Hanya SELECT, maksimal 5.000 baris. Agregasikan di query (GROUP BY) agar ringan. Kolom berisi angka menjadi nilai (ukuran) dan kolom teks menjadi
            kategori; kolom seperti tahun/angkatan otomatis jadi kategori. <TautanBantuan topik="dataset-query" />
          </span>
        </label>
      )}

      {hasil ? <PratinjauTabel hasil={hasil} kosong="Data berhasil diambil, tetapi tidak ada baris yang cocok dengan saringan." /> : null}
      {pakaiPembuat && sqlTerbuat ? (
        <details className="font-inter text-xs text-[#404943]">
          <summary className="cursor-pointer font-semibold text-[#005032]">Lihat SQL yang dibuat otomatis</summary>
          <pre className="mt-2 overflow-x-auto rounded-lg bg-white px-3 py-2 font-mono text-[11px] leading-5">{sqlTerbuat}</pre>
          <button
            type="button"
            onClick={() => {
              setSqlText(sqlTerbuat);
              setCara("sql");
            }}
            className="mt-1 font-semibold text-[#005032] hover:underline"
          >
            Ubah sebagai SQL
          </button>
        </details>
      ) : null}

      {error ? (
        <p role="alert" className="rounded-lg bg-[#fee2e2] px-4 py-2 font-inter text-xs text-[#b91c1c]">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" onClick={onCancel} className="px-3 font-inter text-sm font-bold text-[#003421] hover:underline">
          Batal
        </button>
        {mode !== "sql" ? (
          <button
            type="button"
            onClick={() => handlePreview(true)}
            disabled={previewing || saving || (mode === "feeder" && !feeder.act)}
            className="rounded-lg border border-[#d1d5db] bg-white px-4 py-2 font-inter text-sm font-bold text-[#404943] hover:bg-[#f9fafb] disabled:opacity-60"
          >
            Lihat Kolom
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => handlePreview()}
          disabled={previewing || saving || !siap}
          className="rounded-lg border border-[#003421] bg-white px-4 py-2 font-inter text-sm font-bold text-[#003421] hover:bg-[#f0fdf4] disabled:opacity-60"
        >
          {previewing ? "Menjalankan..." : "Pratinjau"}
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving || !siap || (!dataset && !namaEfektif.trim())}
          className="rounded-lg bg-[#003421] px-5 py-2 font-inter text-sm font-bold text-white hover:bg-[#004d33] disabled:opacity-60"
        >
          {saving ? "Menyinkronkan..." : "Simpan & Sinkronkan"}
        </button>
      </div>
    </div>
  );
}

/** Pasang dataset + grafik + halaman "Statistik PDDikti" sekaligus dari sumber Neo Feeder. */
