"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import { createDataset } from "@/app/superadmin/(panel)/data/actions";
import { DownloadIcon, EyeIcon, FileUpIcon, PencilIcon, PlusCircleIcon } from "@/components/shared/LineIcons";
import { inputClassName, labelClassName } from "../halaman/FieldEditor";
import { Modal } from "../Modal";
import { Toast, type ToastMessage } from "../Toast";
import { ImportFileModal } from "../sumber-data/ImportFileModal";
import { waktuRelatif } from "../sumber-data/data";

export type JenisAsal = "sinkron" | "file" | "manual";

export interface DatasetListItem {
  id: string;
  key: string;
  nama: string;
  deskripsi: string;
  jumlahKolom: number;
  jumlahBaris: number;
  jumlahGrafik: number;
  updatedAt: string;
  asal: { jenis: JenisAsal; sumber: string; waktu: string | null; galat: string };
}

const ASAL: Record<JenisAsal, { label: string; className: string }> = {
  sinkron: { label: "Sinkron otomatis", className: "bg-[#dcfce7] text-[#166534]" },
  file: { label: "Unggahan file", className: "bg-[#dbeafe] text-[#1d4ed8]" },
  manual: { label: "Diisi manual", className: "bg-[#f3f4f6] text-[#4b5563]" },
};

const FILTER: { value: JenisAsal | ""; label: string }[] = [
  { value: "", label: "Semua" },
  { value: "sinkron", label: "Sinkron" },
  { value: "file", label: "Unggahan" },
  { value: "manual", label: "Manual" },
];

const formatTanggal = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });

export function DatasetsManager({ datasets, bisaUbah }: { datasets: DatasetListItem[]; bisaUbah: boolean }) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [nama, setNama] = useState("");
  const [query, setQuery] = useState("");
  const [asal, setAsal] = useState<JenisAsal | "">("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [pending, startTransition] = useTransition();
  const dismissToast = useCallback(() => setToast(null), []);

  const keyword = query.trim().toLowerCase();
  const filtered = datasets.filter(
    (dataset) =>
      (!asal || dataset.asal.jenis === asal) && (!keyword || dataset.nama.toLowerCase().includes(keyword) || dataset.deskripsi.toLowerCase().includes(keyword)),
  );
  const jumlah = (jenis: JenisAsal | "") => (jenis ? datasets.filter((dataset) => dataset.asal.jenis === jenis).length : datasets.length);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari dataset..."
            aria-label="Cari dataset"
            className={`${inputClassName} max-w-[280px]`}
          />
          <div className="flex rounded-lg border border-[#d1d5db] bg-white p-1" role="tablist" aria-label="Asal data">
            {FILTER.map((item) => (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={asal === item.value}
                onClick={() => setAsal(item.value)}
                className={`rounded-md px-3 py-1.5 font-inter text-xs font-semibold ${
                  asal === item.value ? "bg-[#003421] text-white" : "text-[#404943] hover:bg-[#f2f4f5]"
                }`}
              >
                {item.label} ({jumlah(item.value)})
              </button>
            ))}
          </div>
        </div>
        {bisaUbah ? (
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setImporting(true)}
              className="flex items-center gap-2 rounded-lg border border-[#003421] bg-white px-5 py-3 font-inter text-sm font-semibold text-[#003421] hover:bg-[#f0fdf4]"
            >
              <FileUpIcon className="size-5" />
              Unggah CSV / Excel
            </button>
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="flex items-center gap-2 rounded-lg bg-[#003421] px-6 py-3 font-inter text-sm font-semibold text-white hover:bg-[#004d33]"
            >
              <PlusCircleIcon className="size-5" />
              Buat Dataset Baru
            </button>
          </div>
        ) : null}
      </div>

      <section className="overflow-hidden rounded-xl border border-[#bfc9c1] bg-white">
        <ul>
          {filtered.map((dataset) => {
            const gaya = ASAL[dataset.asal.jenis];
            const terkunci = dataset.asal.jenis === "sinkron";
            return (
              <li key={dataset.id} className="flex flex-wrap items-center gap-4 border-t border-[#eceeef] px-5 py-4 first:border-t-0">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-inter text-sm font-semibold text-[#191c1d]">{dataset.nama}</p>
                    <span className={`rounded-full px-2 py-0.5 font-inter text-[10px] font-bold uppercase tracking-[0.3px] ${gaya.className}`}>
                      {gaya.label}
                    </span>
                    {dataset.asal.galat ? (
                      <span
                        title={dataset.asal.galat}
                        className="rounded-full bg-[#fee2e2] px-2 py-0.5 font-inter text-[10px] font-bold uppercase text-[#b91c1c]"
                      >
                        Sinkron gagal
                      </span>
                    ) : null}
                  </div>
                  {dataset.asal.jenis !== "manual" ? (
                    <p className="font-inter text-xs text-[#404943]" suppressHydrationWarning>
                      {dataset.asal.jenis === "sinkron" ? "Dari " : "File "}
                      <span className="font-semibold">{dataset.asal.sumber}</span>
                      {` · ${dataset.asal.jenis === "sinkron" ? "sinkron" : "diunggah"} ${waktuRelatif(dataset.asal.waktu).toLowerCase()}`}
                    </p>
                  ) : dataset.deskripsi ? (
                    <p className="font-inter text-xs text-[#6b7280]">{dataset.deskripsi}</p>
                  ) : null}
                </div>
                <span className="font-inter text-xs text-[#6b7280]">
                  {dataset.jumlahBaris} baris · {dataset.jumlahKolom} kolom
                  {dataset.jumlahGrafik ? ` · ${dataset.jumlahGrafik} grafik` : ""}
                </span>
                <span className="hidden font-inter text-xs text-[#9ca3af] md:inline">Diubah {formatTanggal.format(new Date(dataset.updatedAt))}</span>
                <a
                  href={`/superadmin/data/${dataset.id}/ekspor`}
                  className="flex items-center gap-1 rounded-lg border border-[#d1d5db] px-3 py-1.5 font-inter text-xs font-semibold text-[#003421] hover:bg-[#f9fafb]"
                >
                  <DownloadIcon className="size-3.5" />
                  Unduh
                </a>
                <Link
                  href={`/superadmin/data/${dataset.id}`}
                  className="flex items-center gap-1 rounded-lg border border-[#d1d5db] px-3 py-1.5 font-inter text-xs font-semibold text-[#003421] hover:bg-[#f9fafb]"
                >
                  {bisaUbah && !terkunci ? <PencilIcon className="size-3.5" /> : <EyeIcon className="size-3.5" />}
                  {bisaUbah && !terkunci ? "Edit Data" : "Lihat Data"}
                </Link>
              </li>
            );
          })}
        </ul>
        {filtered.length === 0 ? (
          <p className="px-6 py-10 text-center font-inter text-sm text-[#6b7280]">
            {datasets.length ? "Tidak ada dataset yang cocok." : "Belum ada dataset. Hubungkan sumber data, unggah file Excel, atau buat dataset manual."}
          </p>
        ) : null}
      </section>

      <ImportFileModal
        open={importing}
        datasets={datasets.filter((dataset) => dataset.asal.jenis !== "sinkron").map((dataset) => ({ id: dataset.id, nama: dataset.nama }))}
        onClose={() => setImporting(false)}
        onImported={(pesan) => {
          setImporting(false);
          setToast({ id: Date.now(), title: "File berhasil diunggah", description: pesan, tone: "success" });
          router.refresh();
        }}
      />

      <Modal open={creating} onClose={() => setCreating(false)} labelledBy="buat-dataset-title" maxWidthClassName="max-w-[480px]">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setError("");
            startTransition(async () => {
              const response = await createDataset(nama);
              if ("error" in response) {
                setError(response.error);
                return;
              }
              router.push(`/superadmin/data/${response.id}`);
            });
          }}
        >
          <div className="flex flex-col gap-4 px-7 py-6">
            <h2 id="buat-dataset-title" className="font-inter text-lg font-bold text-[#191c1d]">
              Buat Dataset Baru
            </h2>
            <label className="flex flex-col gap-1.5">
              <span className={labelClassName}>Nama dataset</span>
              <input value={nama} onChange={(event) => setNama(event.target.value)} placeholder="Contoh: Beasiswa per Fakultas" className={inputClassName} />
              <span className="font-inter text-xs text-[#6b7280]">
                Setelah dibuat, atur kolom dan isi barisnya secara manual. Untuk data dari file Excel, gunakan tombol Unggah CSV / Excel.
              </span>
            </label>
            {error ? (
              <p role="alert" className="rounded-lg bg-[#fee2e2] px-4 py-2 font-inter text-sm text-[#b91c1c]">
                {error}
              </p>
            ) : null}
          </div>
          <div className="flex justify-end gap-3 border-t border-[#e5e7eb] bg-[#eff4ff] px-7 py-4">
            <button type="button" onClick={() => setCreating(false)} className="rounded-lg px-4 py-2 font-inter text-sm text-[#005032] hover:underline">
              Batal
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-[#003421] px-5 py-2 font-inter text-sm font-semibold text-white hover:bg-[#004d33] disabled:opacity-60"
            >
              {pending ? "Membuat..." : "Buat & Isi Data"}
            </button>
          </div>
        </form>
      </Modal>

      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
