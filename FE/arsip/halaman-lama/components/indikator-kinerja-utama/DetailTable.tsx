interface DetailTableProps {
  headers: string[];
  rows: string[][];
  totalRow?: string[];
}

export function DetailTable({ headers, rows, totalRow }: DetailTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-[#2e8b57]">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-[#2e8b57]">
              {headers.map((header) => (
                <th
                  key={header}
                  className="border border-[#2e8b57] px-4 py-3 font-manrope text-sm font-bold text-white"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="border border-[#2e8b57] px-4 py-3 align-top font-manrope text-sm text-[#0b1c30]"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {totalRow ? (
            <tfoot>
              <tr className="bg-[#2e8b57]">
                {totalRow.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="border border-[#2e8b57] px-4 py-3 font-manrope text-sm font-bold text-white"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
    </div>
  );
}
