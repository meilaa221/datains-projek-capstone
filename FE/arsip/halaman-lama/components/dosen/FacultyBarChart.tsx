const series = [
  { label: "S1", colorClassName: "bg-[rgba(0,107,68,0.4)]" },
  { label: "S2", colorClassName: "bg-[#006b44]" },
  { label: "S3", colorClassName: "bg-[rgba(0,107,68,0.7)]" },
];

const MAX_BAR_HEIGHT = 160;

export function FacultyBarChart({
  data,
}: {
  data: { fakultas: string; values: [number, number, number] }[];
}) {
  const max = Math.max(...data.flatMap((item) => item.values));

  return (
    <div className="flex flex-col gap-6 overflow-x-auto">
      <div className="flex h-64 min-w-[600px] items-end justify-between border-b border-[#bec9c0] px-4">
        {data.map((item) => (
          <div key={item.fakultas} className="flex flex-1 flex-col items-center gap-[7.75px]">
            <div className="flex items-end justify-center gap-1">
              {item.values.map((value, index) => (
                <div
                  key={series[index].label}
                  className={`relative w-3 ${series[index].colorClassName} ${index === 1 ? "rounded-t-[2px]" : ""}`}
                  style={{ height: `${(value / max) * MAX_BAR_HEIGHT}px` }}
                >
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 font-manrope text-[8px] font-bold leading-3 text-[#3f4942]">
                    {value}
                  </span>
                </div>
              ))}
            </div>
            <span className="font-manrope text-[10px] font-semibold leading-[12.5px] text-[#191c1d]">
              {item.fakultas}
            </span>
          </div>
        ))}
      </div>

      <div className="flex justify-center gap-6">
        {series.map((item) => (
          <span
            key={item.label}
            className="flex items-center gap-2 font-manrope text-[10px] font-medium leading-[15px] text-[#191c1d]"
          >
            <span className={`size-3 rounded-[2px] ${item.colorClassName}`} />
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
