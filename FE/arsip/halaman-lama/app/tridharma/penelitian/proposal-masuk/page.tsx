import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { NavButtons } from "@/components/tridharma/NavButtons";
import { ProposalBarChart } from "@/components/tridharma/ProposalBarChart";
import { ProposalFakultasTable, type ProposalFakultasRow } from "@/components/tridharma/ProposalFakultasTable";
import { ProposalFilter } from "@/components/tridharma/ProposalFilter";

const chartData: { tahun: string; values: [number, number, number, number] }[] = [
  { tahun: "2021", values: [290, 160, 1048, 123] },
  { tahun: "2022", values: [340, 220, 815, 158] },
  { tahun: "2023", values: [409, 250, 903, 163] },
  { tahun: "2024", values: [440, 280, 980, 180] },
  { tahun: "2025", values: [480, 310, 1050, 200] },
  { tahun: "2026", values: [520, 350, 1140, 230] },
];

const tableRows: ProposalFakultasRow[] = [
  { fakultas: "Pertanian", values: [113, 159, 138, 150, 165, 180] },
  { fakultas: "Peternakan", values: [60, 41, 28, 35, 42, 50] },
  { fakultas: "Ekonomi dan Bisnis", values: [160, 180, 192, 210, 230, 255] },
  { fakultas: "Hukum", values: [123, 158, 163, 180, 200, 230] },
  { fakultas: "Kedokteran dan Ilmu Kesehatan", values: [113, 226, 223, 245, 270, 300] },
  { fakultas: "Keguruan dan Ilmu Pendidikan", values: [290, 340, 409, 450, 500, 560] },
];

export default function ProposalMasukPage() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="Penelitian dan Pengabdian"
        description="Dashboard ini menyajikan informasi jumlah proposal masuk 5 tahun terakhir dan rincian per fakultas dalam periode tahunan."
      />

      <ProposalFilter />

      <ProposalBarChart
        title="Jumlah Proposal Masuk"
        subtitle="Akumulasi data dari 5 tahun terakhir (2021-2026)"
        legend={["Pertanian", "Peternakan", "LPPM", "Hukum"]}
        data={chartData}
      />

      <ProposalFakultasTable title="Data Jumlah Proposal Masuk" rows={tableRows} />

      <NavButtons back="/tridharma/penelitian" next="/tridharma/penelitian/proposal-didanai" />
    </DashboardShell>
  );
}
