"use client";

import { useState } from "react";
import type { ChartResult } from "@/lib/charts/types";
import { SERIES_COLORS, formatNumber } from "./chart-utils";

const RADIUS = 40;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 1.2;
// Lebih dari 8 kategori dilipat ke "Lainnya" agar warna tidak perlu diputar ulang.
const MAX_SLICES = 8;

export function DonutChartView({ result, colors = SERIES_COLORS, tinggi = 220 }: { result: ChartResult; colors?: string[]; tinggi?: number }) {
  // Diameter donut mengikuti ukuran blok (bawaan 192px pada tinggi 220).
  const diameter = Math.round(tinggi * 0.875);
  const [hover, setHover] = useState<number | null>(null);
  const values = result.series[0]?.values ?? [];

  let slices = result.categories.map((category, index) => ({ label: category, value: values[index] ?? 0 }));
  if (slices.length > MAX_SLICES) {
    const kept = [...slices].sort((a, b) => b.value - a.value).slice(0, MAX_SLICES - 1);
    const lainnya = slices.filter((slice) => !kept.includes(slice)).reduce((sum, slice) => sum + slice.value, 0);
    slices = [...kept, { label: "Lainnya", value: lainnya }];
  }

  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const lengths = slices.map((slice) => (total > 0 ? (slice.value / total) * CIRCUMFERENCE : 0));
  const arcs = slices.map((slice, index) => ({
    ...slice,
    index,
    length: lengths[index],
    start: lengths.slice(0, index).reduce((sum, length) => sum + length, 0),
  }));

  const active = hover !== null ? arcs[hover] : null;

  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <div className="relative shrink-0" style={{ width: diameter, height: diameter }}>
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" role="img" aria-label="Grafik donut">
          {arcs.map((arc) => (
            <circle
              key={arc.label}
              cx="50"
              cy="50"
              r={RADIUS}
              fill="none"
              stroke={colors[arc.index % colors.length]}
              strokeWidth={hover === arc.index ? 17 : 15}
              strokeOpacity={hover === null || hover === arc.index ? 1 : 0.35}
              strokeDasharray={`${Math.max(0, arc.length - GAP)} ${CIRCUMFERENCE}`}
              strokeDashoffset={-arc.start}
              onMouseEnter={() => setHover(arc.index)}
              onMouseLeave={() => setHover(null)}
              className="cursor-pointer transition-[stroke-width,stroke-opacity]"
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-inter text-2xl font-bold text-[#191c1d]">
            {formatNumber(active ? active.value : total)}
          </span>
          <span className="max-w-[110px] truncate font-inter text-xs text-[#6b7280]">{active ? active.label : "Total"}</span>
        </div>
      </div>

      <ul className="flex min-w-[180px] flex-col gap-2">
        {arcs.map((arc) => (
          <li
            key={arc.label}
            onMouseEnter={() => setHover(arc.index)}
            onMouseLeave={() => setHover(null)}
            className={`flex items-center justify-between gap-6 rounded-md px-2 py-1.5 font-inter text-sm transition-opacity ${hover === arc.index ? "bg-[#f3f4f6]" : ""} ${
              hover !== null && hover !== arc.index ? "opacity-50" : ""
            }`}
          >
            <span className="flex items-center gap-2 text-[#191c1d]">
              <span className="size-3 shrink-0 rounded-[3px]" style={{ backgroundColor: colors[arc.index % colors.length] }} />
              {arc.label}
            </span>
            <span className="tabular-nums text-[#404943]">
              {formatNumber(arc.value)}{" "}
              <span className="text-[#9ca3af]">({total > 0 ? Math.round((arc.value / total) * 100) : 0}%)</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
