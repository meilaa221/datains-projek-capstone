import Link from "next/link";

interface ProgramRow {
  name: string;
  level: string;
  faculty: string;
  status: string;
  statusClass: string;
}

const rows: ProgramRow[] = [
  {
    name: "Radiologi",
    level: "D3",
    faculty: "Ilmu Kesehatan",
    status: "Unggul",
    statusClass: "bg-emerald-100 text-emerald-800",
  },
  {
    name: "Manajemen Bisnis",
    level: "S1 - Internasional",
    faculty: "Bisnis & Ekonomi",
    status: "A",
    statusClass: "bg-blue-100 text-blue-700",
  },
  {
    name: "Bioteknologi",
    level: "S2 - Riset",
    faculty: "Teknik & Teknologi",
    status: "Unggul",
    statusClass: "bg-emerald-100 text-emerald-800",
  },
  {
    name: "Psikologi Klinis",
    level: "S1 - Reguler",
    faculty: "Ilmu Sosial",
    status: "Unggul",
    statusClass: "bg-emerald-100 text-emerald-800",
  },
];

export function AccreditationTable() {
  return (
    <div className="flex flex-col gap-8 rounded-2xl border border-[#f1f5f9] bg-white p-[33px] drop-shadow-[0px_4px_2px_rgba(0,0,0,0.25)]">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-abhaya text-2xl leading-8 text-emerald-900">
            Status Akreditasi Program Studi
          </h2>
          <p className="text-sm text-slate-400">Rincian Per Departemen</p>
        </div>
        <Link
          href="/program-studi"
          className="text-xs font-bold text-emerald-900 underline underline-offset-2"
        >
          Rincian Lengkap
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#f1f5f9]">
              <th className="pb-4 text-[10px] font-bold uppercase tracking-[1px] text-slate-400">
                Program Studi
              </th>
              <th className="pb-4 text-[10px] font-bold uppercase tracking-[1px] text-slate-400">
                Fakultas
              </th>
              <th className="pb-4 text-right text-[10px] font-bold uppercase tracking-[1px] text-slate-400">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr
                key={row.name}
                className={index > 0 ? "border-t border-[#f8fafc]" : ""}
              >
                <td className="py-4">
                  <p className="text-sm font-bold text-emerald-900">
                    {row.name}
                  </p>
                  <p className="text-[10px] text-slate-400">{row.level}</p>
                </td>
                <td className="py-4 text-xs text-slate-600">{row.faculty}</td>
                <td className="py-4 text-right">
                  <span
                    className={`inline-flex rounded-sm px-2 py-1 text-[10px] font-extrabold uppercase ${row.statusClass}`}
                  >
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
