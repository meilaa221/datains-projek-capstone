"use client";

import { useState } from "react";
import type { TampilanGrafik } from "@/lib/charts/tampilan";
import type { ChartResult } from "@/lib/charts/types";
import { ChartTooltip } from "./ChartTooltip";
import { SERIES_COLORS, formatCompact, formatNumber, niceScale } from "./chart-utils";

/** Tinggi area batang bawaan (ukuran "sedang"). */
export const TINGGI_BAWAAN = 220;
const MAX_BAR = 24;
// Ruang di atas batang tertinggi untuk angkanya.
const LABEL_SPACE = 18;

type Opsi = Pick<TampilanGrafik, "labelNilai" | "orientasi" | "tumpuk">;

/** Mendatar bila kategori banyak atau namanya panjang, agar nama tidak terpotong di bawah batang. */
export function batangMendatar(result: ChartResult, orientasi: Opsi["orientasi"]) {
  if (orientasi !== "otomatis") return orientasi === "mendatar";
  return result.categories.length > 8 || Math.max(0, ...result.categories.map((category) => category.length)) > 12;
}

export function BarChartView({
  result,
  colors = SERIES_COLORS,
  opsi = { labelNilai: true, orientasi: "otomatis", tumpuk: false },
  tinggi = TINGGI_BAWAAN,
}: {
  result: ChartResult;
  colors?: string[];
  opsi?: Opsi;
  /** Tinggi area batang tegak (px); batang mendatar ikut menebal/menipis sebanding. */
  tinggi?: number;
}) {
  const tumpuk = opsi.tumpuk && result.series.length > 1;
  const totals = result.categories.map((_, index) => result.series.reduce((sum, series) => sum + Math.max(0, series.values[index] ?? 0), 0));
  const maxValue = tumpuk ? Math.max(0, ...totals) : Math.max(0, ...result.series.flatMap((series) => series.values));
  const { max, ticks } = niceScale(maxValue);
  // Angka hanya untuk satu seri atau total tumpukan; seri berdampingan cukup lewat tooltip & tabel.
  const labelOf = (index: number) =>
    !opsi.labelNilai ? null : tumpuk ? totals[index] : result.series.length === 1 ? (result.series[0].values[index] ?? 0) : null;

  return batangMendatar(result, opsi.orientasi) ? (
    <Mendatar result={result} colors={colors} max={max} ticks={ticks} tumpuk={tumpuk} labelOf={labelOf} tinggiPlot={tinggi} />
  ) : (
    <Tegak result={result} colors={colors} max={max} ticks={ticks} tumpuk={tumpuk} labelOf={labelOf} tinggiPlot={tinggi} />
  );
}

interface BagianProps {
  result: ChartResult;
  colors: string[];
  max: number;
  ticks: number[];
  tumpuk: boolean;
  labelOf: (index: number) => number | null;
  tinggiPlot: number;
}

function tooltipItems(result: ChartResult, colors: string[], index: number) {
  return result.series.map((series, seriesIndex) => ({ label: series.label, value: series.values[index] ?? 0, color: colors[seriesIndex % colors.length] }));
}

function Tegak({ result, colors, max, ticks, tumpuk, labelOf, tinggiPlot: PLOT_HEIGHT }: BagianProps) {
  const [hover, setHover] = useState<{ category: number; x: number; y: number } | null>(null);
  const tinggi = PLOT_HEIGHT - LABEL_SPACE;
  const persen = (value: number) => `${(Math.max(0, value) / max) * 100}%`;

  return (
    <div className="relative flex gap-2">
      <div className="relative w-10 shrink-0" style={{ height: PLOT_HEIGHT }}>
        {ticks.map((tick) => (
          <span
            key={tick}
            className="absolute right-0 -translate-y-1/2 font-inter text-[11px] tabular-nums leading-none text-[#6b7280]"
            style={{ top: LABEL_SPACE + (1 - tick / max) * tinggi }}
          >
            {formatCompact(tick)}
          </span>
        ))}
      </div>

      <div className="relative min-w-0 flex-1">
        <div className="pointer-events-none absolute inset-x-0 top-0" style={{ height: PLOT_HEIGHT }}>
          {ticks.map((tick) => (
            <div
              key={tick}
              className={`absolute inset-x-0 border-t ${tick === 0 ? "border-[#9ca3af]" : "border-[#eceeef]"}`}
              style={{ top: LABEL_SPACE + (1 - tick / max) * tinggi }}
            />
          ))}
        </div>

        <div className="relative flex" style={{ height: PLOT_HEIGHT }} onMouseLeave={() => setHover(null)}>
          {result.categories.map((category, index) => {
            const label = labelOf(index);
            return (
              <div
                key={category}
                className={`flex flex-1 flex-col items-center justify-end rounded-t-md transition-colors ${hover?.category === index ? "bg-[#f3f4f6]" : ""}`}
                onMouseMove={(event) => {
                  const parent = event.currentTarget.parentElement!.getBoundingClientRect();
                  const self = event.currentTarget.getBoundingClientRect();
                  setHover({ category: index, x: self.left - parent.left + self.width / 2, y: event.clientY - parent.top });
                }}
              >
                {label !== null ? (
                  <span className="pb-1 font-inter text-[11px] font-semibold leading-none text-[#191c1d]">{formatCompact(label)}</span>
                ) : null}
                <div className="flex w-full items-end justify-center gap-[2px]" style={{ height: tinggi }}>
                  {tumpuk ? (
                    // Segmen tumpukan dipisah celah 2px; hanya ujung teratas yang membulat.
                    <div className="flex h-full flex-col-reverse gap-[2px]" style={{ width: `min(${MAX_BAR}px, 70%)` }}>
                      {result.series.map((series, seriesIndex) => (
                        <div
                          key={series.key}
                          className={seriesIndex === result.series.length - 1 ? "rounded-t-[4px]" : ""}
                          style={{ height: persen(series.values[index] ?? 0), backgroundColor: colors[seriesIndex % colors.length] }}
                        />
                      ))}
                    </div>
                  ) : (
                    result.series.map((series, seriesIndex) => (
                      <div
                        key={series.key}
                        className="rounded-t-[4px]"
                        style={{
                          width: `min(${MAX_BAR}px, ${70 / result.series.length}%)`,
                          height: persen(series.values[index] ?? 0),
                          backgroundColor: colors[seriesIndex % colors.length],
                        }}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
          {hover ? <ChartTooltip title={result.categories[hover.category]} x={hover.x} y={hover.y} items={tooltipItems(result, colors, hover.category)} /> : null}
        </div>

        <div className="flex h-6 pt-1.5">
          {result.categories.map((category) => (
            <span key={category} title={category} className="min-w-0 flex-1 truncate px-0.5 text-center font-inter text-[11px] text-[#404943]">
              {category}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Mendatar({ result, colors, max, ticks, tumpuk, labelOf, tinggiPlot }: BagianProps) {
  const [hover, setHover] = useState<{ category: number; x: number; y: number } | null>(null);
  const skala = tinggiPlot / TINGGI_BAWAAN;
  const tebal = Math.round((tumpuk || result.series.length === 1 ? 16 : Math.max(8, Math.min(14, 28 / result.series.length))) * skala);
  const lebar = (value: number) => `${(Math.max(0, value) / max) * 100}%`;

  return (
    <div className="relative flex flex-col gap-1" onMouseLeave={() => setHover(null)}>
      {result.categories.map((category, index) => {
        const label = labelOf(index);
        return (
          <div
            key={category}
            className={`grid grid-cols-[minmax(80px,35%)_minmax(0,1fr)] items-center gap-3 rounded-md px-1 py-1.5 transition-colors ${hover?.category === index ? "bg-[#f3f4f6]" : ""}`}
            onMouseMove={(event) => {
              const parent = event.currentTarget.parentElement!.getBoundingClientRect();
              setHover({ category: index, x: event.clientX - parent.left, y: event.currentTarget.getBoundingClientRect().top - parent.top });
            }}
          >
            <span title={category} className="truncate text-right font-inter text-xs text-[#404943]">
              {category}
            </span>
            <div className="flex min-w-0 items-center gap-2">
              <div className="relative min-w-0 flex-1">
                {tumpuk ? (
                  <div className="flex gap-[2px]" style={{ height: tebal, width: lebar(totals(result, index)) }}>
                    {result.series.map((series, seriesIndex) => (
                      <div
                        key={series.key}
                        className={seriesIndex === result.series.length - 1 ? "rounded-r-[4px]" : ""}
                        style={{ flexGrow: Math.max(0, series.values[index] ?? 0), flexBasis: 0, backgroundColor: colors[seriesIndex % colors.length] }}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col gap-[2px]">
                    {result.series.map((series, seriesIndex) => (
                      <div
                        key={series.key}
                        className="rounded-r-[4px]"
                        style={{ height: tebal, width: lebar(series.values[index] ?? 0), backgroundColor: colors[seriesIndex % colors.length] }}
                      />
                    ))}
                  </div>
                )}
              </div>
              {label !== null ? <span className="w-12 shrink-0 font-inter text-xs font-semibold tabular-nums text-[#191c1d]">{formatNumber(label)}</span> : null}
            </div>
          </div>
        );
      })}

      <div className="grid grid-cols-[minmax(80px,35%)_minmax(0,1fr)] gap-3 border-t border-[#eceeef] px-1 pt-1.5">
        <span />
        <div className="relative h-4" style={{ marginRight: labelOf(0) !== null ? 56 : 0 }}>
          {ticks.map((tick) => (
            <span
              key={tick}
              className="absolute -translate-x-1/2 font-inter text-[11px] tabular-nums leading-none text-[#6b7280] first:translate-x-0"
              style={{ left: `${(tick / max) * 100}%` }}
            >
              {formatCompact(tick)}
            </span>
          ))}
        </div>
      </div>

      {hover ? <ChartTooltip title={result.categories[hover.category]} x={hover.x} y={hover.y} items={tooltipItems(result, colors, hover.category)} /> : null}
    </div>
  );
}

function totals(result: ChartResult, index: number) {
  return result.series.reduce((sum, series) => sum + Math.max(0, series.values[index] ?? 0), 0);
}
