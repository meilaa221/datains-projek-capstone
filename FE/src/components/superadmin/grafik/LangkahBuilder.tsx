import Link from "next/link";
import type { ComponentProps } from "react";
import { ChartView } from "@/components/charts/ChartView";
import { IsiPenjelasan } from "@/components/charts/Penjelasan";
import { ChevronLeftIcon, SaveIcon } from "@/components/shared/LineIcons";
import type { Penjelasan } from "@/lib/charts/penjelasan";
import { CHART_TEMPLATES, TEMPLATE_RULES, templateBerkotak, type ChartTemplate } from "@/lib/charts/types";
import { Field, inputClassName, labelClassName } from "./isian";
import { TemplateIcon } from "./TemplateIcon";
import { URUTAN, URUTAN_LABEL, type ChartConfig, type DatasetColumn } from "@/lib/charts/types";

// Bagian-bagian formulir Pembuat Grafik: langkah 1, 3, 4, tombol simpan, dan panel pratinjau.

type Update = (patch: Partial<ChartConfig>) => void;

export function LangkahSaring({
  config,
  update,
  semuaKolom,
  filterOptions,
  butuhDimensi,
}: {
  config: ChartConfig;
  update: Update;
  semuaKolom: DatasetColumn[];
  filterOptions: string[];
  butuhDimensi: boolean;
}) {
  return (
    <div className="flex flex-col gap-4">
      <span className={labelClassName}>3. Saring &amp; Urutkan (opsional)</span>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Filter kolom">
          <select
            value={config.filterKolom ?? ""}
            onChange={(event) => update({ filterKolom: event.target.value || null, filterNilai: null })}
            className={inputClassName}
          >
            <option value="">Tanpa filter</option>
            {semuaKolom.map((column) => (
              <option key={column.key} value={column.key}>
                {column.label} ({column.key})
              </option>
            ))}
          </select>
        </Field>
        <Field label="Nilai filter">
          <select
            value={config.filterNilai ?? ""}
            disabled={!config.filterKolom}
            onChange={(event) => update({ filterNilai: event.target.value || null })}
            className={`${inputClassName} disabled:bg-[#f3f4f6] disabled:text-[#9ca3af]`}
          >
            <option value="">Semua</option>
            {filterOptions.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </Field>
        {butuhDimensi ? (
          <>
            <Field label="Urutan">
              <select value={config.urutan} onChange={(event) => update({ urutan: event.target.value as ChartConfig["urutan"] })} className={inputClassName}>
                {URUTAN.map((urutan) => (
                  <option key={urutan} value={urutan}>
                    {URUTAN_LABEL[urutan]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Tampilkan maks.">
              <input
                type="number"
                min={1}
                placeholder="Semua"
                value={config.batas ?? ""}
                onChange={(event) => update({ batas: event.target.value ? Math.max(1, Number(event.target.value)) : null })}
                className={inputClassName}
              />
            </Field>
          </>
        ) : null}
      </div>
    </div>
  );
}

export function LangkahJudul({
  config,
  update,
  folderId,
  setFolderId,
  folders,
}: {
  config: ChartConfig;
  update: Update;
  folderId: string;
  setFolderId: (id: string) => void;
  folders: { id: string; nama: string }[];
}) {
  return (
    <div className="flex flex-col gap-4">
      <span className={labelClassName}>4. Beri Judul</span>
      <Field label="Judul grafik">
        <input
          value={config.judul}
          maxLength={120}
          onChange={(event) => update({ judul: event.target.value })}
          placeholder="Contoh: Publikasi Internasional per Tahun"
          className={inputClassName}
        />
      </Field>
      <Field label="Deskripsi (opsional)">
        <input
          value={config.deskripsi}
          maxLength={300}
          onChange={(event) => update({ deskripsi: event.target.value })}
          placeholder="Keterangan singkat untuk pembaca dashboard"
          className={inputClassName}
        />
      </Field>
      <Field label="Simpan di folder" hint="Folder hanya untuk merapikan daftar di Pembuat Grafik; tidak mengubah tampilan grafik.">
        <select value={folderId} onChange={(event) => setFolderId(event.target.value)} className={inputClassName}>
          <option value="">Tanpa folder</option>
          {folders.map((folder) => (
            <option key={folder.id} value={folder.id}>
              {folder.nama}
            </option>
          ))}
        </select>
      </Field>
    </div>
  );
}

export function LangkahTemplate({ template, onChange }: { template: ChartTemplate; onChange: (template: ChartTemplate) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <span className={labelClassName}>1. Pilih Template</span>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 xl:grid-cols-3" role="radiogroup" aria-label="Template grafik">
        {CHART_TEMPLATES.map((pilihan) => (
          <button
            key={pilihan}
            type="button"
            role="radio"
            aria-checked={template === pilihan}
            title={TEMPLATE_RULES[pilihan].deskripsi}
            onClick={() => onChange(pilihan)}
            className={`flex flex-col items-center gap-1.5 rounded-lg border px-2 py-3 font-inter text-xs font-semibold ${
              template === pilihan ? "border-[#006b44] bg-[#e8f8ef] text-[#005032]" : "border-[#e5e7eb] text-[#404943] hover:bg-[#f9fafb]"
            }`}
          >
            <TemplateIcon template={pilihan} className="size-6" />
            {TEMPLATE_RULES[pilihan].label}
          </button>
        ))}
      </div>
      <p className="font-inter text-xs text-[#6b7280]">{TEMPLATE_RULES[template].deskripsi}</p>
    </div>
  );
}

export function AksiSimpan({ error, saving, baru, onSimpan }: { error: string; saving: boolean; baru: boolean; onSimpan: () => void }) {
  return (
    <>
      {error ? (
        <p role="alert" className="rounded-lg bg-[#fee2e2] px-4 py-2 font-inter text-sm text-[#b91c1c]">
          {error}
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-4 border-t border-[#e5e7eb] pt-5">
        <Link href="/superadmin/grafik" className="flex items-center gap-1 font-inter text-sm text-[#404943] hover:text-[#191c1d]">
          <ChevronLeftIcon className="size-4" />
          Kembali
        </Link>
        <button
          type="button"
          disabled={saving}
          onClick={onSimpan}
          className="flex items-center gap-2 rounded-lg bg-[#003421] px-6 py-3 font-inter text-sm font-semibold text-white hover:bg-[#004d33] disabled:opacity-60"
        >
          <SaveIcon className="size-4" />
          {saving ? "Menyimpan..." : baru ? "Simpan Grafik" : "Simpan Perubahan"}
        </button>
      </div>
    </>
  );
}

export function PanelPratinjau({
  config,
  pratinjau,
  validation,
  penjelasan,
}: {
  config: ChartConfig;
  pratinjau: ComponentProps<typeof ChartView>["chart"];
  /** Pesan bila konfigurasi belum lengkap; null bila grafik siap ditampilkan. */
  validation: string | null;
  penjelasan: Penjelasan;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#bfc9c1] bg-white p-6 xl:sticky xl:top-6">
      <p className={labelClassName}>Pratinjau</p>
      {templateBerkotak(config.template) ? null : (
        <div>
          <h3 className="font-inter text-lg font-semibold text-[#191c1d]">{pratinjau.judul}</h3>
          {config.deskripsi ? <p className="font-inter text-sm text-[#404943]">{config.deskripsi}</p> : null}
        </div>
      )}
      {validation ? (
        <p className="rounded-lg bg-[#fef3c7] px-4 py-3 font-inter text-sm text-[#92400e]">{validation}</p>
      ) : (
        <div className={config.template === "KPI" ? "max-w-sm" : ""}>
          <ChartView chart={pratinjau} />
        </div>
      )}
      <div className="flex flex-col gap-2 rounded-lg border border-[#e5e7eb] bg-[#f9fafb] p-4">
        <p className="font-inter text-sm font-bold text-[#191c1d]">Cara angka ini dihitung</p>
        <IsiPenjelasan penjelasan={penjelasan} />
      </div>
      <p className="font-inter text-xs text-[#6b7280]">
        Angka pratinjau dihitung langsung dari dataset. Setelah disimpan, tempel di Halaman & Menu lewat blok Grafik / Kartu Angka. Grafik ikut berubah
        sendiri setiap dataset disinkronkan atau diunggah ulang.
      </p>
    </div>
  );
}
