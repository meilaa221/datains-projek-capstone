import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { NavButtons } from "@/components/tridharma/NavButtons";
import { ProposalBarChart } from "@/components/tridharma/ProposalBarChart";
import { ProposalFakultasTable, type ProposalFakultasRow } from "@/components/tridharma/ProposalFakultasTable";

const chartData: { tahun: string; values: [number, number, number, number] }[] = [
  { tahun: "2022", values: [375, 180, 975, 60] },
  { tahun: "2023", values: [450, 225, 1050, 75] },
  { tahun: "2024", values: [525, 300, 825, 150] },
  { tahun: "2025", values: [630, 345, 915, 180] },
  { tahun: "2026", values: [675, 420, 1020, 225] },
];

const tableRows: ProposalFakultasRow[] = [
  { fakultas: "Pertanian", values: [113, 159, 138, 0, 0, 0] },
  { fakultas: "Peternakan", values: [60, 41, 28, 0, 0, 0] },
  { fakultas: "Ekonomi dan Bisnis", values: [160, 180, 192, 0, 0, 0] },
  { fakultas: "Hukum", values: [123, 158, 163, 0, 0, 0] },
  { fakultas: "Kedokteran dan Ilmu Kesehatan", values: [113, 226, 223, 0, 0, 0] },
  { fakultas: "Keguruan dan Ilmu Pendidikan", values: [290, 340, 409, 0, 0, 0] },
];

const rincian = [
  { tahun: "2021", masuk: 2027, kuota: 1886, didanai: 1352 },
  { tahun: "2022", masuk: 2066, kuota: 1299, didanai: 976 },
  { tahun: "2023", masuk: 2222, kuota: 1350, didanai: 1084 },
  { tahun: "2024", masuk: 0, kuota: 1351, didanai: 0 },
  { tahun: "2025", masuk: 0, kuota: 1064, didanai: 0 },
  { tahun: "2026", masuk: 0, kuota: 868, didanai: 0 },
];

const sectionHeading = "font-inter text-2xl font-semibold leading-8 tracking-[-0.24px] text-[#003421]";
const sectionSubheading = "font-inter text-base leading-6 text-[#404943]";
const headerCellClassName = "px-6 py-4 font-inter text-xs font-bold leading-4 tracking-[0.6px] text-[#404943]";

export default function ProposalDidanaiPage() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="Penelitian dan Pengabdian"
        description="Dashboard ini menyajikan informasi jumlah proposal yang didanai selama 5 tahun terakhir serta sebaran per fakultas dalam periode tahunan serta perbandingan proposal masuk, kuota, dan proposal diterima."
      />

      <ProposalBarChart
        title="Jumlah Proposal Didanai"
        subtitle="Akumulasi data dari 5 tahun terakhir (2022-2026)"
        legend={["Pertanian", "Peternakan", "UNJA", "Hukum"]}
        data={chartData}
        showValues={false}
      />

      <ProposalFakultasTable title="Data Jumlah Proposal Didanai" rows={tableRows} />

      <section className="flex flex-col gap-8 rounded-3xl border border-[#bfc9c1] bg-white px-[33px] pb-[81px] pt-[33px] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
        <div>
          <h2 className={sectionHeading}>Tren Jumlah Proposal (2021-2026)</h2>
          <p className={sectionSubheading}>Visualisasi perbandingan proposal masuk, kuota, dan proposal diterima.</p>
        </div>
        <div className="overflow-hidden rounded-xl">
          <img
            src="/tridharma/penelitian/chart-tren-proposal.png"
            alt="Grafik tren proposal masuk, kuota proposal, dan proposal diterima tahun 2021-2026"
            className="aspect-[890/497.14] w-full object-cover"
          />
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-[#bfc9c1] bg-white pb-[49px] pt-[33px] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
        <div className="border-b border-[#bfc9c1] px-8 pb-[33px] pt-8">
          <h2 className={sectionHeading}>Data Rincian Proposal (2021-2026)</h2>
          <p className={sectionSubheading}>Rincian perbandingan kuota dan realisasi pendanaan tahunan.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead className="border-b border-[#bfc9c1] bg-[#eff4ff]">
              <tr>
                <th className={headerCellClassName}>TAHUN</th>
                <th className={`${headerCellClassName} text-center`}>PROPOSAL MASUK</th>
                <th className={`${headerCellClassName} text-center`}>KUOTA PROPOSAL</th>
                <th className={`${headerCellClassName} bg-[rgba(174,241,205,0.2)] text-right text-[#003421]`}>
                  PROPOSAL DIDANAI
                </th>
              </tr>
            </thead>
            <tbody>
              {rincian.map((row) => (
                <tr key={row.tahun} className="border-t border-[rgba(191,201,193,0.3)] first:border-t-0">
                  <td className="px-6 py-4 font-inter text-base font-bold leading-6 text-[#003421]">{row.tahun}</td>
                  <td className="px-6 py-[18px] text-center font-inter text-sm leading-5 text-[#0b1c30]">{row.masuk}</td>
                  <td className="px-6 py-[18px] text-center font-inter text-sm leading-5 text-[#0b1c30]">{row.kuota}</td>
                  <td className="bg-[rgba(174,241,205,0.1)] px-6 py-4 text-right font-inter text-base font-bold leading-6 text-[#003421]">
                    {row.didanai}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <NavButtons back="/tridharma/penelitian/proposal-masuk" />
    </DashboardShell>
  );
}
