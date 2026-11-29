const TAHUN = ["2021", "2022", "2023", "2024", "2025", "2026"];

export interface ProposalFakultasRow {
  fakultas: string;
  values: [number, number, number, number, number, number];
}

const headerClassName = "px-4 py-4 font-inter text-xs font-bold leading-4 tracking-[0.6px] text-[#404943]";

export function ProposalFakultasTable({
  title,
  rows,
}: {
  title: string;
  rows: ProposalFakultasRow[];
}) {
  const columnTotals = TAHUN.map((_, index) => rows.reduce((sum, row) => sum + row.values[index], 0));
  const grandTotal = columnTotals.reduce((sum, value) => sum + value, 0);

  return (
    <section className="overflow-hidden rounded-3xl border border-[#bfc9c1] bg-white pb-[17px] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#bfc9c1] px-8 pb-[33px] pt-8">
        <div>
          <h2 className="font-inter text-2xl font-semibold leading-8 tracking-[-0.24px] text-[#003421]">{title}</h2>
          <p className="font-inter text-base leading-6 text-[#404943]">Detail data per fakultas dan periode tahunan.</p>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg bg-[#eff4ff] px-4 py-2 font-alan text-sm font-bold leading-5 text-[#003421] hover:bg-[#e2eaff]"
          >
            <img src="/tridharma/penelitian/icon-export.svg" alt="" className="size-3" />
            Ekspor CSV
          </button>
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg bg-[#003421] px-4 py-2 font-alan text-sm font-bold leading-5 text-white hover:bg-[#004d33]"
          >
            <img src="/tridharma/penelitian/icon-print.svg" alt="" className="h-[13.5px] w-[15px]" />
            Cetak Laporan
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left">
          <thead className="border-b border-[#bfc9c1] bg-[#eff4ff]">
            <tr>
              <th className={`${headerClassName} w-20 px-6`}>#NO</th>
              <th className={`${headerClassName} px-6`}>FAKULTAS</th>
              {TAHUN.map((tahun) => (
                <th key={tahun} className={`${headerClassName} text-center`}>
                  {tahun}
                </th>
              ))}
              <th className={`${headerClassName} bg-[rgba(174,241,205,0.2)] px-6 text-[#003421]`}>TOTAL</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.fakultas} className="border-t border-[rgba(191,201,193,0.3)] first:border-t-0">
                <td className="px-6 py-4 font-alan text-base font-bold leading-6 text-[#404943]">{index + 1}</td>
                <td className="px-6 py-4 font-alan text-base font-bold uppercase leading-6 text-[#003421]">
                  {row.fakultas}
                </td>
                {row.values.map((value, valueIndex) => (
                  <td key={TAHUN[valueIndex]} className="px-4 py-4 text-center font-inter text-sm leading-5 text-[#0b1c30]">
                    {value}
                  </td>
                ))}
                <td className="bg-[rgba(174,241,205,0.1)] px-6 py-4 font-alan text-base font-bold leading-6 text-[#003421]">
                  {row.values.reduce((sum, value) => sum + value, 0)}
                </td>
              </tr>
            ))}
            <tr className="border-t border-[rgba(191,201,193,0.3)] bg-[rgba(0,52,33,0.05)]">
              <td
                colSpan={2}
                className="px-6 py-[18px] text-center font-alan text-base font-bold uppercase leading-6 tracking-[1.6px] text-[#003421]"
              >
                Total Keseluruhan
              </td>
              {columnTotals.map((value, index) => (
                <td key={TAHUN[index]} className="px-4 py-[18px] text-center font-alan text-base font-bold leading-6 text-[#003421]">
                  {value}
                </td>
              ))}
              <td className="bg-[#003421] px-6 py-4 font-alan text-xl font-bold leading-7 text-white">{grandTotal}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
