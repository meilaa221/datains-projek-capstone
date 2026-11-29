const gridlinePositions = ["16.67%", "37.5%", "58.33%", "79.17%", "100%"];

const valueLabels = [
  { value: "5.200", left: "4.5%", top: "66.7%" },
  { value: "5.600", left: "24.7%", top: "55.7%" },
  { value: "6.100", left: "45%", top: "37%" },
  { value: "6.600", left: "65.2%", top: "22.4%" },
  { value: "7.000", left: "85.4%", top: "14.9%" },
];

const yearLabels = ["2022", "2023", "2024", "2025", "2026"];

export function EnrollmentGrowthChart() {
  return (
    <div className="col-span-1 flex flex-col gap-8 rounded-xl border border-[#f1f5f9] bg-white px-[33px] pb-16 pt-8 drop-shadow-[0px_4px_2px_rgba(0,0,0,0.25)] lg:col-span-2">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-abhaya text-2xl leading-8 text-emerald-900">
            Pertumbuhan Pendaftaran
          </h2>
          <p className="text-sm text-slate-400">
            Tren Pendaftaran Tahunan (2020 - 2024)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="size-3 rounded-full bg-emerald-500" />
          <span className="text-xs font-bold text-slate-600">
            Mahasiswa Baru
          </span>
        </div>
      </div>

      <div className="relative h-[240px] w-full">
        {gridlinePositions.map((top) => (
          <img
            key={top}
            src="/dashboard/chart-gridline.svg"
            alt=""
            className="absolute inset-x-0 h-px w-full"
            style={{ top }}
          />
        ))}

        <img
          src="/dashboard/chart-area-fill.svg"
          alt=""
          className="absolute inset-x-[5%] top-[23%] h-3/4 w-[90%]"
        />
        <img
          src="/dashboard/chart-line.svg"
          alt="Grafik tren pendaftaran mahasiswa 2022 sampai 2026"
          className="absolute inset-x-[5%] top-[23%] h-1/2 w-[90%]"
        />

        {valueLabels.map((point) => (
          <span
            key={point.value}
            className="absolute -translate-y-1/2 whitespace-nowrap text-[10px] font-bold text-emerald-700"
            style={{ left: point.left, top: point.top }}
          >
            {point.value}
          </span>
        ))}

        <div className="absolute inset-x-2 -bottom-6 flex items-start justify-between">
          {yearLabels.map((year) => (
            <span
              key={year}
              className="text-[10px] font-bold uppercase tracking-[1px] text-slate-400"
            >
              {year}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
