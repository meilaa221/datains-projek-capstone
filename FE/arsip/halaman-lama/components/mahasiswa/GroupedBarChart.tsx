interface BarSeries {
  label: string;
  colorClassName: string;
}

interface GroupedBarChartProps {
  categories: string[];
  series: BarSeries[];
  data: number[][];
  yAxisMax: number;
  yAxisStep: number;
  formatValue?: (value: number) => string;
  formatAxis?: (value: number) => string;
  barColorOverride?: (seriesIndex: number, categoryIndex: number) => string | undefined;
  boldCategoryIndex?: number;
  height?: number;
}

const LABEL_SPACE = 20;

export function GroupedBarChart({
  categories,
  series,
  data,
  yAxisMax,
  yAxisStep,
  formatValue = (v) => v.toLocaleString("id-ID"),
  formatAxis = (v) => v.toLocaleString("id-ID"),
  barColorOverride,
  boldCategoryIndex,
  height = 260,
}: GroupedBarChartProps) {
  const ticks: number[] = [];
  for (let v = 0; v <= yAxisMax; v += yAxisStep) ticks.push(v);
  const sortedTicks = ticks.slice().reverse();
  const barAreaHeight = height - LABEL_SPACE;

  return (
    <div className="flex gap-3">
      <div
        className="flex shrink-0 flex-col justify-between text-right text-xs text-slate-400"
        style={{ height }}
      >
        {sortedTicks.map((t) => (
          <span key={t}>{formatAxis(t)}</span>
        ))}
      </div>

      <div className="flex flex-1 flex-col">
        <div className="flex items-end gap-4 border-l border-slate-200" style={{ height }}>
          {categories.map((category, categoryIndex) => (
            <div
              key={category}
              className="flex flex-1 items-end justify-center gap-1.5"
              style={{ height }}
            >
              {series.map((s, seriesIndex) => {
                const value = data[seriesIndex]?.[categoryIndex] ?? 0;
                const barHeight = Math.max(2, (value / yAxisMax) * barAreaHeight);
                const color =
                  barColorOverride?.(seriesIndex, categoryIndex) ?? s.colorClassName;
                return (
                  <div
                    key={s.label}
                    className="flex flex-1 flex-col items-center justify-end"
                    style={{ height }}
                  >
                    <span
                      className="pb-1 text-xs font-semibold text-slate-600"
                      style={{ height: LABEL_SPACE }}
                    >
                      {formatValue(value)}
                    </span>
                    <div
                      className={`w-full max-w-10 shrink-0 rounded-t ${color}`}
                      style={{ height: barHeight }}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="mt-2 flex gap-4 border-t border-slate-200 pt-2">
          {categories.map((category, categoryIndex) => (
            <div key={category} className="flex-1 text-center">
              <span
                className={`text-xs ${
                  categoryIndex === boldCategoryIndex
                    ? "font-bold text-[#191c1d]"
                    : "text-slate-500"
                }`}
              >
                {category}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
