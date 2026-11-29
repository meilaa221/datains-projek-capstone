type StatusKind = "UNGGUL" | "BAIK SEKALI" | "BAIK";

interface ProdiRow {
  no: string;
  name: string;
  faculty: string;
  level: string;
  status: StatusKind;
  institution: string;
  validUntil: string;
  warning?: boolean;
}

const rows: ProdiRow[] = [
  {
    no: "01",
    name: "Informatika",
    faculty: "Teknik",
    level: "S1",
    status: "UNGGUL",
    institution: "BAN-PT",
    validUntil: "12 Des 2028",
  },
  {
    no: "02",
    name: "Manajemen Bisnis",
    faculty: "Ekonomi & Bisnis",
    level: "S2",
    status: "BAIK SEKALI",
    institution: "FIBAA",
    validUntil: "15 Mar 2027",
  },
  {
    no: "03",
    name: "Seni Rupa",
    faculty: "Desain & Seni",
    level: "D3",
    status: "BAIK",
    institution: "BAN-PT",
    validUntil: "20 Mei 2026",
    warning: true,
  },
  {
    no: "04",
    name: "Kedokteran Umum",
    faculty: "Kedokteran",
    level: "S1",
    status: "UNGGUL",
    institution: "LAM-PTKes",
    validUntil: "08 Okt 2029",
  },
  {
    no: "05",
    name: "Teknik Sipil",
    faculty: "Teknik",
    level: "S1",
    status: "UNGGUL",
    institution: "BAN-PT",
    validUntil: "22 Jan 2026",
  },
];

const statusStyles: Record<StatusKind, { bg: string; border: string; dot: string; text: string }> = {
  UNGGUL: {
    bg: "bg-[#dcfce7]",
    border: "border-[#bbf7d0]",
    dot: "bg-[#16a34a]",
    text: "text-[#166534]",
  },
  "BAIK SEKALI": {
    bg: "bg-[#dbeafe]",
    border: "border-[#bfdbfe]",
    dot: "bg-[#2563eb]",
    text: "text-[#1e40af]",
  },
  BAIK: {
    bg: "bg-[#fef3c7]",
    border: "border-[#fde68a]",
    dot: "bg-[#d97706]",
    text: "text-[#92400e]",
  },
};

export function ProdiTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] border-collapse text-left">
        <thead>
          <tr className="border-b border-[#bec9c0] bg-[#f2f4f5]">
            <th className="px-6 py-4 font-manrope text-sm font-semibold text-[#3f4942]">
              No.
            </th>
            <th className="px-6 py-4 font-manrope text-sm font-semibold text-[#3f4942]">
              Nama Program Studi
            </th>
            <th className="px-6 py-4 font-manrope text-sm font-semibold text-[#3f4942]">
              Fakultas
            </th>
            <th className="px-6 py-4 font-manrope text-sm font-semibold text-[#3f4942]">
              Jenjang
            </th>
            <th className="px-6 py-4 font-manrope text-sm font-semibold text-[#3f4942]">
              Status
            </th>
            <th className="px-6 py-4 font-manrope text-sm font-semibold text-[#3f4942]">
              Lembaga
            </th>
            <th className="px-6 py-4 font-manrope text-sm font-semibold text-[#3f4942]">
              Masa Berlaku
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const status = statusStyles[row.status];
            return (
              <tr
                key={row.no}
                className={`${index > 0 ? "border-t border-[#bec9c0]" : ""} ${
                  row.warning ? "bg-[rgba(255,218,214,0.05)]" : ""
                }`}
              >
                <td className="px-6 py-4">
                  <span
                    className={`flex size-8 items-center justify-center rounded-md font-manrope text-xs font-bold text-white ${
                      row.warning ? "bg-[#b8191f]" : "bg-[#006b44]"
                    }`}
                  >
                    {row.no}
                  </span>
                </td>
                <td className="px-6 py-4 font-manrope text-base font-bold text-[#191c1d]">
                  {row.name}
                </td>
                <td className="px-6 py-4 font-manrope text-base text-[#3f4942]">
                  {row.faculty}
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex rounded bg-[#e1e3e4] px-2 py-1 font-manrope text-[11px] font-extrabold uppercase text-[#191c1d]">
                    {row.level}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-manrope text-[11px] font-extrabold uppercase ${status.bg} ${status.border} ${status.text}`}
                  >
                    <span className={`size-2 rounded-full ${status.dot}`} />
                    {row.status}
                  </span>
                </td>
                <td className="px-6 py-4 font-manrope text-xs font-bold text-[#3f4942]">
                  {row.institution}
                </td>
                <td className="px-6 py-4">
                  {row.warning ? (
                    <span className="flex items-center gap-2 font-manrope text-xs font-bold text-[#ba1a1a]">
                      <img
                        src="/program-studi/icon-warning-small.svg"
                        alt=""
                        className="h-[13.3px] w-3"
                      />
                      {row.validUntil}
                    </span>
                  ) : (
                    <span className="font-manrope text-xs font-medium text-[#3f4942]">
                      {row.validUntil}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
