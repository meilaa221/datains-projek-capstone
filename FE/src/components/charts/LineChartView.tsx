"use client";

import { useState } from "react";
import type { TampilanGrafik } from "@/lib/charts/tampilan";
import type { ChartResult } from "@/lib/charts/types";
import { ChartTooltip } from "./ChartTooltip";
import { SERIES_COLORS, formatCompact, niceScale, useElementWidth } from "./chart-utils";

const AXIS_WIDTH = 44;
const PAD_X = 16;
const PAD_TOP = 16;
// Ruang kanan untuk angka di ujung garis.
const END_LABEL = 44;

export function LineChartView({
  result,
  colors = SERIES_COLORS,
  opsi = { area: true, labelNilai: true },
  tinggi: PLOT_HEIGHT = 220,
}: {
  result: ChartResult;
  colors?: string[];
  opsi?: Pick<TampilanGrafik, "area" | "labelNilai">;
  /** Tinggi area garis (px). */
  tinggi?: number;
}) {
  const [containerRef, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const maxValue = Math.max(0, ...result.series.flatMap((series) => series.values));
  const { max, ticks } = niceScale(maxValue);

  const count = result.categories.length;
  const plotWidth = Math.max(0, width - AXIS_WIDTH - PAD_X * 2 - (opsi.labelNilai ? END_LABEL : 0));
  // Label sumbu X dijarangkan bila rapat (± 56px per label).
  const langkahLabel = Math.max(1, Math.ceil(count / Math.max(1, Math.floor(plotWidth / 56))));
  // Area hanya untuk satu seri; area beberapa seri saling menimpa dan warnanya jadi keruh.
  const pakaiArea = opsi.area && result.series.length === 1;
  const xOf = (index: number) => AXIS_WIDTH + PAD_X + (count <= 1 ? plotWidth / 2 : (index / (count - 1)) * plotWidth);
  const yOf = (value: number) => PAD_TOP + PLOT_HEIGHT - (value / max) * PLOT_HEIGHT;

  return (
    <div ref={containerRef} className="relative w-full min-w-0 overflow-hidden" onMouseLeave={() => setHover(null)}>
      {width > 0 ? (
        <svg width={width} height={PLOT_HEIGHT + PAD_TOP + 28} role="img" aria-label="Grafik garis">
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={AXIS_WIDTH}
                x2={width}
                y1={yOf(tick)}
                y2={yOf(tick)}
                stroke={tick === 0 ? "#9ca3af" : "#eceeef"}
              />
              <text x={AXIS_WIDTH - 8} y={yOf(tick)} textAnchor="end" dominantBaseline="middle" className="fill-[#6b7280] font-inter text-[11px]">
                {formatCompact(tick)}
              </text>
            </g>
          ))}

          {hover !== null ? (
            <line x1={xOf(hover)} x2={xOf(hover)} y1={PAD_TOP} y2={PAD_TOP + PLOT_HEIGHT} stroke="#9ca3af" strokeWidth={1} />
          ) : null}

          {pakaiArea
            ? result.series.map((series, seriesIndex) => (
                <polygon
                  key={`area-${series.key}`}
                  fill={colors[seriesIndex % colors.length]}
                  fillOpacity={0.1}
                  points={[
                    `${xOf(0)},${yOf(0)}`,
                    ...series.values.map((value, index) => `${xOf(index)},${yOf(value)}`),
                    `${xOf(series.values.length - 1)},${yOf(0)}`,
                  ].join(" ")}
                />
              ))
            : null}

          {result.series.map((series, seriesIndex) => (
            <g key={series.key}>
              <polyline
                fill="none"
                stroke={colors[seriesIndex % colors.length]}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                points={series.values.map((value, index) => `${xOf(index)},${yOf(value)}`).join(" ")}
              />
              {series.values.map((value, index) => (
                <circle
                  key={index}
                  cx={xOf(index)}
                  cy={yOf(value)}
                  r={hover === index ? 5.5 : count > 12 && index !== count - 1 ? 0 : 4}
                  fill={colors[seriesIndex % colors.length]}
                  stroke="#ffffff"
                  strokeWidth={2}
                />
              ))}
            </g>
          ))}

          {opsi.labelNilai
            ? result.series.map((series) => {
                const last = series.values.length - 1;
                return last >= 0 ? (
                  <text key={`akhir-${series.key}`} x={xOf(last) + 10} y={yOf(series.values[last])} dominantBaseline="middle" className="fill-[#191c1d] font-inter text-[11px] font-semibold">
                    {formatCompact(series.values[last])}
                  </text>
                ) : null;
              })
            : null}

          {result.categories.map((category, index) =>
            index % langkahLabel === 0 || index === count - 1 ? (
              <text key={category} x={xOf(index)} y={PAD_TOP + PLOT_HEIGHT + 18} textAnchor="middle" className="fill-[#404943] font-inter text-[11px]">
                {category}
              </text>
            ) : null,
          )}

          {result.categories.map((category, index) => {
            const half = count <= 1 ? plotWidth / 2 : plotWidth / (count - 1) / 2;
            return (
              <rect
                key={category}
                x={xOf(index) - half}
                y={0}
                width={half * 2}
                height={PLOT_HEIGHT + PAD_TOP}
                fill="transparent"
                onMouseEnter={() => setHover(index)}
              />
            );
          })}
        </svg>
      ) : (
        <div style={{ height: PLOT_HEIGHT + PAD_TOP + 28 }} />
      )}

      {hover !== null ? (
        <ChartTooltip
          title={result.categories[hover]}
          x={xOf(hover)}
          y={Math.min(...result.series.map((series) => yOf(series.values[hover])))}
          items={result.series.map((series, index) => ({ label: series.label, value: series.values[hover], color: colors[index % colors.length] }))}
        />
      ) : null}
    </div>
  );
}
