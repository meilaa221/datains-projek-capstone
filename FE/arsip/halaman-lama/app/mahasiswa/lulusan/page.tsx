import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { FilterBar } from "@/components/mahasiswa/FilterBar";
import { GroupedBarChart } from "@/components/mahasiswa/GroupedBarChart";

const years = ["2022", "2023", "2024", "2025", "2026"];

const pivotRows = [
  { jenjang: "Diploma III", values: [138, 132, 167, 167, 22], total: 626 },
  { jenjang: "Diploma IV", values: [21, 8, 12, 77, 30], total: 148 },
  { jenjang: "Profesi", values: [671, 642, 3918, 11161, 1321], total: 17713 },
  { jenjang: "Sarjana", values: [4733, 4716, 4763, 5397, 2218], total: 21827 },
  { jenjang: "Magister", values: [631, 497, 508, 439, 188], total: 2263 },
  { jenjang: "Doktor", values: [42, 64, 80, 78, 42], total: 306 },
];
const columnTotals = [6236, 6059, 9448, 17319, 3821];
const grandTotal = 42883;

const tepatWaktu = [1240, 1580, 1420, 1890, 2140];
const terlambat = [310, 240, 380, 210, 190];
const totalTepatWaktu = tepatWaktu.reduce((a, b) => a + b, 0);

const programRows = [
  { prodi: "Teknik Informatika", fakultas: "Ilmu Komputer", jenjang: "S1", tepat: 450, terlambat: 32, total: 482 },
  { prodi: "Manajemen", fakultas: "Ekonomi & Bisnis", jenjang: "S1", tepat: 620, terlambat: 45, total: 665 },
  { prodi: "Teknik Industri", fakultas: "Teknik", jenjang: "S1", tepat: 380, terlambat: 58, total: 438 },
  { prodi: "Akuntansi", fakultas: "Ekonomi & Bisnis", jenjang: "S1", tepat: 510, terlambat: 22, total: 532 },
  { prodi: "Sistem Informasi", fakultas: "Ilmu Komputer", jenjang: "S1", tepat: 290, terlambat: 15, total: 305 },
  { prodi: "Ilmu Hukum", fakultas: "Hukum", jenjang: "S1", tepat: 415, terlambat: 82, total: 497 },
];

export default function LulusanPage() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="Tren Kelulusan"
        description="Menampilkan data dan tren lulusan untuk mendukung evaluasi dan perencanaan akademik."
        descriptionClassName="max-w-3xl pt-2 font-manrope text-base leading-[26px] text-[#3f4942]"
      />

      <FilterBar />

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#191c1d]">Tabel Jumlah Lulusan Mahasiswa</h2>
        </div>

        <div className="mb-4 flex items-center justify-between rounded-lg bg-blue-50/60 px-4 py-3">
          <p className="text-sm font-medium text-slate-700">
            Rincian Data Per Program Studi (5 Tahun Terakhir)
          </p>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Cari prodi..."
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
            />
            <button
              type="button"
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600"
            >
              Urutkan
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                  No.
                </th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                  Jenjang Pendidikan
                </th>
                {years.map((y) => (
                  <th
                    key={y}
                    className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-500"
                  >
                    {y}
                  </th>
                ))}
                <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-500">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {pivotRows.map((row, index) => (
                <tr key={row.jenjang} className="border-b border-slate-100">
                  <td className="px-4 py-3 text-sm text-slate-500">{index + 1}</td>
                  <td className="px-4 py-3 text-sm font-bold text-[#191c1d]">{row.jenjang}</td>
                  {row.values.map((v, i) => (
                    <td key={i} className="px-4 py-3 text-right text-sm text-slate-700">
                      {v.toLocaleString("id-ID")}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right text-sm font-bold text-[#191c1d]">
                    {row.total.toLocaleString("id-ID")}
                  </td>
                </tr>
              ))}
              <tr className="bg-blue-50/60">
                <td className="px-4 py-4 text-sm font-bold text-[#191c1d]" colSpan={2}>
                  Total
                </td>
                {columnTotals.map((v, i) => (
                  <td key={i} className="px-4 py-4 text-right text-sm font-bold text-[#191c1d]">
                    {v.toLocaleString("id-ID")}
                  </td>
                ))}
                <td className="px-4 py-4 text-right text-sm font-bold text-[#191c1d]">
                  {grandTotal.toLocaleString("id-ID")}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-bold text-[#191c1d]">Grafik Lulusan Mahasiswa</h2>

        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Tren Kelulusan 5 Tahun Terakhir
            </p>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold text-[#191c1d]">
                {totalTepatWaktu.toLocaleString("id-ID")}
              </span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">
                +12.5% Thn/Thn
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-[#005032]" /> Tepat Waktu
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-blue-200" /> Terlambat
            </span>
          </div>
        </div>

        <GroupedBarChart
          categories={years}
          series={[
            { label: "Tepat Waktu", colorClassName: "bg-[#005032]" },
            { label: "Terlambat", colorClassName: "bg-blue-200" },
          ]}
          data={[tepatWaktu, terlambat]}
          yAxisMax={2500}
          yAxisStep={500}
          formatAxis={(v) => (v >= 1000 ? `${v / 1000}k` : `${v}`)}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#191c1d]">Tabel Jumlah Lulusan Mahasiswa</h2>
        </div>

        <div className="mb-4 flex items-center justify-between rounded-lg bg-blue-50/60 px-4 py-3">
          <p className="text-sm font-medium text-slate-700">
            Rincian Data Per Program Studi (Tahun 2026)
          </p>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Cari prodi..."
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
            />
            <button
              type="button"
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600"
            >
              Urutkan
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                  No
                </th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                  Program Studi
                </th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                  Fakultas
                </th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                  Jenjang
                </th>
                <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-500">
                  Tepat Waktu
                </th>
                <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-500">
                  Terlambat
                </th>
                <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-500">
                  Total Lulusan
                </th>
              </tr>
            </thead>
            <tbody>
              {programRows.map((row, index) => (
                <tr key={row.prodi} className="border-b border-slate-100">
                  <td className="px-4 py-4 text-sm text-slate-500">{index + 1}</td>
                  <td className="px-4 py-4 text-sm font-bold text-[#191c1d]">{row.prodi}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{row.fakultas}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{row.jenjang}</td>
                  <td className="px-4 py-4 text-right text-sm text-slate-700">{row.tepat}</td>
                  <td className="px-4 py-4 text-right text-sm text-slate-500">{row.terlambat}</td>
                  <td className="px-4 py-4 text-right text-sm font-bold text-[#191c1d]">
                    {row.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-slate-500">Menampilkan 6 dari 42 Program Studi</p>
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
