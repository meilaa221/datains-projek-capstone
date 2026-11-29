import { hexAlpha, type TampilanGrafik } from "@/lib/charts/tampilan";
import type { ChartResult } from "@/lib/charts/types";

const formatId = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });

/** Daftar bar progres per kategori (template PROGRES); nilai dari seri pertama. */
export function ProgresView({ result, tampilan, colors }: { result: ChartResult; tampilan: TampilanGrafik; colors: string[] }) {
  const values = result.series[0]?.values ?? [];
  const total = values.reduce((sum, value) => sum + value, 0);
  const terbesar = Math.max(0, ...values);

  const items = result.categories.map((label, index) => {
    const value = values[index] ?? 0;
    const persen =
      tampilan.skala === "persen" ? value : tampilan.skala === "total" ? (total ? (value / total) * 100 : 0) : terbesar ? (value / terbesar) * 100 : 0;
    const nilai =
      tampilan.skala === "persen"
        ? `${formatId.format(value)}%`
        : tampilan.skala === "total"
          ? `${formatId.format(value)} (${formatId.format(Math.round(persen))}%)`
          : formatId.format(value);
    return { label, nilai, persen: Math.min(100, Math.max(0, persen)), warna: colors[index % colors.length] };
  });

  if (tampilan.gayaProgres === "tumpuk") {
    const jumlah = items.reduce((sum, item) => sum + item.persen, 0);
    return (
      <div className="flex flex-col gap-4">
        <div className="flex h-8 w-full gap-[2px] overflow-hidden rounded-full bg-[#f2f4f5]">
          {items.map((item) => {
            const bagian = jumlah ? (item.persen / jumlah) * 100 : 0;
            return (
              <div
                key={item.label}
                title={`${item.label}: ${item.nilai}`}
                className="flex h-full items-center justify-center font-manrope text-[11px] font-bold text-white"
                style={{ width: `${bagian}%`, backgroundColor: item.warna }}
              >
                {/* Angka di dalam segmen hanya bila muat; selebihnya lewat keterangan di bawah. */}
                {bagian >= 9 ? `${Math.round(bagian)}%` : null}
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-4">
          {items.map((item) => (
            <span key={item.label} className="flex items-center gap-2 font-manrope text-sm text-[#191c1d]">
              <span className="size-3 rounded-full" style={{ backgroundColor: item.warna }} />
              {item.label} · {item.nilai}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {items.map((item) => (
        <li key={item.label} className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-3 font-manrope text-sm">
            <span className="flex min-w-0 items-center gap-2 font-semibold text-[#191c1d]">
              <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.warna }} />
              <span className="truncate" title={item.label}>
                {item.label}
              </span>
            </span>
            <span className="shrink-0 font-bold tabular-nums text-[#191c1d]">{item.nilai}</span>
          </div>
          {/* Lintasan = versi muda warna yang sama, agar sisa kapasitas tetap terbaca. */}
          <div className="h-2.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: hexAlpha(item.warna, 0.15) }}>
            <div className="h-full rounded-full transition-[width]" style={{ width: `${item.persen}%`, backgroundColor: item.warna }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
