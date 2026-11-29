"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { presetDariGrafik } from "@/lib/blocks/presets";
import type { RenderedChart } from "@/lib/charts/queries";
import { TEMPLATE_RULES } from "@/lib/charts/types";
import { PresetThumbnail } from "./block-preview";

/** "semua", "tanpa" (tanpa folder), atau id folder. */
type Pilihan = "semua" | "tanpa" | string;

/**
 * Grafik & Kartu Angka tersimpan dari Pembuat Grafik, per folder. Klik atau seret ke halaman:
 * blok yang dibuat langsung berisi grafik itu, tanpa perlu memilihnya lewat Edit isi.
 */
export function FolderGrafikPalette({
  charts,
  folders,
  onPick,
  onDragStart,
  onDragEnd,
}: {
  charts: (RenderedChart & { folderId: string | null })[];
  folders: { id: string; nama: string }[];
  onPick: (presetId: string) => void;
  onDragStart: (presetId: string) => void;
  onDragEnd: () => void;
}) {
  const [aktif, setAktif] = useState<Pilihan>(folders[0]?.id ?? "semua");
  const [cari, setCari] = useState("");

  const tampil = useMemo(() => {
    const kata = cari.trim().toLowerCase();
    return charts
      .filter((chart) => (aktif === "semua" ? true : aktif === "tanpa" ? !chart.folderId : chart.folderId === aktif))
      .filter((chart) => !kata || chart.judul.toLowerCase().includes(kata))
      .sort((a, b) => a.judul.localeCompare(b.judul, "id"));
  }, [charts, aktif, cari]);

  const jumlah = (pilihan: Pilihan) => charts.filter((chart) => (pilihan === "tanpa" ? !chart.folderId : chart.folderId === pilihan)).length;
  const kolomClassName =
    "w-full rounded-lg border border-[#d1d5db] bg-white px-3 py-2 font-inter text-sm text-[#191c1d] focus:border-[#005032] focus:outline-none focus:ring-2 focus:ring-[#005032]/15";

  if (!charts.length) {
    return (
      <div className="flex flex-col gap-2 rounded-lg bg-[#f9fafb] px-3 py-4 text-center font-inter text-xs text-[#404943]">
        Belum ada grafik tersimpan.
        <Link href="/superadmin/grafik/baru" className="font-semibold text-[#005032] hover:underline">
          Buat di Pembuat Grafik →
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Dropdown, bukan deretan tombol: folder bisa banyak (mis. satu per IKU) dan tombolnya mendorong daftar grafik keluar layar. */}
      <select value={aktif} onChange={(event) => setAktif(event.target.value)} aria-label="Folder grafik" className={kolomClassName}>
        {folders.map((folder) => (
          <option key={folder.id} value={folder.id}>
            {folder.nama} ({jumlah(folder.id)})
          </option>
        ))}
        <option value="tanpa">Tanpa folder ({jumlah("tanpa")})</option>
        <option value="semua">Semua ({charts.length})</option>
      </select>
      <input
        type="search"
        value={cari}
        onChange={(event) => setCari(event.target.value)}
        placeholder="Cari grafik..."
        aria-label="Cari grafik tersimpan"
        className={kolomClassName}
      />

      {tampil.length ? (
        <ul className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 lg:max-h-[calc(100vh-19rem)] lg:flex-col lg:overflow-x-visible lg:overflow-y-auto">
          {tampil.map((chart) => {
            const preset = presetDariGrafik(chart);
            return (
              <li key={chart.id} className="shrink-0">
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
                    <span className="min-w-0">
                      <span className="block truncate font-inter text-xs font-semibold text-[#191c1d]">{chart.judul}</span>
                      <span className="block font-inter text-[11px] text-[#6b7280]">{TEMPLATE_RULES[chart.template].label}</span>
                    </span>
                    <span className="shrink-0 font-inter text-[11px] font-semibold text-[#005032] opacity-0 transition group-hover:opacity-100">+ Tambah</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-lg bg-[#f9fafb] px-3 py-4 text-center font-inter text-xs text-[#6b7280]">
          {cari ? "Tidak ada grafik yang cocok." : "Folder ini masih kosong."}
        </p>
      )}
    </div>
  );
}
