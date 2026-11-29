"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";
import { lihatDaftarTabel, lihatIsiTabel, lihatNilaiKolom } from "@/app/superadmin/(panel)/sumber-data/actions";
import { CloseIcon, PlusCircleIcon, SearchIcon } from "@/components/shared/LineIcons";
import { PratinjauTabel } from "./PratinjauTabel";
import {
  FUNGSI_HITUNG,
  OPERATOR_SARING,
  fungsiLabel,
  fungsiTipe,
  namaRapi,
  operatorLabel,
  type KolomJelajah,
  type Rancangan,
  type RelasiJelajah,
} from "./rancangan-shared";

const inputClassName =
  "w-full rounded-lg border border-[#d1d5db] bg-white px-3 py-2 font-inter text-sm text-[#191c1d] placeholder:text-[#9ca3af] focus:border-[#005032] focus:outline-none focus:ring-2 focus:ring-[#005032]/15";

interface TabelItem {
  nama: string;
  jenis: "tabel" | "view";
  perkiraanBaris: number | null;
}

interface InfoTabel {
  kolom: KolomJelajah[];
  contoh: { kolom: string[]; rows: Record<string, unknown>[] };
  relasi: RelasiJelajah[];
}

function Langkah({ nomor, judul, keterangan, children }: { nomor: number; judul: string; keterangan?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-lg border border-[#e5e7eb] bg-white p-4">
      <div className="flex items-start gap-3">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#003421] font-inter text-xs font-bold text-white">{nomor}</span>
        <div>
          <p className="font-inter text-sm font-bold text-[#191c1d]">{judul}</p>
          {keterangan ? <p className="font-inter text-xs leading-5 text-[#6b7280]">{keterangan}</p> : null}
        </div>
      </div>
      {children}
    </section>
  );
}

/**
 * Pembuat dataset tanpa SQL: admin memilih tabel, melihat isinya, lalu memilih pengelompokan,
 * hitungan, dan saringan dengan klik. SQL dibangkitkan dan divalidasi di server.
 */
export function PembuatDataset({ sumberId, rancangan, onChange }: { sumberId: string; rancangan: Rancangan; onChange: (rancangan: Rancangan) => void }) {
  const [daftar, setDaftar] = useState<TabelItem[] | null>(null);
  const [info, setInfo] = useState<InfoTabel | null>(null);
  const [nilai, setNilai] = useState<Record<string, string[]>>({});
  const [cari, setCari] = useState("");
  const [error, setError] = useState("");
  const [lihatIsi, setLihatIsi] = useState(true);
  const [memuat, startMemuat] = useTransition();

  // Muat daftar tabel saat pertama dibuka, dan info tabel bila rancangan sudah punya tabel (mode ubah).
  useEffect(() => {
    startMemuat(async () => {
      const hasil = await lihatDaftarTabel(sumberId);
      if ("error" in hasil) setError(hasil.error);
      else setDaftar(hasil.tabel);
      if (rancangan.tabel) {
        const isi = await lihatIsiTabel(sumberId, rancangan.tabel);
        if ("error" in isi) setError(isi.error);
        else {
          setInfo(isi);
          setLihatIsi(false);
        }
      }
    });
    // Hanya saat komponen dibuka; perubahan berikutnya ditangani pilihTabel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sumberId]);

  function pilihTabel(tabel: string) {
    setError("");
    setInfo(null);
    setNilai({});
    setLihatIsi(true);
    onChange({ ...rancangan, tabel, kolom: [], hitung: [{ fungsi: "JUMLAH_BARIS" }], saring: [] });
    startMemuat(async () => {
      const isi = await lihatIsiTabel(sumberId, tabel);
      if ("error" in isi) setError(isi.error);
      else setInfo(isi);
    });
  }

  function muatNilai(kolom: string) {
    if (!kolom || nilai[kolom] || !rancangan.tabel) return;
    setNilai((current) => ({ ...current, [kolom]: [] }));
    lihatNilaiKolom(sumberId, rancangan.tabel, kolom).then((hasil) => {
      if (!("error" in hasil)) setNilai((current) => ({ ...current, [kolom]: hasil.nilai }));
    });
  }

  const relasiDari = (kolom: string) => info?.relasi.find((item) => item.kolom === kolom);
  const dipilih = (kolom: string) => rancangan.kolom.some((item) => item.kolom === kolom);

  function toggleKolom(kolom: string) {
    if (dipilih(kolom)) {
      onChange({ ...rancangan, kolom: rancangan.kolom.filter((item) => item.kolom !== kolom) });
      return;
    }
    const relasi = relasiDari(kolom);
    // Kolom kode langsung ditampilkan sebagai nama dari tabel rujukannya (bisa dimatikan).
    const label = relasi ? { tabel: relasi.tabel, kolomKunci: relasi.kolomKunci, kolomNama: relasi.kolomNama } : undefined;
    onChange({ ...rancangan, kolom: [...rancangan.kolom, label ? { kolom, label } : { kolom }] });
  }

  function toggleLabel(kolom: string) {
    const relasi = relasiDari(kolom);
    onChange({
      ...rancangan,
      kolom: rancangan.kolom.map((item) =>
        item.kolom !== kolom ? item : item.label || !relasi ? { kolom } : { kolom, label: { tabel: relasi.tabel, kolomKunci: relasi.kolomKunci, kolomNama: relasi.kolomNama } },
      ),
    });
  }

  const kataCari = cari.trim().toLowerCase();
  const tabelTampil = (daftar ?? []).filter((item) => !kataCari || item.nama.toLowerCase().includes(kataCari));
  const kolomPilihan = (info?.kolom ?? []).filter((item) => rancangan.mode === "rinci" || !item.kunciUtama);

  return (
    <div className="flex flex-col gap-3">
      <Langkah nomor={1} judul="Pilih tabel" keterangan="Tabel adalah kumpulan data di database, mis. mahasiswa, dosen, atau lulusan. Klik untuk melihat isinya.">
        {daftar === null ? (
          <p className="font-inter text-xs text-[#6b7280]">{memuat ? "Memuat daftar tabel..." : ""}</p>
        ) : (
          <>
            {daftar.length > 8 ? (
              <label className="relative">
                <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#9ca3af]" />
                <input value={cari} onChange={(event) => setCari(event.target.value)} placeholder="Cari tabel..." className={`${inputClassName} pl-9`} />
              </label>
            ) : null}
            <div className="flex max-h-44 flex-wrap gap-2 overflow-y-auto">
              {tabelTampil.map((item) => (
                <button
                  key={item.nama}
                  type="button"
                  onClick={() => pilihTabel(item.nama)}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-left font-inter text-xs ${
                    rancangan.tabel === item.nama ? "border-[#005032] bg-[#f0fdf4] font-semibold text-[#003421]" : "border-[#d1d5db] text-[#191c1d] hover:bg-[#f9fafb]"
                  }`}
                >
                  {namaRapi(item.nama)}
                  <span className="font-mono text-[10px] text-[#9ca3af]">{item.nama}</span>
                  {item.jenis === "view" ? <span className="rounded bg-[#e0e7ff] px-1 text-[10px] text-[#3730a3]">view</span> : null}
                  {item.perkiraanBaris ? <span className="text-[10px] text-[#6b7280]">±{item.perkiraanBaris.toLocaleString("id-ID")}</span> : null}
                </button>
              ))}
              {tabelTampil.length === 0 ? <p className="font-inter text-xs text-[#6b7280]">Tidak ada tabel yang cocok.</p> : null}
            </div>
          </>
        )}
        {rancangan.tabel && !info && memuat ? <p className="font-inter text-xs text-[#6b7280]">Membaca isi tabel {rancangan.tabel}...</p> : null}
        {info ? (
          <div className="flex flex-col gap-2">
            <button type="button" onClick={() => setLihatIsi((value) => !value)} className="w-fit font-inter text-xs font-semibold text-[#005032] hover:underline">
              {lihatIsi ? "Sembunyikan" : "Lihat"} isi tabel {namaRapi(rancangan.tabel)} ({info.kolom.length} kolom)
            </button>
            {lihatIsi ? (
              <PratinjauTabel
                hasil={{
                  kolom: info.kolom.map((item) => ({ key: item.nama, label: item.nama, tipe: item.tipe === "angka" ? "ukuran" : "dimensi" })),
                  kolomAsli: info.contoh.kolom,
                  rows: info.contoh.rows,
                }}
                kosong="Tabel ini masih kosong."
                catatan="Contoh 10 baris pertama dari database sumber."
              />
            ) : null}
          </div>
        ) : null}
      </Langkah>

      {info ? (
        <>
          <Langkah nomor={2} judul="Bentuk data">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(
                [
                  ["ringkas", "Ringkasan (dihitung per kelompok)", "Untuk grafik & kartu angka. Mis. jumlah mahasiswa per prodi."],
                  ["rinci", "Daftar per baris", "Untuk tabel rincian. Data disalin apa adanya, maks. 5.000 baris."],
                ] as const
              ).map(([mode, judul, keterangan]) => (
                <label
                  key={mode}
                  className={`flex cursor-pointer gap-3 rounded-lg border px-3 py-2.5 ${rancangan.mode === mode ? "border-[#005032] bg-[#f0fdf4]" : "border-[#d1d5db] hover:bg-[#f9fafb]"}`}
                >
                  <input
                    type="radio"
                    checked={rancangan.mode === mode}
                    onChange={() => onChange({ ...rancangan, mode, kolom: [] })}
                    className="mt-0.5 size-4 accent-[#003421]"
                  />
                  <span>
                    <span className="block font-inter text-sm font-semibold text-[#191c1d]">{judul}</span>
                    <span className="block font-inter text-xs text-[#6b7280]">{keterangan}</span>
                  </span>
                </label>
              ))}
            </div>
          </Langkah>

          <Langkah
            nomor={3}
            judul={rancangan.mode === "ringkas" ? "Kelompokkan per" : "Kolom yang ditampilkan"}
            keterangan={
              rancangan.mode === "ringkas"
                ? "Centang kategori pengelompokan, mis. Prodi dan Angkatan. Kosongkan untuk satu angka total."
                : "Centang kolom yang ingin disalin ke dataset."
            }
          >
            <div className="flex flex-wrap gap-2">
              {kolomPilihan.map((item) => (
                <label
                  key={item.nama}
                  className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1 font-inter text-xs ${
                    dipilih(item.nama) ? "border-[#005032] bg-[#f0fdf4] text-[#003421]" : "border-[#d1d5db] text-[#404943] hover:bg-[#f9fafb]"
                  }`}
                >
                  <input type="checkbox" checked={dipilih(item.nama)} onChange={() => toggleKolom(item.nama)} className="size-3 accent-[#003421]" />
                  {namaRapi(item.nama)}
                  <span className="font-mono text-[10px] text-[#9ca3af]">{item.nama}</span>
                </label>
              ))}
            </div>
            {rancangan.kolom
              .filter((item) => relasiDari(item.kolom))
              .map((item) => {
                const relasi = relasiDari(item.kolom)!;
                return (
                  <label key={item.kolom} className="flex items-center gap-2 rounded-lg bg-[#eff4ff] px-3 py-2 font-inter text-xs text-[#404943]">
                    <input type="checkbox" checked={Boolean(item.label)} onChange={() => toggleLabel(item.kolom)} className="size-3.5 accent-[#003421]" />
                    Tampilkan <b>{relasi.kolomNama}</b> dari tabel <b>{relasi.tabel}</b>, bukan kode <span className="font-mono">{item.kolom}</span>
                  </label>
                );
              })}
          </Langkah>

          {rancangan.mode === "ringkas" ? (
            <Langkah nomor={4} judul="Yang dihitung" keterangan="Bawaannya menghitung banyaknya data. Tambahkan total/rata-rata bila perlu.">
              {rancangan.hitung.map((item, index) => {
                const tipe = fungsiTipe[item.fungsi];
                const kolomCocok = (info?.kolom ?? []).filter((kolom) => tipe?.includes(kolom.tipe));
                return (
                  <div key={index} className="flex flex-wrap items-center gap-2">
                    <select
                      value={item.fungsi}
                      aria-label="Jenis hitungan"
                      onChange={(event) => {
                        const fungsi = event.target.value as Rancangan["hitung"][number]["fungsi"];
                        const pertama = (info?.kolom ?? []).find((kolom) => fungsiTipe[fungsi]?.includes(kolom.tipe))?.nama;
                        onChange({ ...rancangan, hitung: rancangan.hitung.map((h, i) => (i === index ? { fungsi, kolom: fungsi === "JUMLAH_BARIS" ? undefined : pertama } : h)) });
                      }}
                      className={`${inputClassName} w-auto`}
                    >
                      {FUNGSI_HITUNG.map((fungsi) => (
                        <option key={fungsi} value={fungsi}>
                          {fungsiLabel[fungsi]}
                        </option>
                      ))}
                    </select>
                    {tipe ? (
                      <select
                        value={item.kolom ?? ""}
                        aria-label="Kolom yang dihitung"
                        onChange={(event) => onChange({ ...rancangan, hitung: rancangan.hitung.map((h, i) => (i === index ? { ...h, kolom: event.target.value } : h)) })}
                        className={`${inputClassName} w-auto`}
                      >
                        {kolomCocok.length === 0 ? <option value="">(tidak ada kolom angka)</option> : null}
                        {kolomCocok.map((kolom) => (
                          <option key={kolom.nama} value={kolom.nama}>
                            {namaRapi(kolom.nama)}
                          </option>
                        ))}
                      </select>
                    ) : null}
                    {rancangan.hitung.length > 1 ? (
                      <button
                        type="button"
                        aria-label="Hapus hitungan"
                        onClick={() => onChange({ ...rancangan, hitung: rancangan.hitung.filter((_, i) => i !== index) })}
                        className="rounded p-1 text-[#9ca3af] hover:bg-[#fef2f2] hover:text-[#dc2626]"
                      >
                        <CloseIcon className="size-4" />
                      </button>
                    ) : null}
                  </div>
                );
              })}
              {rancangan.hitung.length < 6 ? (
                <button
                  type="button"
                  onClick={() => onChange({ ...rancangan, hitung: [...rancangan.hitung, { fungsi: "JUMLAH_BARIS" }] })}
                  className="flex w-fit items-center gap-1.5 font-inter text-xs font-semibold text-[#005032] hover:underline"
                >
                  <PlusCircleIcon className="size-4" />
                  Tambah hitungan
                </button>
              ) : null}
            </Langkah>
          ) : null}

          <Langkah
            nomor={rancangan.mode === "ringkas" ? 5 : 4}
            judul="Saring data (opsional)"
            keterangan="Ambil hanya data tertentu, mis. status sama dengan AKTIF atau angkatan minimal 2020."
          >
            {rancangan.saring.map((item, index) => {
              const ubah = (patch: Partial<Rancangan["saring"][number]>) =>
                onChange({ ...rancangan, saring: rancangan.saring.map((s, i) => (i === index ? { ...s, ...patch } : s)) });
              const tanpaNilai = item.operator === "kosong" || item.operator === "tidak_kosong";
              const idDaftar = `nilai-${index}-${item.kolom}`;
              return (
                <div key={index} className="flex flex-wrap items-center gap-2">
                  <select
                    value={item.kolom}
                    aria-label="Kolom saringan"
                    onChange={(event) => {
                      ubah({ kolom: event.target.value, nilai: "" });
                      muatNilai(event.target.value);
                    }}
                    className={`${inputClassName} w-auto`}
                  >
                    {(info?.kolom ?? []).map((kolom) => (
                      <option key={kolom.nama} value={kolom.nama}>
                        {namaRapi(kolom.nama)}
                      </option>
                    ))}
                  </select>
                  <select value={item.operator} aria-label="Jenis saringan" onChange={(event) => ubah({ operator: event.target.value as Rancangan["saring"][number]["operator"] })} className={`${inputClassName} w-auto`}>
                    {OPERATOR_SARING.map((operator) => (
                      <option key={operator} value={operator}>
                        {operatorLabel[operator]}
                      </option>
                    ))}
                  </select>
                  {tanpaNilai ? null : (
                    <>
                      <input
                        value={item.nilai}
                        list={idDaftar}
                        onFocus={() => muatNilai(item.kolom)}
                        onChange={(event) => ubah({ nilai: event.target.value })}
                        placeholder="Ketik atau pilih nilai"
                        aria-label="Nilai saringan"
                        className={`${inputClassName} w-48`}
                      />
                      <datalist id={idDaftar}>
                        {(nilai[item.kolom] ?? []).map((pilihan) => (
                          <option key={pilihan} value={pilihan} />
                        ))}
                      </datalist>
                    </>
                  )}
                  <button
                    type="button"
                    aria-label="Hapus saringan"
                    onClick={() => onChange({ ...rancangan, saring: rancangan.saring.filter((_, i) => i !== index) })}
                    className="rounded p-1 text-[#9ca3af] hover:bg-[#fef2f2] hover:text-[#dc2626]"
                  >
                    <CloseIcon className="size-4" />
                  </button>
                </div>
              );
            })}
            {rancangan.saring.length < 10 ? (
              <button
                type="button"
                onClick={() => {
                  const kolom = info?.kolom.find((item) => item.tipe === "teks" && !item.kunciUtama)?.nama ?? info?.kolom[0]?.nama ?? "";
                  onChange({ ...rancangan, saring: [...rancangan.saring, { kolom, operator: "=", nilai: "" }] });
                  muatNilai(kolom);
                }}
                className="flex w-fit items-center gap-1.5 font-inter text-xs font-semibold text-[#005032] hover:underline"
              >
                <PlusCircleIcon className="size-4" />
                Tambah saringan
              </button>
            ) : null}
          </Langkah>
        </>
      ) : null}

      {error ? <p className="rounded-lg bg-[#fee2e2] px-4 py-2 font-inter text-xs text-[#b91c1c]">{error}</p> : null}
    </div>
  );
}
