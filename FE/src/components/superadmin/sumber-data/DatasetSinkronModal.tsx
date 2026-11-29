"use client";

import { useState, useTransition } from "react";
import { hapusDatasetSumber, lepasDataset } from "@/app/superadmin/(panel)/sumber-data/actions";
import { CloseIcon, DatabaseIcon, PencilIcon, PlusCircleIcon, TrashIcon } from "@/components/shared/LineIcons";
import { Modal } from "../Modal";
import { waktuRelatif, type Koneksi } from "./data";
import { QueryForm, ringkasQuery, ringkasRancangan } from "./QueryForm";
import { TemplateCard } from "./TemplateCard";

export function DatasetSinkronModal({
  koneksi,
  onClose,
  onChanged,
}: {
  koneksi: Koneksi;
  onClose: () => void;
  onChanged: (koneksi: Koneksi[], pesan: string) => void;
}) {
  // null = tidak ada form; "baru" = form dataset baru; selain itu id query yang sedang diubah.
  // Untuk Feeder, kartu template lebih berguna sebagai langkah pertama daripada form kosong.
  const [form, setForm] = useState<string | null>(koneksi.datasets.length === 0 && koneksi.tipe !== "FEEDER" ? "baru" : null);
  const [releasing, startRelease] = useTransition();
  // Dataset yang sedang dikonfirmasi untuk dihapus/dilepas, dan pesan gagalnya (mis. masih dipakai grafik).
  const [konfirmasi, setKonfirmasi] = useState<string | null>(null);
  const [galatHapus, setGalatHapus] = useState("");

  function jalankan(aksi: typeof hapusDatasetSumber, id: string) {
    setGalatHapus("");
    startRelease(async () => {
      const result = await aksi(id);
      if ("error" in result) {
        setGalatHapus(result.error);
        return;
      }
      setKonfirmasi(null);
      onChanged(result.koneksi, result.pesan);
    });
  }
  const editing = koneksi.datasets.find((dataset) => dataset.id === form) ?? null;

  return (
    <Modal open onClose={onClose} labelledBy="dataset-sinkron-title" maxWidthClassName="max-w-[860px]">
      <div className="flex items-start justify-between border-b border-[#e5e7eb] px-8 pb-5 pt-6">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-[#dcfce7] text-[#005032]">
            <DatabaseIcon className="size-5" />
          </span>
          <div>
            <h2 id="dataset-sinkron-title" className="font-inter text-lg font-bold text-[#003421]">
              Dataset dari {koneksi.nama}
            </h2>
            <p className="font-inter text-xs text-[#6b7280]">Setiap dataset berisi hasil satu query dan diperbarui otomatis setiap sinkronisasi.</p>
          </div>
        </div>
        <button type="button" aria-label="Tutup" onClick={onClose} className="text-[#404943] hover:text-[#191c1d]">
          <CloseIcon className="size-5" />
        </button>
      </div>

      <div className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto px-8 py-6">
        {koneksi.tipe === "FEEDER" ? <TemplateCard koneksi={koneksi} onChanged={onChanged} /> : null}
        {koneksi.datasets.map((dataset) => (
          <div key={dataset.id} className="rounded-xl border border-[#e5e7eb] px-5 py-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-inter text-sm font-bold text-[#191c1d]">{dataset.datasetNama}</p>
                <p className="font-inter text-xs text-[#6b7280]">
                  {dataset.jumlahBaris ?? 0} baris · sinkron {waktuRelatif(dataset.terakhirSinkron).toLowerCase()}
                </p>
              </div>
              <div className="flex gap-1 text-[#404943]">
                <button
                  type="button"
                  title="Ubah query"
                  aria-label={`Ubah query ${dataset.datasetNama}`}
                  onClick={() => setForm(dataset.id)}
                  className="rounded p-1.5 hover:bg-[#f2f4f5] hover:text-[#003421]"
                >
                  <PencilIcon className="size-4" />
                </button>
                <button
                  type="button"
                  title="Hapus dataset"
                  aria-label={`Hapus ${dataset.datasetNama}`}
                  aria-expanded={konfirmasi === dataset.id}
                  onClick={() => {
                    setGalatHapus("");
                    setKonfirmasi(konfirmasi === dataset.id ? null : dataset.id);
                  }}
                  className="rounded p-1.5 hover:bg-[#fef2f2] hover:text-[#dc2626]"
                >
                  <TrashIcon className="size-4" />
                </button>
              </div>
            </div>
            {konfirmasi === dataset.id ? (
              <div className="mt-3 flex flex-col gap-3 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 py-3">
                <p className="font-inter text-sm text-[#7f1d1d]">
                  Hapus dataset <strong>{dataset.datasetNama}</strong>? Datanya juga hilang dari menu Dataset. Grafik dan tabel halaman yang memakainya harus
                  diganti dulu.
                </p>
                {galatHapus ? <p className="rounded-md bg-white px-3 py-2 font-inter text-xs text-[#b91c1c]">{galatHapus}</p> : null}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={releasing}
                    onClick={() => jalankan(hapusDatasetSumber, dataset.id)}
                    className="rounded-lg bg-[#dc2626] px-4 py-2 font-inter text-xs font-semibold text-white hover:bg-[#b91c1c] disabled:opacity-60"
                  >
                    {releasing ? "Memproses..." : "Hapus dataset & isinya"}
                  </button>
                  <button
                    type="button"
                    disabled={releasing}
                    title="Dataset tetap ada di menu Dataset tetapi tidak lagi diperbarui dari sumber ini."
                    onClick={() => jalankan(lepasDataset, dataset.id)}
                    className="rounded-lg border border-[#d1d5db] bg-white px-4 py-2 font-inter text-xs font-semibold text-[#191c1d] hover:bg-[#f3f4f6] disabled:opacity-60"
                  >
                    Lepas saja (data tetap di menu Dataset)
                  </button>
                  <button type="button" onClick={() => setKonfirmasi(null)} className="px-2 py-2 font-inter text-xs font-medium text-[#404943] hover:underline">
                    Batal
                  </button>
                </div>
              </div>
            ) : null}
            <pre className="mt-3 max-h-28 overflow-auto rounded-lg bg-[#f8f9fa] px-3 py-2 font-mono text-[11px] leading-5 text-[#404943]">
              {dataset.rancangan ? ringkasRancangan(dataset.rancangan) : ringkasQuery(koneksi, dataset.query)}
            </pre>
            {dataset.pesanError ? (
              <p className="mt-2 rounded-lg bg-[#fee2e2] px-3 py-2 font-inter text-xs text-[#b91c1c]">Sinkron terakhir gagal: {dataset.pesanError}</p>
            ) : null}
            {form === dataset.id ? (
              <div className="mt-4">
                <QueryForm
                  key={dataset.id}
                  koneksi={koneksi}
                  dataset={editing}
                  onCancel={() => setForm(null)}
                  onDone={(rows, pesan) => {
                    setForm(null);
                    onChanged(rows, pesan);
                  }}
                />
              </div>
            ) : null}
          </div>
        ))}

        {form === "baru" ? (
          <QueryForm
            koneksi={koneksi}
            dataset={null}
            onCancel={() => setForm(null)}
            onDone={(rows, pesan) => {
              setForm(null);
              onChanged(rows, pesan);
            }}
          />
        ) : (
          <button
            type="button"
            onClick={() => setForm("baru")}
            className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#bfc9c1] px-5 py-4 font-inter text-sm font-semibold text-[#003421] hover:bg-[#f0fdf4]"
          >
            <PlusCircleIcon className="size-5" />
            Tambah Dataset dari Query
          </button>
        )}
      </div>
    </Modal>
  );
}
