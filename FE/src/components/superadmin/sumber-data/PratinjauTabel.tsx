import type { DatasetColumn } from "@/lib/charts/types";

/** Tabel pratinjau hasil query/file, dengan penanda kolom mana yang jadi kategori dan mana yang jadi nilai. */
export function PratinjauTabel({
  hasil,
  kosong,
  catatan = "Pratinjau maksimal 20 baris pertama.",
}: {
  hasil: { kolom: DatasetColumn[]; kolomAsli: string[]; rows: Record<string, unknown>[] };
  kosong: string;
  catatan?: string;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[#d1d5db] bg-white">
      <table className="w-full border-collapse text-left font-inter text-xs">
        <thead className="bg-[#eff4ff]">
          <tr>
            {hasil.kolom.map((column) => (
              <th key={column.key} className="whitespace-nowrap px-3 py-2 font-semibold text-[#191c1d]">
                {column.label}
                <span
                  className={`ml-2 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                    column.tipe === "ukuran" ? "bg-[#dcfce7] text-[#166534]" : "bg-[#dbeafe] text-[#1d4ed8]"
                  }`}
                >
                  {column.tipe === "ukuran" ? "nilai" : "kategori"}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {hasil.rows.map((row, index) => (
            <tr key={index} className="border-t border-[#e5e7eb]">
              {hasil.kolomAsli.map((name) => (
                <td key={name} className="whitespace-nowrap px-3 py-1.5 text-[#404943]">
                  {row[name] === null || row[name] === undefined ? <span className="text-[#9ca3af]">—</span> : String(row[name])}
                </td>
              ))}
            </tr>
          ))}
          {hasil.rows.length === 0 ? (
            <tr>
              <td colSpan={hasil.kolom.length} className="px-3 py-4 text-center text-[#6b7280]">
                {kosong}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
      <p className="border-t border-[#e5e7eb] px-3 py-2 font-inter text-[11px] text-[#6b7280]">{catatan}</p>
    </div>
  );
}
