import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { FilterBar } from "@/components/mahasiswa/FilterBar";
import { StatCard } from "@/components/mahasiswa/StatCard";
import {
  PeopleIcon,
  CheckCircleIcon,
  PauseCircleIcon,
  XCircleIcon,
} from "@/components/mahasiswa/StatusIcons";
import { GroupedBarChart } from "@/components/mahasiswa/GroupedBarChart";
import { Pagination } from "@/components/program-studi/Pagination";

const prodiRows = [
  { jurusan: "S1 Teknik Informatika", fakultas: "Teknik", aktif: 1200, cuti: 45, nonAktif: 12, total: 1257 },
  { jurusan: "S1 Sistem Informasi", fakultas: "Teknik", aktif: 980, cuti: 30, nonAktif: 8, total: 1018 },
  { jurusan: "S1 Manajemen", fakultas: "Ekonomi", aktif: 1450, cuti: 60, nonAktif: 25, total: 1535 },
  { jurusan: "S1 Akuntansi", fakultas: "Ekonomi", aktif: 1100, cuti: 40, nonAktif: 15, total: 1155 },
  { jurusan: "S1 Kedokteran Umum", fakultas: "Kedokteran", aktif: 600, cuti: 10, nonAktif: 2, total: 612 },
];

const totalRow = {
  aktif: prodiRows.reduce((sum, r) => sum + r.aktif, 0),
  cuti: prodiRows.reduce((sum, r) => sum + r.cuti, 0),
  nonAktif: prodiRows.reduce((sum, r) => sum + r.nonAktif, 0),
  total: prodiRows.reduce((sum, r) => sum + r.total, 0),
};

export default function JumlahMahasiswaPage() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="Jumlah Mahasiswa"
        description="Menampilkan jumlah mahasiswa, tren pertumbuhan, dan distribusi mahasiswa berdasarkan program studi serta status akademik."
        descriptionClassName="max-w-3xl pt-2 font-manrope text-base leading-[26px] text-[#3f4942]"
      />

      <FilterBar />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Registrasi"
          value="12,450"
          icon={<PeopleIcon className="size-6 text-[#005032]" />}
          borderColorClassName="bg-gradient-to-r from-slate-200 to-[#005032]"
        />
        <StatCard
          label="Aktif"
          value="11,800"
          valueColorClassName="text-[#005032]"
          icon={
            <span className="flex size-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircleIcon className="size-5" />
            </span>
          }
          borderColorClassName="bg-[#005032]"
        />
        <StatCard
          label="Cuti"
          value="450"
          valueColorClassName="text-[#4a6a6a]"
          icon={
            <span className="flex size-8 items-center justify-center rounded-full bg-[#e8f0f0] text-[#2d5a5a]">
              <PauseCircleIcon className="size-5" />
            </span>
          }
          borderColorClassName="bg-[#f4a9a0]"
        />
        <StatCard
          label="Non Aktif"
          value="200"
          icon={
            <span className="flex size-8 items-center justify-center rounded-full bg-red-100 text-red-600">
              <XCircleIcon className="size-5" />
            </span>
          }
          borderColorClassName="bg-[#191c1d]"
        />
      </section>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#191c1d]">Tren Status Mahasiswa per Tahun</h2>
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-[#005032]" /> Aktif
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-[#f4a9a0]" /> Cuti
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-[#191c1d]" /> Non Aktif
            </span>
          </div>
        </div>

        <GroupedBarChart
          categories={["2023", "2024", "2025", "2026"]}
          series={[
            { label: "Aktif", colorClassName: "bg-[#005032]" },
            { label: "Cuti", colorClassName: "bg-[#f4a9a0]" },
            { label: "Non Aktif", colorClassName: "bg-[#191c1d]" },
          ]}
          data={[
            [1100, 1600, 3200, 3800],
            [150, 200, 250, 100],
            [60, 80, 120, 40],
          ]}
          yAxisMax={4000}
          yAxisStep={1000}
          formatValue={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${v}`)}
          formatAxis={(v) => (v >= 1000 ? `${v / 1000}k` : `${v}`)}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-xl font-bold text-[#191c1d]">Rincian Data Program Studi</h2>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                  Jurusan
                </th>
                <th className="py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                  Fakultas
                </th>
                <th className="py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-500">
                  Aktif
                </th>
                <th className="py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-500">
                  Cuti
                </th>
                <th className="py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-500">
                  Non Aktif
                </th>
                <th className="py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-500">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {prodiRows.map((row) => (
                <tr key={row.jurusan} className="border-b border-slate-100">
                  <td className="py-4 text-sm font-bold text-[#191c1d]">{row.jurusan}</td>
                  <td className="py-4 text-sm text-slate-600">{row.fakultas}</td>
                  <td className="py-4 text-right text-sm text-slate-700">
                    {row.aktif.toLocaleString("id-ID")}
                  </td>
                  <td className="py-4 text-right text-sm text-slate-700">
                    {row.cuti.toLocaleString("id-ID")}
                  </td>
                  <td className="py-4 text-right text-sm text-red-600">{row.nonAktif}</td>
                  <td className="py-4 text-right text-sm font-bold text-[#191c1d]">
                    {row.total.toLocaleString("id-ID")}
                  </td>
                </tr>
              ))}
              <tr className="bg-emerald-50/60">
                <td className="py-4 text-sm font-bold text-[#005032]" colSpan={2}>
                  Total Keseluruhan (Tampil)
                </td>
                <td className="py-4 text-right text-sm font-bold text-[#191c1d]">
                  {totalRow.aktif.toLocaleString("id-ID")}
                </td>
                <td className="py-4 text-right text-sm font-bold text-[#191c1d]">
                  {totalRow.cuti.toLocaleString("id-ID")}
                </td>
                <td className="py-4 text-right text-sm font-bold text-red-600">
                  {totalRow.nonAktif}
                </td>
                <td className="py-4 text-right text-sm font-bold text-[#005032]">
                  {totalRow.total.toLocaleString("id-ID")}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <Pagination />
      </div>
    </DashboardShell>
  );
}
