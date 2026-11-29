"use client";

import { useEffect, useRef, useState } from "react";

// Palet kategorikal yang sudah divalidasi (skill dataviz, mode terang). Urutan tetap, tidak diputar ulang.
export const SERIES_COLORS = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#008300", "#4a3aa7", "#e34948"];

/** Palet grafik: warna seri pilihan admin menimpa palet bawaan sesuai urutan. */
export function paletSeri(warnaSeri: string[] = []) {
  return SERIES_COLORS.map((color, index) => warnaSeri[index] || color);
}

const numberFormat = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
const compactFormat = new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 });

export const formatNumber = (value: number) => numberFormat.format(value);
export const formatCompact = (value: number) => (Math.abs(value) >= 10000 ? compactFormat.format(value) : numberFormat.format(value));

/** Batas atas sumbu dan langkah grid yang "rapi" (1, 2, 2.5, 5 × 10^n). */
export function niceScale(maxValue: number, tickCount = 4) {
  if (maxValue <= 0) return { max: 1, ticks: [0, 1] };
  const rawStep = maxValue / tickCount;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((candidate) => candidate >= rawStep) ?? rawStep;
  const max = Math.ceil(maxValue / step) * step;
  const ticks: number[] = [];
  for (let tick = 0; tick <= max + step / 2; tick += step) ticks.push(Math.round(tick * 1000) / 1000);
  return { max, ticks };
}

/** Lebar elemen yang selalu mengikuti ukuran container, untuk grafik SVG yang tajam di semua lebar. */
export function useElementWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}
