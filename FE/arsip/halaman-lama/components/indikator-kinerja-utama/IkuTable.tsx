import Link from "next/link";

type Tier = "good" | "warning" | "critical";

interface IkuRow {
  no: number;
  name: string;
  capaian: number;
  tier: Tier;
}

const rows: IkuRow[] = [
  { no: 1, name: "IKU 1: Kelulusan tepat waktu", capaian: 88, tier: "good" },
  { no: 2, name: "IKU 2: Kesiapan lulusan", capaian: 79, tier: "good" },
  { no: 3, name: "IKU 3: Aktifitas mahasiswa", capaian: 41, tier: "critical" },
  { no: 4, name: "IKU 4: Rekognisi dosen", capaian: 67, tier: "warning" },
  { no: 5, name: "IKU 5: Kemitraan", capaian: 73, tier: "good" },
  { no: 6, name: "IKU 6: Publikasi ilmiah", capaian: 38, tier: "critical" },
  { no: 7, name: "IKU 7: Keberlanjutan SDGs", capaian: 60, tier: "warning" },
  { no: 8, name: "IKU 8: Keterlibatan kebijakan", capaian: 45, tier: "critical" },
  { no: 9, name: "IKU 9: Kemandirian pendapatan", capaian: 84, tier: "good" },
  { no: 10, name: "IKU 10: Integritas ZI/WBK", capaian: 80, tier: "good" },
  { no: 11, name: "IKU 11: Akuntabilitas", capaian: 83, tier: "good" },
];

const tierStyles: Record<
  Tier,
  { badgeBg: string; badgeText: string; valueText: string; barColor: string }
> = {
  good: {
    badgeBg: "bg-[#85f8c4]",
    badgeText: "text-[#006948]",
    valueText: "text-[#545f73]",
    barColor: "bg-[#545f73]",
  },
  warning: {
    badgeBg: "bg-[#d9e6dd]",
    badgeText: "text-[#535f58]",
    valueText: "text-[#535f58]",
    barColor: "bg-[#6b7770]",
  },
  critical: {
    badgeBg: "bg-[#ffdad6]",
    badgeText: "text-[#ba1a1a]",
    valueText: "text-[#ba1a1a]",
    barColor: "bg-[#ba1a1a]",
  },
};

export function IkuTable() {
  return (
    <div className="overflow-hidden rounded-lg border border-[#bccac0] bg-white shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)]">
      <div className="border-b border-[#bccac0] bg-[#eff4ff] px-6 py-4">
        <h2 className="font-manrope text-2xl font-semibold text-[#006948]">
          Status Capaian IKU
        </h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#bccac0] bg-[#eff4ff]">
              <th className="w-20 px-6 py-4 text-xs font-medium uppercase tracking-[0.6px] text-[#3d4a42]">
                No.
              </th>
              <th className="px-6 py-4 text-xs font-medium uppercase tracking-[0.6px] text-[#3d4a42]">
                Nama IKU
              </th>
              <th className="px-6 py-4 text-right text-xs font-medium uppercase tracking-[0.6px] text-[#3d4a42]">
                Capaian
              </th>
              <th className="w-40 px-6 py-4 text-xs font-medium uppercase tracking-[0.6px] text-[#3d4a42]">
                Progress
              </th>
              <th className="w-24 px-6 py-4" aria-hidden />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const style = tierStyles[row.tier];
              return (
                <tr
                  key={row.no}
                  className={index > 0 ? "border-t border-[#bccac0]" : ""}
                >
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-sm px-2 py-[3px] text-xs font-bold tracking-[0.6px] ${style.badgeBg} ${style.badgeText}`}
                    >
                      {row.no}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-base font-semibold text-[#0b1c30]">
                    {row.name}
                  </td>
                  <td className={`px-6 py-4 text-right text-base font-bold ${style.valueText}`}>
                    {row.capaian}%
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-2 w-28 overflow-hidden rounded-full bg-[#dce9ff]">
                      <div
                        className={`h-full rounded-full ${style.barColor}`}
                        style={{ width: `${row.capaian}%` }}
                      />
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Link
                      href={`/indikator-kinerja-utama/iku-${row.no}`}
                      aria-label={`Lihat detail ${row.name}`}
                    >
                      <img
                        src="/indikator-kinerja-utama/icon-row-action.svg"
                        alt=""
                        className="h-[45px] w-24"
                      />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
