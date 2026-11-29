"use client";

import { useRef, useState, useTransition } from "react";
import { imporFile, pratinjauFile } from "@/app/superadmin/(panel)/sumber-data/impor-actions";
import { CloseIcon, FileUpIcon, InfoIcon } from "@/components/shared/LineIcons";
import type { DatasetColumn } from "@/lib/charts/types";
import { Modal } from "../Modal";
import { PratinjauTabel } from "./PratinjauTabel";
import { TautanBantuan } from "@/components/superadmin/bantuan/TautanBantuan";

const labelClassName = "font-inter text-xs font-bold leading-4 text-[#191c1d]";
const inputClassName =
  "w-full rounded-lg border border-[#d1d5db] bg-white px-4 py-2.5 font-inter text-sm text-[#191c1d] placeholder:text-[#9ca3af] focus:border-[#005032] focus:outline-none focus:ring-2 focus:ring-[#005032]/15";

interface Pratinjau {
  sheets: string[];
  sheet: string;
  kolom: DatasetColumn[];
  kolomAsli: string[];
  rows: Record<string, unknown>[];
  totalBaris: number;
  terpotong: boolean;
}

export interface DatasetTujuan {
  id: string;
  nama: string;
}

type Mode = "baru" | "ganti" | "tambah";

/** Kolom yang biasanya menandai periode data, dipilih otomatis untuk mode arsip. */
const POLA_PERIODE = /tahun|periode|semester|angkatan|tanggal|bulan/;

function namaDariFile(namaFile: string) {
  const dasar = namaFile.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
  return dasar.charAt(0).toUpperCase() + dasar.slice(1);
}

export function ImportFileModal({
  open,
  datasets,
  onClose,
  onImported,
}: {
  open: boolean;
  /** Dataset yang boleh diganti isinya (bukan hasil sinkron otomatis). */
  datasets: DatasetTujuan[];
  onClose: () => void;
  onImported: (pesan: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pratinjau, setPratinjau] = useState<Pratinjau | null>(null);
  const [mode, setMode] = useState<Mode>("baru");
  const [tujuan, setTujuan] = useState(datasets[0]?.id ?? "");
  const [periode, setPeriode] = useState("");
  const [nama, setNama] = useState("");
  const [error, setError] = useState("");
  const [loading, startLoading] = useTransition();
  const [saving, startSaving] = useTransition();

  function reset() {
    setFile(null);
    setPratinjau(null);
    setMode("baru");
    setPeriode("");
    setNama("");
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  }

  function close() {
    reset();
    onClose();
  }

  function formData(selected: File, sheet?: string) {
    const data = new FormData();
    data.set("file", selected);
    if (sheet) data.set("sheet", sheet);
    return data;
  }

  function muat(selected: File, sheet?: string) {
    setError("");
    startLoading(async () => {
      const hasil = await pratinjauFile(formData(selected, sheet));
      if ("error" in hasil) {
        setPratinjau(null);
        setError(hasil.error);
      } else {
        setPratinjau(hasil);
        setPeriode(hasil.kolom.find((column) => POLA_PERIODE.test(column.key))?.key ?? "");
      }
    });
  }

  function simpan() {
    if (!file || !pratinjau) return;
    setError("");
    startSaving(async () => {
      const data = formData(file, pratinjau.sheet);
      data.set("target", mode === "baru" ? "baru" : tujuan);
      data.set("mode", mode);
      data.set("periode", mode === "tambah" ? periode : "");
      data.set("nama", nama);
      const hasil = await imporFile(data);
      if ("error" in hasil) {
        setError(hasil.error);
        return;
      }
      reset();
      onImported(hasil.pesan);
    });
  }

  return (
    <Modal open={open} onClose={close} labelledBy="unggah-file-title" maxWidthClassName="max-w-[860px]">
      <div className="flex items-center justify-between border-b border-[#e5e7eb] px-8 py-6">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-[#dcfce7] text-[#005032]">
            <FileUpIcon className="size-5" />
          </span>
          <div>
            <h2 id="unggah-file-title" className="font-inter text-lg font-bold text-[#003421]">
              Unggah CSV / Excel
            </h2>
            <p className="font-inter text-xs text-[#6b7280]">
              Untuk data yang tidak punya database atau API, mis. rekap Excel dari prodi. <TautanBantuan topik="unggah-excel" />
            </p>
          </div>
        </div>
        <button type="button" aria-label="Tutup" onClick={close} className="text-[#404943] hover:text-[#191c1d]">
          <CloseIcon className="size-5" />
        </button>
      </div>

      <div className="flex max-h-[70vh] flex-col gap-5 overflow-y-auto px-8 py-6">
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-[#bfc9c1] bg-[#f8f9fa] px-6 py-6 text-center hover:bg-[#f0fdf4]">
          <FileUpIcon className="size-6 text-[#005032]" />
          <span className="font-inter text-sm font-semibold text-[#003421]">{file ? file.name : "Pilih file .csv atau .xlsx"}</span>
          <span className="font-inter text-xs text-[#6b7280]">
            Maksimal 10 MB dan 5.000 baris. Baris pertama dipakai sebagai judul kolom.
          </span>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,.txt,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="sr-only"
            onChange={(event) => {
              const selected = event.target.files?.[0] ?? null;
              setFile(selected);
              setPratinjau(null);
              if (selected) {
                setNama(namaDariFile(selected.name));
                muat(selected);
              }
            }}
          />
        </label>

        {loading ? <p className="font-inter text-sm text-[#6b7280]">Membaca file...</p> : null}

        {pratinjau && file ? (
          <>
            {pratinjau.sheets.length > 1 ? (
              <label className="flex flex-col gap-2 sm:w-1/2">
                <span className={labelClassName}>Lembar Kerja (Sheet)</span>
                <select value={pratinjau.sheet} onChange={(event) => muat(file, event.target.value)} className={inputClassName}>
                  {pratinjau.sheets.map((sheet) => (
                    <option key={sheet}>{sheet}</option>
                  ))}
                </select>
              </label>
            ) : null}

            <PratinjauTabel
              hasil={pratinjau}
              kosong="Lembar ini hanya berisi judul kolom."
              catatan={`Menampilkan ${pratinjau.rows.length} dari ${pratinjau.totalBaris.toLocaleString("id-ID")} baris.`}
            />
            {pratinjau.terpotong ? (
              <p className="rounded-lg bg-[#fee2e2] px-4 py-2 font-inter text-xs text-[#b91c1c]">
                File berisi lebih dari 5.000 baris. Ringkas datanya dulu (mis. dengan PivotTable) sebelum diunggah.
              </p>
            ) : null}

            <fieldset className="flex flex-col gap-3">
              <legend className={`${labelClassName} pb-2`}>Simpan ke</legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {(
                  [
                    ["baru", "Dataset baru", "Buat dataset baru dari file ini."],
                    ["tambah", "Tambah data ke dataset yang ada", "Data lama tetap disimpan, data dari file ditambahkan."],
                    ["ganti", "Ganti isi dataset yang ada", "Seluruh isi lama dihapus, diganti isi file."],
                  ] as const
                ).map(([nilai, judul, keterangan]) => {
                  const mati = nilai !== "baru" && !datasets.length;
                  return (
                    <label
                      key={nilai}
                      className={`flex items-start gap-3 rounded-lg border px-4 py-3 font-inter text-sm ${
                        mode === nilai ? "border-[#005032] bg-[#f0fdf4]" : "border-[#d1d5db]"
                      } ${mati ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
                    >
                      <input type="radio" disabled={mati} checked={mode === nilai} onChange={() => {
                          setMode(nilai);
                          if (!tujuan) setTujuan(datasets[0]?.id ?? "");
                        }} className="mt-0.5 size-4 shrink-0 accent-[#003421]" />
                      <span>
                        <span className="block font-semibold text-[#191c1d]">{judul}</span>
                        <span className="block text-xs text-[#6b7280]">{keterangan}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {mode === "baru" ? (
                <input
                  value={nama}
                  onChange={(event) => setNama(event.target.value)}
                  placeholder="Nama dataset"
                  aria-label="Nama dataset"
                  className={inputClassName}
                />
              ) : (
                <>
                  <select value={tujuan} onChange={(event) => setTujuan(event.target.value)} aria-label="Dataset tujuan" className={inputClassName}>
                    {datasets.map((dataset) => (
                      <option key={dataset.id} value={dataset.id}>
                        {dataset.nama}
                      </option>
                    ))}
                  </select>
                  {mode === "tambah" ? (
                    <>
                      <label className="flex flex-col gap-2">
                        <span className={labelClassName}>Kolom periode</span>
                        <select value={periode} onChange={(event) => setPeriode(event.target.value)} className={inputClassName}>
                          <option value="">Tanpa kolom periode (semua baris file ditambahkan)</option>
                          {pratinjau.kolom.map((column) => (
                            <option key={column.key} value={column.key}>
                              {column.label} ({column.key})
                            </option>
                          ))}
                        </select>
                      </label>
                      <p className="flex gap-2 font-inter text-xs leading-5 text-[#404943]">
                        <InfoIcon className="mt-0.5 size-4 shrink-0 text-[#005032]" />
                        {periode
                          ? "Data periode lain (mis. tahun-tahun sebelumnya) tetap tersimpan. Bila file berisi periode yang sudah ada di dataset, baris periode itu diperbarui dengan isi file, jadi tidak dobel walau terunggah dua kali."
                          : "Semua baris file ditambahkan ke data lama. Hati-hati: bila file yang sama diunggah lagi, datanya akan dobel."}{" "}
                        Judul kolom file harus sama dengan dataset tujuan.
                      </p>
                    </>
                  ) : (
                    <p className="flex gap-2 font-inter text-xs leading-5 text-[#404943]">
                      <InfoIcon className="mt-0.5 size-4 shrink-0 text-[#005032]" />
                      Seluruh isi dataset diganti dengan isi file (data lama hilang). Grafik yang memakai dataset ini ikut berubah, jadi judul
                      kolom di file harus sama dengan sebelumnya.
                    </p>
                  )}
                </>
              )}
            </fieldset>
          </>
        ) : null}

        {error ? (
          <p role="alert" className="rounded-lg bg-[#fee2e2] px-4 py-2 font-inter text-xs text-[#b91c1c]">
            {error}
          </p>
        ) : null}
      </div>

      <div className="flex items-center justify-end gap-6 border-t border-[#e5e7eb] bg-[#eff4ff] px-8 py-5">
        <button type="button" onClick={close} className="font-inter text-sm font-bold text-[#003421] hover:underline">
          Batal
        </button>
        <button
          type="button"
          onClick={simpan}
          disabled={!pratinjau || pratinjau.terpotong || saving || loading || (mode === "baru" ? !nama.trim() : !tujuan)}
          className="rounded-lg bg-[#003421] px-7 py-3 font-inter text-sm font-bold text-white hover:bg-[#004d33] disabled:opacity-60"
        >
          {saving ? "Menyimpan..." : "Simpan Dataset"}
        </button>
      </div>
    </Modal>
  );
}
