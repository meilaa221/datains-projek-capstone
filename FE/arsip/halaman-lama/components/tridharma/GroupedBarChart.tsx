interface GroupedBarChartProps {
  data: { label: string; values: number[] }[];
  colorClassNames: string[];
  maxBarHeight?: number;
}

// Batang berpasangan sederhana, dipakai di Tren Kegiatan dan Tren Kerjasama.
export function GroupedBarChart({ data, colorClassNames, maxBarHeight = 172 }: GroupedBarChartProps) {
  const max = Math.max(...data.flatMap((item) => item.values));

  return (
    <div className="flex h-[200px] items-end justify-center gap-3 px-4">
      {data.map((item) => (
        <div key={item.label} className="flex flex-1 flex-col items-center justify-end">
          <div className="flex w-full max-w-[100px] items-end gap-1">
            {item.values.map((value, index) => (
              <div
                key={colorClassNames[index]}
                className={`flex-1 rounded-t ${colorClassNames[index]}`}
                style={{ height: `${(value / max) * maxBarHeight}px` }}
              />
            ))}
          </div>
          <span className="pt-3 font-manrope text-xs font-medium leading-4 text-[#3f4942]">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
