"use client";

import { useState } from "react";
import { PetaSebaran } from "@/components/blocks/PetaBlock";
import { TabelBlock } from "@/components/blocks/TabelBlock";
import { TINGGI_GRAFIK, type UkuranBlok } from "@/lib/blocks/types";
import type { RenderedChart } from "@/lib/charts/queries";
import type { ChartResult } from "@/lib/charts/types";
import { BarChartView } from "./BarChartView";
import { DonutChartView } from "./DonutChartView";
import { KartuAngka } from "./KartuAngka";
import { LineChartView } from "./LineChartView";
import { InfoPerhitungan } from "./Penjelasan";
import { ProgresView } from "./ProgresView";
import { formatNumber, paletSeri } from "./chart-utils";

export type ChartData = Pick<RenderedChart, "judul" | "deskripsi" | "template" | "dimensiLabel" | "result" | "tampilan" | "pembanding" | "penjelasan" | "tabel">;

/** Judul grafik dengan ikon ⓘ cara hitung; dipakai blok dashboard dan daftar grafik. */
export function JudulGrafik({ judul, chart, className }: { judul: string; chart: Pick<ChartData, "penjelasan">; className: string }) {
  return (
    <div className="flex items-center gap-1">
      <h3 className={className}>{judul}</h3>
      <InfoPerhitungan penjelasan={chart.penjelasan} />
    </div>
  );
}

/** Tabel rincian; tiap sel angka diberi bar tipis sepanjang nilainya (dibanding nilai terbesar kolomnya). */
function DataTable({
  result,
  dimensiLabel,
  colors,
  bar = false,
  tinggi = 220,
}: {
  result: ChartResult;
  dimensiLabel: string;
  colors: string[];
  bar?: boolean;
  tinggi?: number;
}) {
  const maks = result.series.map((series) => Math.max(0, ...series.values));
  return (
    <div className="overflow-auto rounded-lg border border-[#eceeef]" style={{ maxHeight: Math.round(tinggi * 1.9) }}>
      <table className="w-full border-collapse text-left font-inter text-sm">
        <thead className="sticky top-0 z-[1] bg-[#f8f9fa]">
          <tr>
            <th className="px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.4px] text-[#404943]">{dimensiLabel}</th>
            {result.series.map((series, index) => (
              <th key={series.key} className="px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-[0.4px] text-[#404943]">
                <span className="inline-flex items-center gap-1.5">
                  {bar && result.series.length > 1 ? <span className="size-2 rounded-sm" style={{ backgroundColor: colors[index % colors.length] }} /> : null}
                  {series.label}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.categories.map((category, rowIndex) => (
            <tr key={category} className={`border-t border-[#eceeef] ${rowIndex % 2 ? "bg-[#fafbfb]" : "bg-white"} hover:bg-[#f3f4f6]`}>
              <td className="px-3 py-2 font-medium text-[#191c1d]">{category}</td>
              {result.series.map((series, index) => (
                <td key={series.key} className="px-3 py-2 text-right tabular-nums text-[#191c1d]">
                  {formatNumber(series.values[rowIndex])}
                  {bar ? (
                    <span className="ml-auto mt-1 block h-[3px] w-full max-w-[120px] overflow-hidden rounded-full bg-[#eceeef]">
                      <span
                        className="block h-full rounded-full"
                        style={{ width: `${maks[index] ? (Math.max(0, series.values[rowIndex]) / maks[index]) * 100 : 0}%`, backgroundColor: colors[index % colors.length] }}
                      />
                    </span>
                  ) : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Legend({ result, colors }: { result: ChartResult; colors: string[] }) {
  if (result.series.length < 2) return null;
  return (
    <div className="flex flex-wrap gap-4 pb-3">
      {result.series.map((series, index) => (
        <span key={series.key} className="flex items-center gap-1.5 font-inter text-xs text-[#404943]">
          <span className="size-2.5 rounded-sm" style={{ backgroundColor: colors[index % colors.length] }} />
          {series.label}
        </span>
      ))}
    </div>
  );
}

/**
 * Menggambar grafik sesuai template. Kartu Angka dan Peta membawa kotaknya sendiri, jadi pemanggil
 * tidak perlu membungkusnya (lihat `templateBerkotak` di lib/charts/types).
 */
export function ChartView({ chart, ukuran = "sedang" }: { chart: ChartData; ukuran?: UkuranBlok }) {
  const { template, result, dimensiLabel, tampilan } = chart;
  const tinggi = TINGGI_GRAFIK[ukuran];
  const [showTable, setShowTable] = useState(false);
  const colors = paletSeri(tampilan.warnaSeri);

  if (chart.penjelasan.masalah) {
    return (
      <p className="flex items-start gap-2 rounded-lg border border-[#fde68a] bg-[#fef3c7] px-4 py-3 font-inter text-sm text-[#92400e]">
        <i className="bi bi-exclamation-triangle-fill mt-0.5" aria-hidden="true" />
        <span>
          <strong>{chart.judul}</strong> perlu dicek di Pembuat Grafik: {chart.penjelasan.masalah}.
        </span>
      </p>
    );
  }

  // Tabel Rincian memakai komponen tabel blok dashboard, jadi gaya/format kolomnya sama persis.
  if (template === "RINCIAN") {
    return chart.tabel ? <TabelBlock props={{ ...tampilan.tabel, sumber: "dataset" }} table={chart.tabel} /> : null;
  }

  if (result.categories.length === 0 || result.series.length === 0) {
    return <p className="py-10 text-center font-inter text-sm text-[#6b7280]">Tidak ada data untuk konfigurasi ini.</p>;
  }

  if (template === "KPI") return <KartuAngka judul={chart.judul} result={result} tampilan={tampilan} pembanding={chart.pembanding} penjelasan={chart.penjelasan} ukuran={ukuran} />;
  if (template === "PETA") {
    const data = result.categories.map((name, index) => ({ name, value: result.series[0]?.values[index] ?? 0 }));
    return <PetaSebaran data={data} judul={chart.judul} keterangan={chart.deskripsi} tampilkanTabel={tampilan.tampilkanTabel} judulTabel={`Tabel ${chart.judul}`} />;
  }
  if (template === "TABLE") return <DataTable result={result} dimensiLabel={dimensiLabel} colors={colors} bar tinggi={tinggi} />;
  if (template === "PROGRES") return <ProgresView result={result} tampilan={tampilan} colors={colors} />;

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        {template === "DONUT" ? <span /> : <Legend result={result} colors={colors} />}
        <button
          type="button"
          onClick={() => setShowTable((value) => !value)}
          className="shrink-0 rounded-md border border-[#e5e7eb] px-2 py-1 font-inter text-[11px] font-medium text-[#404943] hover:bg-[#f9fafb]"
        >
          {showTable ? "Lihat Grafik" : "Lihat Tabel"}
        </button>
      </div>
      {showTable ? (
        <DataTable result={result} dimensiLabel={dimensiLabel} colors={colors} />
      ) : template === "BAR" ? (
        <BarChartView result={result} colors={colors} opsi={tampilan} tinggi={tinggi} />
      ) : template === "LINE" ? (
        <LineChartView result={result} colors={colors} opsi={tampilan} tinggi={tinggi} />
      ) : (
        <DonutChartView result={result} colors={colors} tinggi={tinggi} />
      )}
    </div>
  );
}
