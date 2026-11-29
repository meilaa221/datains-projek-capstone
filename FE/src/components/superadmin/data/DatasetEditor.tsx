"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState, useTransition } from "react";
import { deleteDataset, saveDataset } from "@/app/superadmin/(panel)/data/actions";
import { ChartSquareIcon, DownloadIcon, InfoIcon, PlusCircleIcon, SaveIcon, TrashIcon } from "@/components/shared/LineIcons";
import type { DatasetColumn } from "@/lib/charts/types";
import { inputClassName, labelClassName } from "../halaman/FieldEditor";
import { Toast, type ToastMessage } from "../Toast";
import { waktuRelatif } from "../sumber-data/data";
import { usePeringatanBelumDisimpan } from "@/lib/hooks/usePeringatanBelumDisimpan";
import { EditorKolom } from "./EditorKolom";
import { ModalHapusDataset, ModalTempel } from "./DatasetEditorModal";
import { barisEditor, smallButton, makeKey, parseTable, toEditorRows, toTsvCell, type EditorRow } from "./editor-tabel";

export interface DatasetEditorProps {
  dataset: { id: string; key: string; nama: string; deskripsi: string; kolom: DatasetColumn[]; rows: Record<string, string>[] };
  dipakai: { grafik: { id: string; judul: string }[]; halaman: { id: string; judul: string; path: string }[] };
  /**
   * penuh  = dataset manual/unggahan, semua bisa diubah.
   * sinkron = hasil sinkron sumber data: baris terkunci, hanya nama, deskripsi, label & tipe kolom.
   * lihat  = akun Pimpinan: hanya melihat.
   */
  mode: "penuh" | "sinkron" | "lihat";
  /** Info sumber untuk mode sinkron. */
  sinkron?: { sumber: string; terakhirSinkron: string | null; pesanError: string };
}

export function DatasetEditor({ dataset, dipakai, mode, sinkron, superadmin = false }: DatasetEditorProps & { superadmin?: boolean }) {
  const router = useRouter();
  const bisaUbah = mode !== "lihat";
  const bisaUbahBaris = mode === "penuh";
  const [nama, setNama] = useState(dataset.nama);
  const [deskripsi, setDeskripsi] = useState(dataset.deskripsi);
  const [kolom, setKolom] = useState<DatasetColumn[]>(dataset.kolom);
  const [rows, setRows] = useState<EditorRow[]>(() => toEditorRows(dataset.rows));
  const [dirty, setDirty] = useState(false);
  const [query, setQuery] = useState("");
  const [kolomBaru, setKolomBaru] = useState<{ label: string; tipe: DatasetColumn["tipe"] }>({ label: "", tipe: "dimensi" });
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [pending, startTransition] = useTransition();
  const dismissToast = useCallback(() => setToast(null), []);

  const toastId = useRef(0);

  function notify(title: string, description: string, tone: ToastMessage["tone"] = "success") {
    toastId.current += 1;
    setToast({ id: toastId.current, title, description, tone });
  }

  usePeringatanBelumDisimpan(dirty);

  const change =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setDirty(true);
    };
  const updateKolom = change(setKolom);
  const updateRows = change(setRows);

  const keyword = query.trim().toLowerCase();
  const visibleRows = useMemo(
    () =>
      rows
        .map((row, index) => ({ row, index }))
        .filter(({ row }) => !keyword || Object.values(row.values).some((value) => value.toLowerCase().includes(keyword))),
    [rows, keyword],
  );

  function setCell(uid: number, key: string, value: string) {
    updateRows(rows.map((row) => (row.uid === uid ? { ...row, values: { ...row.values, [key]: value } } : row)));
  }

  function addRow() {
    updateRows([...rows, barisEditor(Object.fromEntries(kolom.map((column) => [column.key, ""])))]);
  }

  function addKolom() {
    const label = kolomBaru.label.trim();
    if (!label) return;
    const key = makeKey(
      label,
      kolom.map((column) => column.key),
    );
    updateKolom([...kolom, { key, label, tipe: kolomBaru.tipe }]);
    setKolomBaru({ label: "", tipe: kolomBaru.tipe });
  }

  function moveKolom(index: number, offset: -1 | 1) {
    const target = index + offset;
    if (target < 0 || target >= kolom.length) return;
    const next = [...kolom];
    [next[index], next[target]] = [next[target], next[index]];
    updateKolom(next);
  }

  function applyImport(mode: "ganti" | "tambah") {
    setImportError("");
    const table = parseTable(importText);
    if (table.length < 2) {
      setImportError("Tempel minimal 2 baris: baris pertama judul kolom, baris berikutnya data.");
      return;
    }
    const header = table[0].map((cell) => cell.trim().toLowerCase());
    const mapping = header.map((cell) => kolom.find((column) => column.label.toLowerCase() === cell || column.key === cell)?.key ?? null);
    if (!mapping.some(Boolean)) {
      setImportError(`Judul kolom tidak cocok. Gunakan nama kolom: ${kolom.map((column) => column.label).join(", ")}.`);
      return;
    }
    const imported = table.slice(1).map((cells) => {
      const values: Record<string, string> = Object.fromEntries(kolom.map((column) => [column.key, ""]));
      mapping.forEach((key, index) => {
        if (key) values[key] = (cells[index] ?? "").trim();
      });
      return barisEditor(values);
    });
    updateRows(mode === "ganti" ? imported : [...rows, ...imported]);
    setImportOpen(false);
    setImportText("");
    const dilewati = header.filter((_, index) => !mapping[index]);
    notify(
      `${imported.length} baris ditempel`,
      dilewati.length ? `Kolom yang tidak dikenal dilewati: ${dilewati.join(", ")}. Jangan lupa simpan.` : "Periksa hasilnya, lalu klik Simpan.",
      "info",
    );
  }

  async function copyToClipboard() {
    const lines = [
      kolom.map((column) => toTsvCell(column.label)).join("\t"),
      ...rows.map((row) => kolom.map((column) => toTsvCell(row.values[column.key] ?? "")).join("\t")),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      notify("Data disalin", "Tempel (Ctrl+V) di Excel atau Google Sheets.");
    } catch {
      notify("Gagal menyalin", "Browser tidak mengizinkan akses clipboard.", "info");
    }
  }

  function save() {
    setError("");
    startTransition(async () => {
      const response = await saveDataset(dataset.id, { nama, deskripsi, kolom, rows: rows.map((row) => row.values) });
      if (response.error) {
        setError(response.error);
        return;
      }
      setDirty(false);
      notify("Data tersimpan", "Grafik dan tabel yang memakai dataset ini sudah diperbarui.");
      router.refresh();
    });
  }

  function remove() {
    setError("");
    startTransition(async () => {
      const response = await deleteDataset(dataset.id);
      if (response.error) {
        setDeleteOpen(false);
        setError(response.error);
        return;
      }
      setDirty(false);
      router.push("/superadmin/data");
    });
  }

  return (
    <div className="flex flex-col gap-6 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/superadmin/data" className="font-inter text-sm text-[#005032] hover:underline">
          ← Semua dataset
        </Link>
        <div className="flex flex-wrap items-center gap-4">
          {bisaUbah ? (
            <Link
              href={`/superadmin/grafik/baru?dataset=${dataset.id}`}
              className="flex items-center gap-1.5 rounded-lg bg-[#003421] px-4 py-2 font-inter text-sm font-semibold text-white hover:bg-[#004d33]"
            >
              <ChartSquareIcon className="size-4" />
              Buat Grafik dari Dataset Ini
            </Link>
          ) : null}
          <a href={`/superadmin/data/${dataset.id}/ekspor`} className="flex items-center gap-1.5 font-inter text-sm text-[#005032] hover:underline">
            <DownloadIcon className="size-4" />
            Unduh CSV
          </a>
          {bisaUbah ? (
            <button type="button" onClick={() => setDeleteOpen(true)} className="flex items-center gap-1.5 font-inter text-sm text-[#b91c1c] hover:underline">
              <TrashIcon className="size-4" />
              Hapus dataset
            </button>
          ) : null}
        </div>
      </div>

      {mode === "sinkron" && sinkron ? (
        <div className="flex gap-3 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] px-5 py-4">
          <InfoIcon className="mt-0.5 size-5 shrink-0 text-[#16a34a]" />
          <div className="font-inter text-sm leading-6 text-[#404943]" suppressHydrationWarning>
            Dataset ini <b>disinkronkan otomatis</b> dari <b>{sinkron.sumber}</b> (terakhir {waktuRelatif(sinkron.terakhirSinkron).toLowerCase()}). Isi barisnya
            selalu mengikuti sumber, jadi tidak bisa diedit di sini. Anda tetap bisa mengganti nama dataset serta nama & tipe kolom.{" "}
            {superadmin ? (
              <>
                Untuk mengubah isi data, ubah query-nya di{" "}
                <Link href="/superadmin/sumber-data" className="font-semibold text-[#005032] underline">
                  menu Sumber Data
                </Link>
                .
              </>
            ) : (
              "Untuk mengubah isi data, minta Superadmin mengubah query-nya di menu Sumber Data."
            )}
            {sinkron.pesanError ? <p className="pt-1 text-[#b91c1c]">Sinkron terakhir gagal: {sinkron.pesanError}</p> : null}
          </div>
        </div>
      ) : null}
      {mode === "lihat" ? (
        <div className="flex gap-3 rounded-xl border border-[#dbe5f7] bg-[#eff4ff] px-5 py-4 font-inter text-sm text-[#404943]">
          <InfoIcon className="mt-0.5 size-5 shrink-0 text-[#005032]" />
          Anda masuk sebagai Pimpinan, jadi dataset ini hanya bisa dilihat dan diunduh.
        </div>
      ) : null}

      <section className="grid grid-cols-1 gap-4 rounded-xl border border-[#bfc9c1] bg-white p-6 md:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className={labelClassName}>Nama dataset</span>
          <input value={nama} readOnly={!bisaUbah} onChange={(event) => change(setNama)(event.target.value)} className={inputClassName} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClassName}>Deskripsi</span>
          <input value={deskripsi} readOnly={!bisaUbah} onChange={(event) => change(setDeskripsi)(event.target.value)} className={inputClassName} />
        </label>
        <div className="flex flex-wrap items-center gap-2 font-inter text-xs text-[#404943] md:col-span-2">
          <span className="font-semibold">Dipakai oleh:</span>
          {dipakai.grafik.length + dipakai.halaman.length === 0 ? <span className="text-[#6b7280]">belum dipakai</span> : null}
          {/* Pimpinan tidak bisa membuka editor: grafik tampil sebagai label, halaman membuka dashboard publik di tab baru. */}
          {dipakai.grafik.map((chart) =>
            bisaUbah ? (
              <Link key={chart.id} href={`/superadmin/grafik/${chart.id}`} className="rounded-full bg-[#e3efe8] px-2.5 py-1 text-[#005032] hover:underline">
                Grafik: {chart.judul}
              </Link>
            ) : (
              <span key={chart.id} className="rounded-full bg-[#e3efe8] px-2.5 py-1 text-[#005032]">
                Grafik: {chart.judul}
              </span>
            ),
          )}
          {dipakai.halaman.map((page) => (
            <Link
              key={page.id}
              href={bisaUbah ? `/superadmin/halaman/${page.id}` : page.path}
              target={bisaUbah ? undefined : "_blank"}
              className="rounded-full bg-[#dce9ff] px-2.5 py-1 text-[#1e3a8a] hover:underline"
            >
              Tabel di: {page.judul}
            </Link>
          ))}
        </div>
      </section>

      <EditorKolom
        kolom={kolom}
        updateKolom={updateKolom}
        bisaUbah={bisaUbah}
        bisaUbahBaris={bisaUbahBaris}
        moveKolom={moveKolom}
        kolomBaru={kolomBaru}
        setKolomBaru={setKolomBaru}
        addKolom={addKolom}
      />

      <section className="flex flex-col gap-4 rounded-xl border border-[#bfc9c1] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-inter text-base font-bold text-[#191c1d]">Baris Data</h2>
            <p className="font-inter text-xs text-[#6b7280]">{rows.length} baris. Urutan baris di sini menjadi urutan di grafik dan tabel.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari baris..."
              aria-label="Cari baris"
              className={`${inputClassName} w-[200px]`}
            />
            {bisaUbahBaris ? (
              <button type="button" onClick={() => setImportOpen(true)} className={smallButton}>
                Tempel dari Excel
              </button>
            ) : null}
            <button type="button" onClick={copyToClipboard} className={smallButton}>
              Salin ke Excel
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#e5e7eb]">
          <table className="w-full border-collapse font-inter text-sm">
            <thead className="bg-[#f8f9fa]">
              <tr>
                <th className="w-12 px-2 py-2 text-center text-xs font-semibold text-[#6b7280]">#</th>
                {kolom.map((column) => (
                  <th
                    key={column.key}
                    className={`min-w-[150px] px-2 py-2 text-xs font-semibold text-[#404943] ${column.tipe === "ukuran" ? "text-right" : "text-left"}`}
                  >
                    {column.label}
                  </th>
                ))}
                <th className="w-24 px-2 py-2" />
              </tr>
            </thead>
            <tbody>
              {visibleRows.map(({ row, index }) => (
                <tr key={row.uid} className="border-t border-[#eceeef] align-top">
                  <td className="px-2 py-1.5 text-center text-xs text-[#9ca3af]">{index + 1}</td>
                  {kolom.map((column) => {
                    const value = row.values[column.key] ?? "";
                    return (
                      <td key={column.key} className="px-1 py-1">
                        {!bisaUbahBaris ? (
                          <p className={`whitespace-pre-line px-2 py-1.5 text-[#191c1d] ${column.tipe === "ukuran" ? "text-right tabular-nums" : ""}`}>
                            {value}
                          </p>
                        ) : column.tipe === "ukuran" ? (
                          <input
                            value={value}
                            inputMode="decimal"
                            aria-label={`${column.label} baris ${index + 1}`}
                            onChange={(event) => setCell(row.uid, column.key, event.target.value)}
                            className="w-full rounded border border-transparent bg-transparent px-2 py-1.5 text-right tabular-nums hover:border-[#d1d5db] focus:border-[#005032] focus:bg-white focus:outline-none"
                          />
                        ) : (
                          <textarea
                            value={value}
                            rows={Math.min(8, Math.max(1, value.split("\n").length))}
                            aria-label={`${column.label} baris ${index + 1}`}
                            onChange={(event) => setCell(row.uid, column.key, event.target.value)}
                            className={`w-full resize-y rounded border border-transparent bg-transparent px-2 py-1.5 hover:border-[#d1d5db] focus:border-[#005032] focus:bg-white focus:outline-none ${
                              value.length > 40 || value.includes("\n") ? "min-w-[260px]" : ""
                            }`}
                          />
                        )}
                      </td>
                    );
                  })}
                  <td className="whitespace-nowrap px-1 py-1 text-right">
                    {bisaUbahBaris ? (
                      <>
                        <button
                          type="button"
                          disabled={index === 0}
                          aria-label={`Naikkan baris ${index + 1}`}
                          onClick={() => {
                            const next = [...rows];
                            [next[index - 1], next[index]] = [next[index], next[index - 1]];
                            updateRows(next);
                          }}
                          className="px-1.5 py-1.5 text-[#404943] disabled:opacity-30"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={index === rows.length - 1}
                          aria-label={`Turunkan baris ${index + 1}`}
                          onClick={() => {
                            const next = [...rows];
                            [next[index + 1], next[index]] = [next[index], next[index + 1]];
                            updateRows(next);
                          }}
                          className="px-1.5 py-1.5 text-[#404943] disabled:opacity-30"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          aria-label={`Hapus baris ${index + 1}`}
                          onClick={() => updateRows(rows.filter((item) => item.uid !== row.uid))}
                          className="rounded p-1.5 text-[#b91c1c] hover:bg-[#fee2e2]"
                        >
                          <TrashIcon className="size-4" />
                        </button>
                      </>
                    ) : null}
                  </td>
                </tr>
              ))}
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={kolom.length + 2} className="px-4 py-8 text-center text-sm text-[#6b7280]">
                    {rows.length ? "Tidak ada baris yang cocok." : "Belum ada baris."}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        {bisaUbahBaris ? (
          <button type="button" onClick={addRow} className={`${smallButton} w-fit`}>
            <PlusCircleIcon className="size-4" />
            Tambah baris
          </button>
        ) : null}
      </section>

      {bisaUbah ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e5e7eb] bg-white/95 px-8 py-3 backdrop-blur lg:left-[252px]">
          <div className="flex flex-wrap items-center justify-end gap-4">
            {error ? (
              <p role="alert" className="mr-auto rounded-lg bg-[#fee2e2] px-4 py-2 font-inter text-sm text-[#b91c1c]">
                {error}
              </p>
            ) : (
              <p className="mr-auto font-inter text-sm text-[#6b7280]">{dirty ? "Ada perubahan yang belum disimpan." : "Semua perubahan sudah tersimpan."}</p>
            )}
            <button
              type="button"
              onClick={save}
              disabled={pending || !dirty}
              className="flex items-center gap-2 rounded-lg bg-[#003421] px-6 py-2.5 font-inter text-sm font-semibold text-white hover:bg-[#004d33] disabled:opacity-50"
            >
              <SaveIcon className="size-4" />
              {pending ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </div>
      ) : null}

      <ModalTempel
        open={importOpen}
        onClose={() => setImportOpen(false)}
        kolom={kolom}
        teks={importText}
        onTeks={setImportText}
        galat={importError}
        onTerapkan={applyImport}
      />

      <ModalHapusDataset
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        nama={dataset.nama}
        sinkron={mode === "sinkron"}
        pending={pending}
        onHapus={remove}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
