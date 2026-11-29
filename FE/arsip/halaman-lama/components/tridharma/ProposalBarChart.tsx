export const proposalSeries = [
  { key: "pertanian", bgClassName: "bg-[#f97316]", textClassName: "text-[#ea580c]" },
  { key: "peternakan", bgClassName: "bg-[#22c55e]", textClassName: "text-[#16a34a]" },
  { key: "lppm", bgClassName: "bg-[#facc15]", textClassName: "text-[#ca8a04]" },
  { key: "hukum", bgClassName: "bg-[#3b82f6]", textClassName: "text-[#3b82f6]" },
];

const AXIS_MAX = 1500;
const AXIS_TICKS = [1500, 1000, 500, 0];
const PLOT_HEIGHT = 250;

interface ProposalBarChartProps {
  title: string;
  subtitle: string;
  legend: [string, string, string, string];
  data: { tahun: string; values: [number, number, number, number] }[];
  showValues?: boolean;
}

export function ProposalBarChart({ title, subtitle, legend, data, showValues = true }: ProposalBarChartProps) {
  return (
    <section className="flex flex-col gap-8 rounded-3xl border border-[#bfc9c1] bg-white p-[33px]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-inter text-2xl font-semibold leading-8 tracking-[-0.24px] text-[#003421]">{title}</h2>
          <p className="font-inter text-base leading-6 text-[#404943]">{subtitle}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Unduh grafik"
            className="flex size-[34px] items-center justify-center rounded-lg border border-[#bfc9c1] hover:bg-[#f2f4f5]"
          >
            <img src="/tridharma/penelitian/icon-download.svg" alt="" className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Opsi lainnya"
            className="flex h-[34px] w-[22px] items-center justify-center rounded-lg border border-[#bfc9c1] hover:bg-[#f2f4f5]"
          >
            <img src="/tridharma/penelitian/icon-more.svg" alt="" className="h-4 w-1" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="relative flex min-w-[600px] border-b border-[#bfc9c1] pb-4 pt-10">
          <div
            className="flex flex-col justify-between pr-4 font-alan text-[10px] font-bold leading-[15px] text-[#404943]"
            style={{ height: PLOT_HEIGHT }}
          >
            {AXIS_TICKS.map((tick) => (
              <span key={tick}>{tick}</span>
            ))}
          </div>

          <div className="relative flex flex-1">
            <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col justify-between" style={{ height: PLOT_HEIGHT }}>
              {AXIS_TICKS.map((tick) => (
                <div key={tick} className="border-t border-dashed border-[#eceeef]" />
              ))}
            </div>

            {data.map((item) => (
              <div key={item.tahun} className="relative flex flex-1 flex-col items-center">
                <div className="flex items-end gap-1" style={{ height: PLOT_HEIGHT }}>
                  {item.values.map((value, index) => (
                    <div
                      key={proposalSeries[index].key}
                      className={`relative w-2 rounded-t ${proposalSeries[index].bgClassName}`}
                      style={{ height: `${(value / AXIS_MAX) * PLOT_HEIGHT}px` }}
                    >
                      {showValues ? (
                        <span
                          className={`absolute -top-4 left-1/2 -translate-x-1/2 font-alan text-[9px] font-bold leading-[13.5px] ${proposalSeries[index].textClassName}`}
                        >
                          {value}
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>
                <span className="pt-4 font-alan text-xs font-bold leading-4 text-[#003421]">{item.tahun}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-6 pt-2">
        {legend.map((label, index) => (
          <span
            key={label}
            className="flex items-center gap-2 font-alan text-[11px] font-bold uppercase leading-[16.5px] tracking-[0.275px] text-[#404943]"
          >
            <span className={`size-3 rounded-full ${proposalSeries[index].bgClassName}`} />
            {label}
          </span>
        ))}
      </div>
    </section>
  );
}
