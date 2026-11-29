"use client";

import { PlusCircleIcon, TrashIcon } from "@/components/shared/LineIcons";
import type { BlockPropsMap, TabelKolom } from "@/lib/blocks/types";
import { DAFTAR_WARNA, kolomKosong } from "@/lib/blocks/types";
import { KOLOM_POLA } from "@/lib/blocks/table";
import { inputClassName, labelClassName, type EditorContext } from "./FieldEditor";
import { TabelExcel } from "./TabelExcel";

type Props = BlockPropsMap["tabel"];

const FORMAT_LABEL: Record<TabelKolom["format"], string> = {
  teks: "Teks",
  tebal: "Teks tebal",
  angka: "Angka",
  badge: "Badge berwarna",
  progres: "Bar progres (%)",
  mono: "Kode/monospace",
};

const cellClassName = "w-full min-w-[110px] rounded border border-transparent bg-transparent px-2 py-1.5 font-inter text-sm text-[#191c1d] hover:border-[#e5e7eb] focus:border-[#005032] focus:bg-white focus:outline-none";

/**
 * `modeGrafik`: dipakai template Tabel Rincian di Pembuat Grafik — sumbernya selalu dataset grafik itu,
 * jadi pilihan sumber/dataset dan isian manual disembunyikan.
 */
export function TabelEditor({
  props,
  onChange,
  context,
  modeGrafik = false,
}: {
  props: Props;
  onChange: (props: Props) => void;
  context: Pick<EditorContext, "datasets">;
  modeGrafik?: boolean;
}) {
  const set = <K extends keyof Props>(key: K, value: Props[K]) => onChange({ ...props, [key]: value });
  const dataset = context.datasets.find((item) => item.id === props.datasetId);

  const setKolom = (index: number, patch: Partial<TabelKolom>) =>
    set("kolom", props.kolom.map((kolom, i) => (i === index ? { ...kolom, ...patch } : kolom)));

  function addKolom() {
    onChange({ ...props, kolom: [...props.kolom, kolomKosong()], baris: props.baris.map((row) => [...row, ""]) });
  }

  function removeKolom(index: number) {
    onChange({
      ...props,
      kolom: props.kolom.filter((_, i) => i !== index),
      baris: props.baris.map((row) => row.filter((_, i) => i !== index)),
      barisTotal: props.barisTotal.filter((_, i) => i !== index),
    });
  }

  function moveKolom(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= props.kolom.length) return;
    const swap = <T,>(list: T[]) => {
      const next = [...list];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    };
    onChange({ ...props, kolom: swap(props.kolom), baris: props.baris.map((row) => swap(row)), barisTotal: swap(props.barisTotal) });
  }

  const setCell = (rowIndex: number, colIndex: number, value: string) =>
    set("baris", props.baris.map((row, r) => (r === rowIndex ? props.kolom.map((_, c) => (c === colIndex ? value : row[c] ?? "")) : row)));

  return (
    <div className="flex flex-col gap-5 sm:col-span-2">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className={labelClassName}>Judul tabel (opsional)</span>
          <input value={props.judul} onChange={(event) => set("judul", event.target.value)} className={inputClassName} />
        </label>
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className={labelClassName}>Deskripsi (opsional)</span>
          <input value={props.deskripsi} onChange={(event) => set("deskripsi", event.target.value)} className={inputClassName} />
        </label>
        {modeGrafik ? null : (
        <label className="flex flex-col gap-1.5">
          <span className={labelClassName}>Sumber data</span>
          <select value={props.sumber} onChange={(event) => set("sumber", event.target.value as Props["sumber"])} className={inputClassName}>
            <option value="manual">Isi manual</option>
            <option value="dataset">Dari dataset</option>
          </select>
        </label>
        )}
        {props.sumber === "dataset" && !modeGrafik ? (
          <label className="flex flex-col gap-1.5">
            <span className={labelClassName}>Dataset</span>
            <select value={props.datasetId} onChange={(event) => set("datasetId", event.target.value)} className={inputClassName}>
              <option value="">Pilih dataset...</option>
              {context.datasets.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label className="flex flex-col gap-1.5">
          <span className={labelClassName}>Gaya</span>
          <select value={props.gaya} onChange={(event) => set("gaya", event.target.value as Props["gaya"])} className={inputClassName}>
            <option value="standar">Standar</option>
            <option value="garis-hijau">Garis hijau (gaya IKU)</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClassName}>Baris total</span>
          <select value={props.total} onChange={(event) => set("total", event.target.value as Props["total"])} className={inputClassName}>
            <option value="tidak">Tidak ada</option>
            <option value="otomatis">Otomatis (jumlahkan kolom angka)</option>
            <option value="manual">{modeGrafik ? "Tulis sendiri (teks/rumus per kolom)" : "Isi manual"}</option>
          </select>
        </label>
        <div className="flex flex-wrap gap-5 sm:col-span-2">
          <label className="flex items-center gap-2 font-inter text-sm text-[#191c1d]">
            <input type="checkbox" checked={props.nomor} onChange={(event) => set("nomor", event.target.checked)} className="size-4 accent-[#005032]" />
            Kolom nomor otomatis
          </label>
          <label className="flex items-center gap-2 font-inter text-sm text-[#191c1d]">
            <input type="checkbox" checked={props.cari} onChange={(event) => set("cari", event.target.checked)} className="size-4 accent-[#005032]" />
            Kotak pencarian
          </label>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className={labelClassName}>Label tombol per baris (opsional)</span>
          <input value={props.tautanLabel} placeholder="Detail" onChange={(event) => set("tautanLabel", event.target.value)} className={inputClassName} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClassName}>Alamat tombol per baris</span>
          <input
            value={props.tautanPola}
            placeholder={props.sumber === "dataset" ? "/dosen/profil/{nidn}" : "/indikator-kinerja-utama/iku-{0}"}
            onChange={(event) => set("tautanPola", event.target.value)}
            className={inputClassName}
          />
          <span className="font-inter text-[11px] text-[#6b7280]">
            {props.sumber === "dataset" ? "{kunci_kolom} diganti nilai kolom dataset." : "{0}, {1}, ... diganti isi kolom ke-0, ke-1, ..."}
          </span>
        </label>
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className={labelClassName}>Keterangan di bawah tabel (opsional)</span>
          <input value={props.keteranganBawah} onChange={(event) => set("keteranganBawah", event.target.value)} className={inputClassName} />
        </label>
      </div>

      <div className="flex flex-col gap-3">
        <p className={labelClassName}>Kolom</p>
        {props.kolom.map((kolom, index) => (
          <div key={index} className="flex flex-col gap-2 rounded-lg border border-[#e5e7eb] bg-[#f9fafb] p-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
              <input aria-label={`Judul kolom ${index + 1}`} value={kolom.label} onChange={(event) => setKolom(index, { label: event.target.value })} className={inputClassName} />
              {props.sumber === "dataset" ? (
                <select aria-label="Kolom dataset" value={kolom.key} onChange={(event) => setKolom(index, { key: event.target.value })} className={inputClassName}>
                  <option value="">Pilih kolom dataset...</option>
                  <option value={KOLOM_POLA}>✎ Teks + isi kolom (tulis sendiri)</option>
                  {dataset?.kolom.map((column) => (
                    <option key={column.key} value={column.key}>
                      {column.label} ({column.key})
                    </option>
                  ))}
                </select>
              ) : (
                <select aria-label="Rata teks" value={kolom.rata} onChange={(event) => setKolom(index, { rata: event.target.value as TabelKolom["rata"] })} className={inputClassName}>
                  <option value="kiri">Rata kiri</option>
                  <option value="tengah">Rata tengah</option>
                  <option value="kanan">Rata kanan</option>
                </select>
              )}
              <select aria-label="Format kolom" value={kolom.format} onChange={(event) => setKolom(index, { format: event.target.value as TabelKolom["format"] })} className={inputClassName}>
                {Object.entries(FORMAT_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <span className="flex items-center gap-1 text-[#6b7280]">
                <button type="button" aria-label="Geser kolom ke kiri" disabled={index === 0} onClick={() => moveKolom(index, -1)} className="rounded px-1.5 hover:bg-white disabled:text-[#d1d5db]">
                  ←
                </button>
                <button type="button" aria-label="Geser kolom ke kanan" disabled={index === props.kolom.length - 1} onClick={() => moveKolom(index, 1)} className="rounded px-1.5 hover:bg-white disabled:text-[#d1d5db]">
                  →
                </button>
                <button type="button" aria-label={`Hapus kolom ${kolom.label}`} onClick={() => removeKolom(index)} className="rounded p-1 hover:bg-[#fef2f2] hover:text-[#dc2626]">
                  <TrashIcon className="size-4" />
                </button>
              </span>
            </div>
            {props.sumber === "dataset" && kolom.key === KOLOM_POLA ? (
              <div className="flex flex-col gap-1.5">
                <textarea
                  rows={2}
                  value={kolom.pola ?? ""}
                  onChange={(event) => setKolom(index, { pola: event.target.value })}
                  placeholder="Contoh: AEE Realisasi = {aee_realisasi}%"
                  aria-label={`Isi kolom ${kolom.label}`}
                  className={`${inputClassName} resize-y`}
                />
                {modeGrafik ? (
                  <span className="font-inter text-[11px] leading-4 text-[#6b7280]">
                    Tulis <code className="font-mono">{"{= rumus}"}</code> untuk menghitung per baris, mis.{" "}
                    <code className="font-mono">{"{= lulus_tepat_waktu / mahasiswa_aktif * 100}"}</code>. Rumusnya sama dengan editor Rumus
                    di langkah 2. <code className="font-mono">{"{# rumus}"}</code> menghitung dari dataset hitungan (langkah 2), mis.{" "}
                    <code className="font-mono">{"{# COUNT(kriteria = @kriteria)}"}</code>; <code className="font-mono">@kolom</code> = nilai baris ini.{" "}
                    <code className="font-mono">{"{no_baris}"}</code> = nomor urut baris, mis. <code className="font-mono">{"1.{no_baris}"}</code>.{" "}
                    <code className="font-mono">{"{=2 …}"}</code> / <code className="font-mono">{"{#2 …}"}</code> = selalu 2 desimal. Di baris total,{" "}
                    <code className="font-mono">{"{total}"}</code> = jumlah kolom ini.
                  </span>
                ) : null}
                <span className="flex flex-wrap items-center gap-1 font-inter text-[11px] text-[#6b7280]">
                  Klik untuk menyisipkan isi kolom:
                  {dataset?.kolom.map((column) => (
                    <button
                      key={column.key}
                      type="button"
                      onClick={() => setKolom(index, { pola: `${kolom.pola ?? ""}{${column.key}}` })}
                      className="rounded border border-[#d1d5db] bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#404943] hover:border-[#005032]"
                    >
                      {`{${column.key}}`}
                    </button>
                  ))}
                </span>
              </div>
            ) : null}
            {modeGrafik && props.total === "manual" ? (
              <label className="flex flex-col gap-1">
                <span className="font-inter text-[11px] font-semibold text-[#404943]">Isi baris total kolom ini</span>
                <input
                  value={props.barisTotal[index] ?? ""}
                  placeholder={index === 0 ? "Total {jenjang}" : "{# COUNT(jenjang = @jenjang)}"}
                  onChange={(event) => set("barisTotal", props.kolom.map((_, c) => (c === index ? event.target.value : props.barisTotal[c] ?? "")))}
                  className={inputClassName}
                />
              </label>
            ) : null}
            {kolom.format === "badge" ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-inter text-xs text-[#6b7280]">Warna badge per nilai:</span>
                {kolom.badge.map((badge, badgeIndex) => (
                  <span key={badgeIndex} className="flex items-center gap-1 rounded-md border border-[#e5e7eb] bg-white px-1.5 py-1">
                    <input
                      aria-label="Nilai badge"
                      value={badge.nilai}
                      onChange={(event) => setKolom(index, { badge: kolom.badge.map((b, i) => (i === badgeIndex ? { ...b, nilai: event.target.value } : b)) })}
                      className="w-24 rounded border border-[#e5e7eb] px-1.5 py-0.5 font-inter text-xs"
                    />
                    <select
                      aria-label="Warna badge"
                      value={badge.warna}
                      onChange={(event) => setKolom(index, { badge: kolom.badge.map((b, i) => (i === badgeIndex ? { ...b, warna: event.target.value as typeof b.warna } : b)) })}
                      className="rounded border border-[#e5e7eb] px-1 py-0.5 font-inter text-xs"
                    >
                      {DAFTAR_WARNA.map((warna) => (
                        <option key={warna}>{warna}</option>
                      ))}
                    </select>
                    <button type="button" aria-label="Hapus warna badge" onClick={() => setKolom(index, { badge: kolom.badge.filter((_, i) => i !== badgeIndex) })} className="px-1 text-[#9ca3af] hover:text-[#dc2626]">
                      ×
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={() => setKolom(index, { badge: [...kolom.badge, { nilai: "", warna: "hijau" }] })}
                  className="rounded-md border border-dashed border-[#9ca3af] px-2 py-1 font-inter text-xs text-[#404943] hover:border-[#005032]"
                >
                  + warna
                </button>
              </div>
            ) : null}
          </div>
        ))}
        <button
          type="button"
          onClick={addKolom}
          className="flex w-fit items-center gap-2 rounded-lg border border-dashed border-[#9ca3af] px-4 py-2 font-inter text-sm font-medium text-[#404943] hover:border-[#005032] hover:text-[#005032]"
        >
          <PlusCircleIcon className="size-4" />
          Tambah Kolom
        </button>
      </div>

      {props.sumber === "manual" ? (
        <div className="flex flex-col gap-2">
          <TabelExcel props={props} onChange={onChange} />
          <p className={labelClassName}>Isi tabel: klik sel untuk mengubah. Tulis \n di dalam sel untuk menambah baris kedua (teks kecil).</p>
          <div className="max-h-[420px] overflow-auto rounded-lg border border-[#e5e7eb]">
            <table className="w-full border-collapse">
              <thead className="sticky top-0 bg-[#f2f4f5]">
                <tr>
                  {props.kolom.map((kolom, index) => (
                    <th key={index} className="px-2 py-2 text-left font-inter text-xs font-semibold text-[#404943]">
                      {kolom.label}
                    </th>
                  ))}
                  <th className="w-10" />
                </tr>
              </thead>
              <tbody>
                {props.baris.map((row, rowIndex) => (
                  <tr key={rowIndex} className="border-t border-[#eceeef]">
                    {props.kolom.map((_, colIndex) => (
                      <td key={colIndex} className="p-0.5">
                        <input
                          aria-label={`Baris ${rowIndex + 1} kolom ${colIndex + 1}`}
                          value={(row[colIndex] ?? "").replace(/\n/g, "\\n")}
                          onChange={(event) => setCell(rowIndex, colIndex, event.target.value.replace(/\\n/g, "\n"))}
                          className={cellClassName}
                        />
                      </td>
                    ))}
                    <td className="px-1 text-center">
                      <button type="button" aria-label={`Hapus baris ${rowIndex + 1}`} onClick={() => set("baris", props.baris.filter((_, i) => i !== rowIndex))} className="rounded p-1 text-[#9ca3af] hover:bg-[#fef2f2] hover:text-[#dc2626]">
                        <TrashIcon className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {props.total === "manual" ? (
                  <tr className="border-t-2 border-[#bec9c0] bg-[#f9fafb]">
                    {props.kolom.map((_, colIndex) => (
                      <td key={colIndex} className="p-0.5">
                        <input
                          aria-label={`Total kolom ${colIndex + 1}`}
                          placeholder={colIndex === 0 ? "Total" : ""}
                          value={props.barisTotal[colIndex] ?? ""}
                          onChange={(event) => set("barisTotal", props.kolom.map((__, c) => (c === colIndex ? event.target.value : props.barisTotal[c] ?? "")))}
                          className={`${cellClassName} font-semibold`}
                        />
                      </td>
                    ))}
                    <td />
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            onClick={() => set("baris", [...props.baris, props.kolom.map(() => "")])}
            className="flex w-fit items-center gap-2 rounded-lg border border-dashed border-[#9ca3af] px-4 py-2 font-inter text-sm font-medium text-[#404943] hover:border-[#005032] hover:text-[#005032]"
          >
            <PlusCircleIcon className="size-4" />
            Tambah Baris
          </button>
        </div>
      ) : null}
    </div>
  );
}
