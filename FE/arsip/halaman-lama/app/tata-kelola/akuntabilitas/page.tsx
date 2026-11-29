import Link from "next/link";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { CheckCircleIcon, ClockIcon, InboxIcon, MoreVerticalIcon } from "@/components/shared/LineIcons";

type StatusLaporan = "Selesai" | "Investigasi" | "Tertunda";

const predikatSakip = [
  { label: "CC", dotClassName: "bg-[#b91c1c]" },
  { label: "B", dotClassName: "bg-[#fbbf24]" },
  { label: "BB", dotClassName: "bg-[#f59e0b]" },
  { label: "A", dotClassName: "bg-[#003421]", active: true },
  { label: "AA", dotClassName: "bg-[#006b44]" },
];

const anjaniSeries = [
  { label: "Plagiarisme", barClassName: "bg-[#33775a]", textClassName: "text-[#005032]" },
  { label: "Fabrikasi", barClassName: "bg-[#446464]", textClassName: "text-[#446464]" },
  { label: "Falsifikasi", barClassName: "bg-[#b91c1c]", textClassName: "text-[#b91c1c]" },
];

const anjaniData: { bulan: string; values: [number, number, number] }[] = [
  { bulan: "Jan", values: [12, 5, 8] },
  { bulan: "Feb", values: [15, 7, 10] },
  { bulan: "Mar", values: [18, 9, 12] },
  { bulan: "Apr", values: [14, 6, 9] },
  { bulan: "Mei", values: [16, 8, 11] },
  { bulan: "Jun", values: [20, 10, 13] },
];

const logLaporan: { jenis: string; kode: string; fakultas: string; tanggal: string; status: StatusLaporan }[] = [
  { jenis: "Dugaan Plagiarisme Skripsi", kode: "#ANJ-2026-0089", fakultas: "Sains dan Teknologi", tanggal: "14 Jun 2026", status: "Selesai" },
  { jenis: "Fabrikasi Data Riset Dosen", kode: "#ANJ-2026-0102", fakultas: "Kedokteran", tanggal: "15 Jun 2026", status: "Investigasi" },
  { jenis: "Duplikasi Publikasi Jurnal", kode: "#ANJ-2026-0115", fakultas: "Ekonomi dan Bisnis", tanggal: "16 Jun 2026", status: "Tertunda" },
];

const statusClassName: Record<StatusLaporan, string> = {
  Selesai: "bg-[#e3efe8] text-[#005032]",
  Investigasi: "bg-[#c6e9e9] text-[#2d5a5a]",
  Tertunda: "bg-[#ffdad6] text-[#93000a]",
};

const cardClassName = "rounded-xl border border-[#bfc9c1] bg-white";

function SummaryCard({
  label,
  value,
  unit,
  icon,
  iconBgClassName,
  progress,
  barClassName,
  footer,
}: {
  label: string;
  value: string;
  unit?: string;
  icon: ReactNode;
  iconBgClassName: string;
  progress: number;
  barClassName: string;
  footer: ReactNode;
}) {
  return (
    <div className={`${cardClassName} flex flex-col gap-3 p-6`}>
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <p className="font-manrope text-sm leading-5 text-[#191c1d]">{label}</p>
          <p className="font-manrope text-[34px] font-bold leading-10 text-[#003421]">
            {value}
            {unit ? <span className="pl-2 text-xl font-normal text-[#191c1d]">{unit}</span> : null}
          </p>
        </div>
        <span className={`flex size-12 items-center justify-center rounded-full ${iconBgClassName}`}>{icon}</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-[#eceeef]">
        <div className={`h-full rounded-full ${barClassName}`} style={{ width: `${progress}%` }} />
      </div>
      <p className="font-manrope text-xs leading-4 text-[#3f4942]">{footer}</p>
    </div>
  );
}

// Cincin bergaris dekoratif: 12 segmen garis radial, beberapa segmen abu-abu sebagai jeda.
const RING_SEGMENTS = 12;
const RING_GRAY_SEGMENTS = new Set([2, 7, 11]);
const TICKS_PER_SEGMENT = 9;

function SakipRing() {
  const ticks: { angle: number; gray: boolean }[] = [];
  const segmentAngle = 360 / RING_SEGMENTS;
  for (let segment = 0; segment < RING_SEGMENTS; segment++) {
    for (let tick = 0; tick < TICKS_PER_SEGMENT; tick++) {
      ticks.push({
        angle: segment * segmentAngle + 3 + (tick * (segmentAngle - 6)) / (TICKS_PER_SEGMENT - 1),
        gray: RING_GRAY_SEGMENTS.has(segment),
      });
    }
  }

  return (
    <div className="relative mx-auto size-56">
      <svg viewBox="0 0 200 200" className="size-full" aria-hidden="true">
        {ticks.map(({ angle, gray }) => (
          <line
            key={angle}
            x1="100"
            y1="12"
            x2="100"
            y2="30"
            stroke={gray ? "#e1e3e4" : "#1b6e4c"}
            strokeWidth="1.6"
            strokeLinecap="round"
            transform={`rotate(${angle} 100 100)`}
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-noto-serif text-6xl font-bold leading-none text-[#003421]">A</span>
        <span className="pt-2 font-manrope text-sm font-bold leading-5 text-[#003421]">Score: 85.12</span>
      </div>
    </div>
  );
}

const ANJANI_MAX = 24;
const ANJANI_PLOT_HEIGHT = 140;

const headerCellClassName = "px-6 py-4 font-manrope text-base font-semibold leading-6 text-[#3f4942]";

export default function AkuntabilitasPage() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="Akuntabilitas"
        description="Dashboard ini menyajikan informasi kinerja penanganan laporan, capaian predikat SAKIP, tren laporan Sistem Anjani, serta aktivitas penyelesaian laporan."
      />

      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <SummaryCard
          label="Total Laporan Masuk"
          value="124"
          icon={<InboxIcon className="size-5 text-[#005032]" />}
          iconBgClassName="bg-[#e1e3e4]"
          progress={85}
          barClassName="bg-[#005032]"
          footer={
            <>
              <span className="font-bold text-[#005032]">+12%</span> dibanding bulan lalu
            </>
          }
        />
        <SummaryCard
          label="Laporan Selesai"
          value="112"
          icon={<CheckCircleIcon className="size-5 text-[#005032]" />}
          iconBgClassName="bg-[#c6e9e9]"
          progress={90.3}
          barClassName="bg-[#005032]"
          footer={
            <>
              <span className="font-bold text-[#005032]">90.3%</span> Tingkat penyelesaian
            </>
          }
        />
        <SummaryCard
          label="Rata-rata Penanganan"
          value="4.2"
          unit="Hari"
          icon={<ClockIcon className="size-5 text-[#ba1a1a]" />}
          iconBgClassName="bg-[#ffdad6]"
          progress={65}
          barClassName="bg-[#91000f]"
          footer={
            <>
              <span className="font-bold text-[#91000f]">-0.5 Hari</span> efisiensi waktu
            </>
          }
        />
      </section>

      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className={`${cardClassName} flex flex-col gap-6 p-8`}>
          <div className="flex items-center justify-between">
            <h3 className="font-noto-serif text-lg font-bold leading-6 tracking-[0.9px] text-[#191c1d]">Predikat SAKIP</h3>
            <span className="rounded-full bg-[#e3efe8] px-3 py-1 font-manrope text-xs font-bold leading-4 text-[#003421]">
              Tahun 2026
            </span>
          </div>

          <SakipRing />

          <div className="flex justify-between px-4">
            {predikatSakip.map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-2">
                <span className={`size-3 rounded-full ${item.dotClassName}`} />
                <span
                  className={`font-manrope text-xs leading-4 ${item.active ? "font-bold text-[#191c1d]" : "text-[#3f4942]"}`}
                >
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          <blockquote className="rounded-md border-l-4 border-[#005032] bg-[#f2f4f5] px-5 py-4 font-manrope text-base leading-6 text-[#3f4942]">
            &ldquo;Universitas telah mempertahankan predikat &lsquo;A&rsquo; dengan peningkatan efisiensi penggunaan
            anggaran sebesar 4.2% dibanding tahun sebelumnya.&rdquo;
          </blockquote>
        </div>

        <div className={`${cardClassName} flex flex-col gap-8 p-8`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-noto-serif text-lg font-bold leading-6 tracking-[0.9px] text-[#191c1d]">
                Laporan Sistem Anjani
              </h3>
              <p className="font-manrope text-xs leading-4 text-[#3f4942]">
                Monitoring Integritas Akademik (Tren 6 Bulan Terakhir)
              </p>
            </div>
            <button
              type="button"
              aria-label="Opsi lainnya"
              className="flex size-7 items-center justify-center rounded-md border border-[#bfc9c1] text-[#191c1d] hover:bg-[#f2f4f5]"
            >
              <MoreVerticalIcon className="size-4" />
            </button>
          </div>

          <div className="overflow-x-auto pt-12">
            <div className="flex min-w-[420px] items-end justify-between border-b border-[#bfc9c1]">
              {anjaniData.map((item) => (
                <div key={item.bulan} className="flex flex-1 flex-col items-center">
                  <div className="flex items-end gap-1.5">
                    {item.values.map((value, index) => (
                      <div key={anjaniSeries[index].label} className="flex flex-col items-center gap-1.5">
                        <span className={`font-manrope text-[10px] font-bold leading-3 ${anjaniSeries[index].textClassName}`}>
                          {value}
                        </span>
                        <div
                          className={`w-[19px] rounded-t-sm ${anjaniSeries[index].barClassName}`}
                          style={{ height: (value / ANJANI_MAX) * ANJANI_PLOT_HEIGHT }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex min-w-[420px] justify-between pt-1">
              {anjaniData.map((item, index) => (
                <span
                  key={item.bulan}
                  className={`flex-1 text-center font-manrope text-xs leading-4 ${
                    index === anjaniData.length - 1 ? "font-bold text-[#005032]" : "text-[#3f4942]"
                  }`}
                >
                  {item.bulan}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-4">
            {[...anjaniSeries, { label: "Penyalahgunaan", barClassName: "bg-[#e1e3e4]" }].map((item) => (
              <span key={item.label} className="flex items-center gap-2 font-manrope text-xs leading-4 text-[#3f4942]">
                <span className={`size-3 rounded-sm ${item.barClassName}`} />
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className={`${cardClassName} overflow-hidden`}>
        <div className="flex items-center justify-between px-8 py-6">
          <h3 className="font-noto-serif text-lg font-bold leading-6 tracking-[0.9px] text-[#191c1d]">
            Log Aktivitas Penanganan Laporan
          </h3>
          <Link href="#" className="font-manrope text-sm font-semibold leading-5 text-[#005032] hover:underline">
            Lihat Semua
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead className="border-y border-[#bfc9c1] bg-[#f2f4f5]">
              <tr>
                <th className={`${headerCellClassName} w-[150px] pl-20`}>No.</th>
                <th className={headerCellClassName}>Jenis Laporan</th>
                <th className={headerCellClassName}>Fakultas</th>
                <th className={headerCellClassName}>Tanggal</th>
                <th className={headerCellClassName}>Status</th>
              </tr>
            </thead>
            <tbody>
              {logLaporan.map((row, index) => (
                <tr key={row.kode} className="border-t border-[#bfc9c1] first:border-t-0">
                  <td className="py-4 pl-20 pr-6">
                    <span className="flex size-6 items-center justify-center rounded bg-[#e3efe8] font-manrope text-xs font-bold text-[#005032]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-manrope text-base leading-6 text-[#191c1d]">{row.jenis}</p>
                    <p className="font-manrope text-xs leading-4 text-[#3f4942]">{row.kode}</p>
                  </td>
                  <td className="px-6 py-4 font-manrope text-base leading-6 text-[#191c1d]">{row.fakultas}</td>
                  <td className="px-6 py-4 font-manrope text-base leading-6 text-[#191c1d]">{row.tanggal}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 font-manrope text-[10px] font-bold uppercase leading-4 ${
                        statusClassName[row.status]
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardShell>
  );
}
