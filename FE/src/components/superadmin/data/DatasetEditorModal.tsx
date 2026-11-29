"use client";

import type { DatasetColumn } from "@/lib/charts/types";
import { inputClassName } from "../halaman/FieldEditor";
import { Modal } from "../Modal";
import { smallButton } from "./editor-tabel";

// Jendela tempel-dari-Excel dan konfirmasi hapus di editor dataset.

export function ModalTempel({
  open,
  onClose,
  kolom,
  teks,
  onTeks,
  galat,
  onTerapkan,
}: {
  open: boolean;
  onClose: () => void;
  kolom: DatasetColumn[];
  teks: string;
  onTeks: (teks: string) => void;
  galat: string;
  onTerapkan: (mode: "ganti" | "tambah") => void;
}) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="tempel-data-title" maxWidthClassName="max-w-[720px]">
      <div className="flex flex-col gap-4 px-7 py-6">
        <h2 id="tempel-data-title" className="font-inter text-lg font-bold text-[#191c1d]">
          Tempel dari Excel / Google Sheets
        </h2>
        <p className="font-inter text-sm text-[#404943]">
          Blok tabel di Excel termasuk baris judul, salin (Ctrl+C), lalu tempel di bawah. Judul kolom harus sama dengan nama kolom:{" "}
          <b>{kolom.map((column) => column.label).join(", ")}</b>.
        </p>
        <textarea
          value={teks}
          onChange={(event) => onTeks(event.target.value)}
          rows={10}
          aria-label="Data yang ditempel"
          placeholder={kolom.map((column) => column.label).join("\t")}
          className={`${inputClassName} font-mono text-xs`}
        />
        {galat ? (
          <p role="alert" className="rounded-lg bg-[#fee2e2] px-4 py-2 font-inter text-sm text-[#b91c1c]">
            {galat}
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap justify-end gap-3 border-t border-[#e5e7eb] bg-[#eff4ff] px-7 py-4">
        <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 font-inter text-sm text-[#005032] hover:underline">
          Batal
        </button>
        <button type="button" onClick={() => onTerapkan("tambah")} className={smallButton}>
          Tambahkan ke baris yang ada
        </button>
        <button
          type="button"
          onClick={() => onTerapkan("ganti")}
          className="rounded-lg bg-[#003421] px-5 py-2 font-inter text-sm font-semibold text-white hover:bg-[#004d33]"
        >
          Ganti semua baris
        </button>
      </div>
    </Modal>
  );
}

export function ModalHapusDataset({
  open,
  onClose,
  nama,
  sinkron,
  pending,
  onHapus,
}: {
  open: boolean;
  onClose: () => void;
  nama: string;
  /** Dataset hasil sinkron: sinkronisasinya juga ikut berhenti. */
  sinkron: boolean;
  pending: boolean;
  onHapus: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="hapus-dataset-title" maxWidthClassName="max-w-[440px]">
      <div className="flex flex-col gap-3 px-7 py-6">
        <h2 id="hapus-dataset-title" className="font-inter text-lg font-bold text-[#191c1d]">
          Hapus dataset ini?
        </h2>
        <p className="font-inter text-sm text-[#404943]">
          Dataset <b>{nama}</b> beserta semua barisnya akan dihapus permanen. Dataset yang masih dipakai grafik atau tabel tidak bisa dihapus.
          {sinkron ? " Sinkronisasi dataset ini dari sumber datanya juga ikut berhenti." : ""}
        </p>
      </div>
      <div className="flex justify-end gap-3 border-t border-[#e5e7eb] bg-[#eff4ff] px-7 py-4">
        <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 font-inter text-sm text-[#005032] hover:underline">
          Batal
        </button>
        <button
          type="button"
          onClick={onHapus}
          disabled={pending}
          className="rounded-lg bg-[#b91c1c] px-5 py-2 font-inter text-sm font-semibold text-white hover:bg-[#991b1b] disabled:opacity-60"
        >
          {pending ? "Menghapus..." : "Hapus"}
        </button>
      </div>
    </Modal>
  );
}
