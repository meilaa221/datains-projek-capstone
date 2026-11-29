import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { FilterBar } from "@/components/mahasiswa/FilterBar";
import { GroupedBarChart } from "@/components/mahasiswa/GroupedBarChart";

interface FacultyRow {
  fakultas: string;
  pendaftar: number;
  lulus: number;
  registrasi: number;
  rasio: string;
  rasioClassName: string;
}

const facultyRows: FacultyRow[] = [
  {
    fakultas: "Teknik",
    pendaftar: 4250,
    lulus: 240,
    registrasi: 225,
    rasio: "1:18",
    rasioClassName: "bg-red-100 text-red-700",
  },
  {
    fakultas: "Ekonomi & Bisnis",
    pendaftar: 2100,
    lulus: 180,
    registrasi: 172,
    rasio: "1:12",
    rasioClassName: "bg-emerald-100 text-emerald-800",
  },
  {
    fakultas: "Ilmu Komputer",
    pendaftar: 3800,
    lulus: 320,
    registrasi: 290,
    rasio: "1:12",
    rasioClassName: "bg-red-100 text-red-700",
  },
  {
    fakultas: "Kedokteran",
    pendaftar: 1950,
    lulus: 210,
    registrasi: 200,
    rasio: "1:9",
    rasioClassName: "bg-slate-100 text-slate-600",
  },
  {
    fakultas: "Hukum",
    pendaftar: 1200,
    lulus: 150,
    registrasi: 135,
    rasio: "1:8",
    rasioClassName: "bg-slate-100 text-slate-600",
  },
];

export default function MahasiswaBaruPage() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="Tren Penerimaan Mahasiswa Baru"
        description="Menyajikan perkembangan jumlah mahasiswa baru sebagai indikator pertumbuhan institusi."
        descriptionClassName="max-w-3xl pt-2 font-manrope text-base leading-[26px] text-[#3f4942]"
      />

      <FilterBar />

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#191c1d]">Tren Mahasiswa Baru per Tahun</h2>
          <span className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className="size-2.5 rounded-full bg-emerald-600" /> Mahasiswa Baru
          </span>
        </div>

        <GroupedBarChart
          categories={["2022", "2023", "2024", "2025", "2026"]}
          series={[{ label: "Mahasiswa Baru", colorClassName: "bg-emerald-600" }]}
          data={[[3200, 3500, 3800, 4000, 4150]]}
          yAxisMax={5000}
          yAxisStep={1000}
          formatValue={(v) => v.toLocaleString("id-ID")}
          formatAxis={(v) => (v >= 1000 ? `${v / 1000}k` : `${v}`)}
          barColorOverride={(_, categoryIndex) =>
            categoryIndex === 4 ? "bg-[#00432b]" : undefined
          }
          boldCategoryIndex={4}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-xl font-bold text-[#191c1d]">Rincian Penerimaan per Fakultas</h2>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left">
            <thead>
              <tr className="bg-slate-50">
                <th className="w-16 px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                  No
                </th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                  Fakultas
                </th>
                <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-500">
                  Pendaftar
                </th>
                <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-500">
                  Lulus
                </th>
                <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-500">
                  Registrasi
                </th>
                <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-500">
                  Rasio (1:X)
                </th>
              </tr>
            </thead>
            <tbody>
              {facultyRows.map((row, index) => (
                <tr key={row.fakultas} className="border-b border-slate-100">
                  <td className="px-4 py-4 text-sm text-slate-500">{index + 1}</td>
                  <td className="px-4 py-4 text-sm font-bold text-[#191c1d]">{row.fakultas}</td>
                  <td className="px-4 py-4 text-right text-sm text-slate-700">
                    {row.pendaftar.toLocaleString("id-ID")}
                  </td>
                  <td className="px-4 py-4 text-right text-sm text-slate-700">{row.lulus}</td>
                  <td className="px-4 py-4 text-right text-sm text-slate-700">
                    {row.registrasi}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${row.rasioClassName}`}
                    >
                      {row.rasio}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-slate-500">Menampilkan 5 dari 12 Fakultas</p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Halaman sebelumnya"
              className="flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-400"
            >
              ‹
            </button>
            <button
              type="button"
              className="flex size-9 items-center justify-center rounded-lg bg-[#005032] text-sm font-bold text-white"
            >
              1
            </button>
            <button
              type="button"
              className="flex size-9 items-center justify-center rounded-lg border border-slate-200 text-sm text-[#191c1d]"
            >
              2
            </button>
            <button
              type="button"
              className="flex size-9 items-center justify-center rounded-lg border border-slate-200 text-sm text-[#191c1d]"
            >
              3
            </button>
            <button
              type="button"
              aria-label="Halaman berikutnya"
              className="flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-400"
            >
              ›
            </button>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
