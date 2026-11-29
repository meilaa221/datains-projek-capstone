"use client";

import { ChevronDownIcon, PlusCircleIcon, TrashIcon } from "@/components/shared/LineIcons";
import type { Field } from "@/lib/blocks/editor-schema";
import { WARNA, type Ikon, type Warna } from "@/lib/blocks/types";
import { TEMPLATE_RULES, type ChartTemplate } from "@/lib/charts/types";
import { IkonPicker, WarnaPicker } from "./block-preview";

export interface EditorContext {
  charts: { id: string; judul: string; template: string; folderId: string | null }[];
  /** Folder Pembuat Grafik, untuk mengelompokkan pilihan grafik. */
  folders: { id: string; nama: string }[];
  datasets: { id: string; nama: string; kolom: { key: string; label: string; tipe: string }[] }[];
}

export const inputClassName =
  "w-full rounded-lg border border-[#d1d5db] bg-white px-3 py-2 font-inter text-sm text-[#191c1d] focus:border-[#005032] focus:outline-none focus:ring-2 focus:ring-[#005032]/15";
export const labelClassName = "font-inter text-xs font-semibold text-[#404943]";

type Values = Record<string, unknown>;

function SelectBox({ value, onChange, children, label }: { value: string; onChange: (value: string) => void; children: React.ReactNode; label: string }) {
  return (
    <span className="relative block">
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className={`${inputClassName} appearance-none pr-9`}>
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#6b7280]" />
    </span>
  );
}

function ListEditor({
  field,
  items,
  onChange,
  context,
}: {
  field: Extract<Field, { type: "list" }>;
  items: Values[];
  onChange: (items: Values[]) => void;
  context: EditorContext;
}) {
  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, index) => (
        <details key={index} className="rounded-lg border border-[#e5e7eb] bg-[#f9fafb]" open={items.length <= 2}>
          <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 font-inter text-sm font-semibold text-[#191c1d]">
            <span className="truncate">
              {field.itemLabel} {index + 1}
              {typeof item.label === "string" && item.label ? `: ${item.label}` : typeof item.judul === "string" && item.judul ? `: ${item.judul}` : typeof item.provinsi === "string" && item.provinsi ? `: ${item.provinsi}` : ""}
            </span>
            <span className="flex shrink-0 items-center gap-1 text-[#6b7280]" onClick={(event) => event.preventDefault()}>
              <button type="button" aria-label="Naikkan" disabled={index === 0} onClick={() => move(index, -1)} className="rounded px-1.5 hover:bg-white disabled:text-[#d1d5db]">
                ↑
              </button>
              <button type="button" aria-label="Turunkan" disabled={index === items.length - 1} onClick={() => move(index, 1)} className="rounded px-1.5 hover:bg-white disabled:text-[#d1d5db]">
                ↓
              </button>
              <button type="button" aria-label={`Hapus ${field.itemLabel} ${index + 1}`} onClick={() => onChange(items.filter((_, i) => i !== index))} className="rounded p-1 hover:bg-[#fef2f2] hover:text-[#dc2626]">
                <TrashIcon className="size-4" />
              </button>
            </span>
          </summary>
          <div className="grid grid-cols-1 gap-3 border-t border-[#e5e7eb] px-4 py-3 sm:grid-cols-2">
            <FieldEditor
              fields={field.fields}
              values={item}
              onChange={(next) => onChange(items.map((current, i) => (i === index ? next : current)))}
              context={context}
              compact
            />
          </div>
        </details>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, field.newItem()])}
        className="flex w-fit items-center gap-2 rounded-lg border border-dashed border-[#9ca3af] px-4 py-2 font-inter text-sm font-medium text-[#404943] hover:border-[#005032] hover:text-[#005032]"
      >
        <PlusCircleIcon className="size-4" />
        Tambah {field.itemLabel}
      </button>
    </div>
  );
}

export function FieldEditor({
  fields,
  values,
  onChange,
  context,
  compact = false,
}: {
  fields: Field[];
  values: Values;
  onChange: (values: Values) => void;
  context: EditorContext;
  compact?: boolean;
}) {
  const set = (key: string, value: unknown) => onChange({ ...values, [key]: value });

  return (
    <>
      {fields.map((field) => {
        if (field.type === "tabel") return null;
        if (field.showIf && !field.showIf(values)) return null;
        const value = values[field.key];
        const wide = field.type === "textarea" || field.type === "list" || !compact;

        // Daftar dan pemilih warna/ikon berisi tombol, jadi tidak dibungkus <label>: klik pada label
        // akan diteruskan ke tombol pertama.
        const Wrapper = field.type === "list" || field.type === "warna" || field.type === "ikon" ? "div" : "label";
        return (
          <Wrapper key={field.key} className={`flex flex-col gap-1.5 ${wide ? "sm:col-span-2" : ""}`}>
            <span className={labelClassName}>{field.label}</span>
            {field.type === "text" ? (
              <input value={String(value ?? "")} placeholder={field.placeholder} onChange={(event) => set(field.key, event.target.value)} className={inputClassName} />
            ) : field.type === "textarea" ? (
              <textarea rows={3} value={String(value ?? "")} placeholder={field.placeholder} onChange={(event) => set(field.key, event.target.value)} className={`${inputClassName} resize-y`} />
            ) : field.type === "boolean" ? (
              <span className="flex items-center gap-2 font-inter text-sm text-[#191c1d]">
                <input type="checkbox" checked={Boolean(value)} onChange={(event) => set(field.key, event.target.checked)} className="size-4 accent-[#005032]" />
                Ya
              </span>
            ) : field.type === "select" ? (
              <SelectBox label={field.label} value={String(value ?? "")} onChange={(next) => set(field.key, next)}>
                {field.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </SelectBox>
            ) : field.type === "warna" ? (
              <WarnaPicker label={field.label} value={(String(value ?? "") in WARNA ? value : "hijau") as Warna} onChange={(next) => set(field.key, next)} />
            ) : field.type === "ikon" ? (
              <IkonPicker value={String(value ?? "") as Ikon} onChange={(next) => set(field.key, next)} warna={(values.warna as Warna) ?? "hijau"} />
            ) : field.type === "chart" ? (
              <>
                <SelectBox label={field.label} value={String(value ?? "")} onChange={(next) => set(field.key, next)}>
                  <option value="">Pilih grafik...</option>
                  {/* Dikelompokkan per folder Pembuat Grafik, "Tanpa folder" terakhir. */}
                  {[...context.folders, { id: "", nama: "Tanpa folder" }].map((folder) => {
                    const isi = context.charts.filter((chart) => (chart.folderId ?? "") === folder.id);
                    return isi.length ? (
                      <optgroup key={folder.id || "tanpa"} label={folder.nama}>
                        {isi.map((chart) => (
                          <option key={chart.id} value={chart.id}>
                            {chart.judul} · {TEMPLATE_RULES[chart.template as ChartTemplate]?.label ?? chart.template}
                          </option>
                        ))}
                      </optgroup>
                    ) : null;
                  })}
                </SelectBox>
                {field.hint ? <span className="font-inter text-xs text-[#6b7280]">{field.hint}</span> : null}
              </>
            ) : field.type === "dataset" ? (
              <SelectBox label={field.label} value={String(value ?? "")} onChange={(next) => set(field.key, next)}>
                <option value="">Pilih dataset...</option>
                {context.datasets.map((dataset) => (
                  <option key={dataset.id} value={dataset.id}>
                    {dataset.nama}
                  </option>
                ))}
              </SelectBox>
            ) : field.type === "list" ? (
              <ListEditor field={field} items={(Array.isArray(value) ? value : []) as Values[]} onChange={(items) => set(field.key, items)} context={context} />
            ) : null}
          </Wrapper>
        );
      })}
    </>
  );
}
