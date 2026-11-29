export const publikasiSeries = [
  { label: "Internasional", bgClassName: "bg-[#005032]", textClassName: "text-[#005032]" },
  { label: "Nasional", bgClassName: "bg-[#2d8a66]", textClassName: "text-[#2d8a66]" },
  { label: "Prosiding", bgClassName: "bg-[#8db6a5]", textClassName: "text-[#8db6a5]" },
];

const MAX_BAR_HEIGHT = 110;

export function PublikasiTrendChart({
  data,
}: {
  data: { tahun: string; values: [number, number, number] }[];
}) {
  const max = Math.max(...data.flatMap((item) => item.values));

  return (
    <div className="overflow-x-auto">
      <div className="flex h-64 min-w-[480px] items-end justify-between border-b border-[#bec9c0] px-4">
        {data.map((item) => (
          <div key={item.tahun} className="flex flex-1 flex-col items-center">
            <div className="flex h-48 items-end justify-center gap-1">
              {item.values.map((value, index) => (
                <div key={publikasiSeries[index].label} className="flex flex-col items-center gap-1">
                  <span
                    className={`font-manrope text-[9px] font-bold leading-[13.5px] ${publikasiSeries[index].textClassName}`}
                  >
                    {value}
                  </span>
                  <div
                    className={`w-3 rounded-t-[2px] ${publikasiSeries[index].bgClassName}`}
                    style={{ height: `${(value / max) * MAX_BAR_HEIGHT}px` }}
                  />
                </div>
              ))}
            </div>
            <span className="pb-1 pt-2 font-manrope text-xs font-medium leading-4 text-[#3f4942]">
              {item.tahun}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
