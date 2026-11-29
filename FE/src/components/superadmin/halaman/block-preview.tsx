"use client";

import type { CSSProperties } from "react";
import { hex, tampilanStyle } from "@/components/blocks/block-utils";
import { renderBlock } from "@/components/blocks/BlockRenderer";
import { CheckIcon } from "@/components/shared/LineIcons";
import { IkonBootstrapInput } from "../IkonBootstrapInput";
import type { BlockPreset } from "@/lib/blocks/presets";
import { CONTOH_GRAFIK } from "@/lib/blocks/presets";
import { resolveTable, type ResolvedTable } from "@/lib/blocks/table";
import { DAFTAR_WARNA, TAMPILAN_AWAL, WARNA, type BlockData, type BlockPropsMap, type Ikon, type Warna } from "@/lib/blocks/types";
import type { RenderedChart } from "@/lib/charts/queries";

export interface CanvasData {
  charts: Record<string, RenderedChart>;
  tables: Record<string, ResolvedTable>;
}

/** Data render satu blok. Tabel manual dihitung ulang di klien agar perubahan langsung terlihat. */
export function blockPageData(block: BlockData, data: CanvasData): CanvasData {
  if (block.tipe !== "tabel") return data;
  const props = block.props as BlockPropsMap["tabel"];
  const table = props.sumber === "manual" ? resolveTable(props, null) : (data.tables[block.id] ?? resolveTable(props, []));
  return { ...data, tables: { ...data.tables, [block.id]: table } };
}

/** Blok yang dirender apa adanya tetapi tidak bisa diklik/difokus (tautan & tombol di dalamnya mati). */
export function InertBlock({ block, data }: { block: BlockData; data: CanvasData }) {
  return (
    <div inert className="pointer-events-none select-none" style={tampilanStyle(block.tampilan)}>
      {renderBlock(block, blockPageData(block, data))}
    </div>
  );
}

// Lebar render asli pratinjau, sesuai lebar blok di halaman; lalu diperkecil agar muat di kartu galeri.
const LEBAR_RENDER = { penuh: 960, tigaperempat: 760, duapertiga: 660, setengah: 500, sepertiga: 360, seperempat: 300 } as const;
const LEBAR_KARTU = 232;
const TINGGI_KARTU = 132;

export function presetToBlock(preset: BlockPreset): BlockData {
  return { id: `preset-${preset.id}`, tipe: preset.tipe, lebar: preset.lebar, props: preset.props, tampilan: TAMPILAN_AWAL };
}

export function PresetThumbnail({ preset }: { preset: BlockPreset }) {
  // Preset grafik tersimpan merujuk id grafiknya; preset galeri biasa memakai kunci "".
  const kunci = preset.tipe === "grafik" ? (preset.props as BlockPropsMap["grafik"]).chartId : "";
  const data: CanvasData = { charts: { [kunci]: preset.contoh ?? CONTOH_GRAFIK }, tables: {} };
  const width = LEBAR_RENDER[preset.lebar];
  const scale = LEBAR_KARTU / width;
  return (
    <div className="relative overflow-hidden rounded-lg bg-[#f4f6f5]" style={{ width: LEBAR_KARTU, height: TINGGI_KARTU }}>
      <div className="absolute left-0 top-0 origin-top-left p-4" style={{ width, transform: `scale(${scale})` } as CSSProperties}>
        <InertBlock block={presetToBlock(preset)} data={data} />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#f4f6f5] to-transparent" />
    </div>
  );
}

/** Warna bernama sebagai pilihan cepat ditambah pemilih warna bebas (hex). */
export function WarnaPicker({
  value,
  onChange,
  disabled = false,
  label,
}: {
  value: Warna;
  onChange: (warna: Warna) => void;
  disabled?: boolean;
  label: string;
}) {
  const bebas = value.startsWith("#");
  return (
    <div role="radiogroup" aria-label={label} className={`flex flex-wrap items-center gap-2 ${disabled ? "opacity-40" : ""}`}>
      {DAFTAR_WARNA.map((warna) => (
        <button
          key={warna}
          type="button"
          role="radio"
          aria-checked={value === warna}
          aria-label={warna}
          title={warna}
          disabled={disabled}
          onClick={() => onChange(warna)}
          className={`flex size-7 items-center justify-center rounded-full ring-offset-2 transition ${
            value === warna ? "ring-2 ring-[#191c1d]" : "hover:ring-2 hover:ring-[#d1d5db]"
          } disabled:cursor-not-allowed`}
          style={{ backgroundColor: WARNA[warna] }}
        >
          {value === warna ? <CheckIcon className="size-3.5 text-white" /> : null}
        </button>
      ))}
      <label
        title="Warna lain"
        className={`relative flex size-7 cursor-pointer items-center justify-center overflow-hidden rounded-full ring-offset-2 ${bebas ? "ring-2 ring-[#191c1d]" : "hover:ring-2 hover:ring-[#d1d5db]"}`}
        style={{ background: bebas ? value : "conic-gradient(#ef4444, #eab308, #22c55e, #3b82f6, #a855f7, #ef4444)" }}
      >
        {bebas ? <CheckIcon className="size-3.5 text-white" /> : null}
        <input
          type="color"
          aria-label={`${label}: warna lain`}
          disabled={disabled}
          value={bebas ? value : "#005032"}
          onChange={(event) => onChange(event.target.value as Warna)}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>
    </div>
  );
}

/** Ikon Bootstrap untuk blok teks; nama ikon bawaan lama tetap berfungsi. */
export function IkonPicker({ value, onChange, warna = "hijau" }: { value: Ikon; onChange: (ikon: Ikon) => void; warna?: Warna }) {
  return <IkonBootstrapInput value={value} onChange={onChange} warna={hex(warna)} />;
}
