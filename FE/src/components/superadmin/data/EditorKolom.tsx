"use client";

import { PlusCircleIcon, TrashIcon } from "@/components/shared/LineIcons";
import type { DatasetColumn } from "@/lib/charts/types";
import { inputClassName } from "../halaman/FieldEditor";
import { smallButton } from "./editor-tabel";

type KolomBaru = { label: string; tipe: DatasetColumn["tipe"] };

/** Daftar kolom dataset: ganti nama & tipe, geser, hapus, dan tambah kolom. */
export function EditorKolom({
  kolom,
  updateKolom,
  bisaUbah,
  bisaUbahBaris,
  moveKolom,
  kolomBaru,
  setKolomBaru,
  addKolom,
}: {
  kolom: DatasetColumn[];
  updateKolom: (kolom: DatasetColumn[]) => void;
  /** Nama & tipe kolom boleh diubah (bukan akun Pimpinan). */
  bisaUbah: boolean;
  /** Kolom boleh ditambah, digeser, dan dihapus (bukan dataset sinkron). */
  bisaUbahBaris: boolean;
  moveKolom: (index: number, offset: -1 | 1) => void;
  kolomBaru: KolomBaru;
  setKolomBaru: (kolom: KolomBaru) => void;
  addKolom: () => void;
}) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-[#bfc9c1] bg-white p-6">
      <div>
        <h2 className="font-inter text-base font-bold text-[#191c1d]">Kolom</h2>
        <p className="font-inter text-xs text-[#6b7280]">
          Kolom <b>Teks / Kategori</b> untuk label (tahun, fakultas, nama). Kolom <b>Angka</b> untuk nilai yang dijumlah di grafik. Kode kolom dipakai grafik
          dan tidak bisa diubah.
        </p>
      </div>
      <ul className="flex flex-col gap-2">
        {kolom.map((column, index) => (
          <li key={column.key} className="flex flex-wrap items-center gap-2 rounded-lg bg-[#f8f9fa] px-3 py-2">
            <input
              value={column.label}
              readOnly={!bisaUbah}
              aria-label={`Nama kolom ${column.key}`}
              onChange={(event) => updateKolom(kolom.map((item) => (item.key === column.key ? { ...item, label: event.target.value } : item)))}
              className={`${inputClassName} min-w-[200px] flex-1`}
            />
            <select
              value={column.tipe}
              disabled={!bisaUbah}
              aria-label={`Tipe kolom ${column.label}`}
              onChange={(event) =>
                updateKolom(kolom.map((item) => (item.key === column.key ? { ...item, tipe: event.target.value as DatasetColumn["tipe"] } : item)))
              }
              className={`${inputClassName} w-[170px]`}
            >
              <option value="dimensi">Teks / Kategori</option>
              <option value="ukuran">Angka</option>
            </select>
            <code className="min-w-[110px] font-mono text-xs text-[#6b7280]">{column.key}</code>
            {bisaUbahBaris ? (
              <>
                <button
                  type="button"
                  onClick={() => moveKolom(index, -1)}
                  disabled={index === 0}
                  aria-label="Geser ke kiri"
                  className="px-2 text-[#404943] disabled:opacity-30"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => moveKolom(index, 1)}
                  disabled={index === kolom.length - 1}
                  aria-label="Geser ke kanan"
                  className="px-2 text-[#404943] disabled:opacity-30"
                >
                  →
                </button>
                <button
                  type="button"
                  onClick={() => updateKolom(kolom.filter((item) => item.key !== column.key))}
                  disabled={kolom.length === 1}
                  aria-label={`Hapus kolom ${column.label}`}
                  className="rounded p-1.5 text-[#b91c1c] hover:bg-[#fee2e2] disabled:opacity-30"
                >
                  <TrashIcon className="size-4" />
                </button>
              </>
            ) : null}
          </li>
        ))}
      </ul>
      {bisaUbahBaris ? (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            addKolom();
          }}
        >
          <input
            value={kolomBaru.label}
            onChange={(event) => setKolomBaru({ ...kolomBaru, label: event.target.value })}
            placeholder="Nama kolom baru"
            aria-label="Nama kolom baru"
            className={`${inputClassName} min-w-[200px] flex-1`}
          />
          <select
            value={kolomBaru.tipe}
            aria-label="Tipe kolom baru"
            onChange={(event) => setKolomBaru({ ...kolomBaru, tipe: event.target.value as DatasetColumn["tipe"] })}
            className={`${inputClassName} w-[170px]`}
          >
            <option value="dimensi">Teks / Kategori</option>
            <option value="ukuran">Angka</option>
          </select>
          <button type="submit" className={smallButton}>
            <PlusCircleIcon className="size-4" />
            Tambah kolom
          </button>
        </form>
      ) : null}
    </section>
  );
}
