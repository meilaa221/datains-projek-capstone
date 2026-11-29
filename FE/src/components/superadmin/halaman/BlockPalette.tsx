"use client";

import { useState } from "react";
import { BLOCK_PRESETS, PRESET_KATEGORI, type PresetKategori } from "@/lib/blocks/presets";
import { PresetThumbnail } from "./block-preview";

/** Galeri blok bergambar. Seret kartu ke kanvas, atau klik untuk menambah setelah blok terpilih. */
export function BlockPalette({
  onPick,
  onDragStart,
  onDragEnd,
}: {
  onPick: (presetId: string) => void;
  onDragStart: (presetId: string) => void;
  onDragEnd: () => void;
}) {
  const [kategori, setKategori] = useState<PresetKategori | "Semua">("Semua");
  const presets = kategori === "Semua" ? BLOCK_PRESETS : BLOCK_PRESETS.filter((item) => item.kategori === kategori);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-1.5">
        {(["Semua", ...PRESET_KATEGORI] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setKategori(value)}
            className={`rounded-full px-3 py-1 font-inter text-xs font-semibold ${
              kategori === value ? "bg-[#003421] text-white" : "bg-[#eceeef] text-[#404943] hover:bg-[#e1e3e4]"
            }`}
          >
            {value}
          </button>
        ))}
      </div>

      <ul className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 lg:max-h-[calc(100vh-15rem)] lg:flex-col lg:overflow-x-visible lg:overflow-y-auto">
        {presets.map((preset) => (
          <li key={preset.id} className="shrink-0">
            <button
              type="button"
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData("text/plain", preset.id);
                event.dataTransfer.effectAllowed = "copy";
                onDragStart(preset.id);
              }}
              onDragEnd={onDragEnd}
              onClick={() => onPick(preset.id)}
              title="Seret ke halaman, atau klik untuk menambahkan"
              className="group flex w-[248px] cursor-grab flex-col gap-2 rounded-xl border border-[#e1e3e4] bg-white p-2 text-left transition hover:border-[#005032] hover:shadow-md active:cursor-grabbing"
            >
              <PresetThumbnail preset={preset} />
              <span className="flex items-center justify-between gap-2 px-1 pb-0.5">
                <span className="font-inter text-xs font-semibold text-[#191c1d]">{preset.nama}</span>
                <span className="font-inter text-[11px] font-semibold text-[#005032] opacity-0 transition group-hover:opacity-100">+ Tambah</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
