"use client";

import { formatNumber } from "./chart-utils";

export interface TooltipItem {
  label: string;
  value: number;
  color: string;
}

export function ChartTooltip({ title, items, x, y }: { title: string; items: TooltipItem[]; x: number; y: number }) {
  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute z-10 min-w-[140px] -translate-x-1/2 -translate-y-full rounded-lg border border-[#e5e7eb] bg-white px-3 py-2 shadow-[0px_8px_20px_rgba(0,0,0,0.12)]"
      style={{ left: x, top: y - 8 }}
    >
      <p className="pb-1 font-inter text-xs font-semibold text-[#191c1d]">{title}</p>
      {items.map((item) => (
        <p key={item.label} className="flex items-center justify-between gap-4 font-inter text-xs text-[#404943]">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full" style={{ backgroundColor: item.color }} />
            {item.label}
          </span>
          <span className="font-semibold tabular-nums text-[#191c1d]">{formatNumber(item.value)}</span>
        </p>
      ))}
    </div>
  );
}
