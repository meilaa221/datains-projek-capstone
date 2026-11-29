import Link from "next/link";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import {
  AlertIcon,
  ArchiveIcon,
  BuildingIcon,
  ChevronLeftIcon,
  DocumentIcon,
  DownloadIcon,
  HandshakeIcon,
  InfoIcon,
  MenuIcon,
  StarIcon,
  TrendUpIcon,
} from "@/components/shared/LineIcons";

type StatusDokumen = "Aktif" | "Kadaluarsa" | "Perpanjangan";
type JenisDokumen = "MOU" | "MOA" | "IA";

const statusLabels = ["Aktif", "Kadaluarsa", "Perpanjangan", "Tidak Aktif"];
const statusBarClassNames = ["bg-[#005032]", "bg-[#b91c1c]", "bg-[#eab308]", "bg-[#191c1d]"];

const dokumenCharts: {
  title: JenisDokumen;
  icon: ReactNode;
  iconBgClassName: string;
  values: [number, number, number, number];
  axisMax: number;
}[] = [
  {
    title: "MOU",
    icon: <BuildingIcon className="size-5 text-white" />,
    iconBgClassName: "bg-[#003421]",
    values: [234, 142, 0, 0],
    axisMax: 320,
  },
  {
    title: "MOA",
    icon: <StarIcon className="size-5 text-white" />,
    iconBgClassName: "bg-[#4f46e5]",
    values: [466, 118, 1, 0],
    axisMax: 560,
  },
  {
    title: "IA",
    icon: <ArchiveIcon className="size-5 text-white" />,
    iconBgClassName: "bg-[#006b44]",
    values: [235, 625, 20, 1],
    axisMax: 640,
  },
];

const fakultasSeries = [
  { label: "MoU Aktif", colorClassName: "bg-[#ffa270]" },
  { label: "MoU Kadaluarsa", colorClassName: "bg-[#0088cc]" },
  { label: "MoA Aktif", colorClassName: "bg-[#800080]" },
];

const fakultasData: { fakultas: string; values: [number, number, number] }[] = [
  { fakultas: "Fakultas Pertanian", values: [79, 35, 148] },
  { fakultas: "Fakultas Sains dan Teknologi", values: [43, 7, 123] },
  { fakultas: "Fakultas Ekonomi dan Bisnis", values: [91, 38, 156] },
  { fakultas: "Fakultas Hukum", values: [45, 40, 10] },
  { fakultas: "Fakultas Kedokteran dan Ilmu Kesehatan", values: [216, 156, 35] },
  { fakultas: "Fakultas Keguruan dan Ilmu Pendidikan", values: [151, 22, 244] },
  { fakultas: "Fakultas Peternakan", values: [54, 6, 5] },
];

const legendItems = [
  { label: "MoU Aktif", color: "bg-[#ffa270]" },
  { label: "MoU Dalam Perpanjangan", color: "bg-[#33cc33]" },
  { label: "MoA Kadaluarsa", color: "bg-[#ffa270]" },
  { label: "MoA Tidak Aktif", color: "bg-[#33cc33]" },
  { label: "MoU Kadaluarsa", color: "bg-[#0088cc]" },
  { label: "MoU Tidak Aktif", color: "bg-[#ff4500]" },
  { label: "IA Aktif", color: "bg-[#0088cc]" },
  { label: "IA Dalam Perpanjangan", color: "bg-[#ff4500]" },
  { label: "MoA Aktif", color: "bg-[#800080]" },
  { label: "MoA Dalam Perpanjangan", color: "bg-[#ffff00]" },
  { label: "IA Kadaluarsa", color: "bg-[#800080]" },
  { label: "IA Tidak Aktif", color: "bg-[#ffff00]" },
];

const rincian: {
  mitra: string;
  fakultas: string;
  jenis: JenisDokumen;
  status: StatusDokumen;
  masaBerlaku: string;
}[] = [
  { mitra: "PT Bank Mandiri (Persero) Tbk", fakultas: "Ekonomi & Bisnis", jenis: "MOU", status: "Aktif", masaBerlaku: "12 Des 2026" },
  { mitra: "Huawei Technologies Co., Ltd.", fakultas: "Teknik Informatika", jenis: "MOA", status: "Aktif", masaBerlaku: "05 Okt 2025" },
  { mitra: "Kementerian Sosial RI", fakultas: "Ilmu Budaya", jenis: "IA", status: "Kadaluarsa", masaBerlaku: "20 Jan 2024" },
  { mitra: "Google Inc. (Education Center)", fakultas: "Multidisiplin", jenis: "MOU", status: "Perpanjangan", masaBerlaku: "18 Jun 2024" },
];

const jenisBadgeClassName: Record<JenisDokumen, string> = {
  MOU: "bg-[#d3e4fe] text-[#0b1c30]",
  MOA: "bg-[#6ee7b7] text-[#003421]",
  IA: "bg-[#d3e4fe] text-[#0b1c30]",
};

const statusDotClassName: Record<StatusDokumen, string> = {
  Aktif: "bg-[#006b44]",
  Kadaluarsa: "bg-[#b91c1c]",
  Perpanjangan: "bg-[#eab308]",
};

const cardClassName = "rounded-xl border border-[#bfc9c1] bg-white";

function MetricCard({
  label,
  value,
  icon,
  footer,
}: {
  label: string;
  value: string;
  icon: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className={`${cardClassName} flex items-start justify-between gap-4 p-6`}>
      <div className="flex flex-col gap-1">
        <p className="font-inter text-xs font-bold uppercase leading-4 tracking-[0.6px] text-[#404943]">{label}</p>
        <p className="font-inter text-[32px] font-bold leading-10 text-[#003421]">{value}</p>
        {footer}
      </div>
      <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-[#dce9ff] text-[#003421]">
        {icon}
      </span>
    </div>
  );
}

const PLOT_HEIGHT = 230;

function DokumenStatusChart({ title, icon, iconBgClassName, values, axisMax }: (typeof dokumenCharts)[number]) {
  return (
    <div className={`${cardClassName} flex flex-col gap-6 p-6`}>
      <div className="flex items-center justify-between">
        <h3 className="font-inter text-base font-bold leading-6 text-[#191c1d]">{title}</h3>
        <span className={`flex size-10 items-center justify-center rounded-md ${iconBgClassName}`}>{icon}</span>
      </div>

      <div className="relative">
        <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col justify-between" style={{ height: PLOT_HEIGHT }}>
          {[0, 1, 2, 3].map((line) => (
            <div key={line} className="border-t border-[#eceeef]" />
          ))}
        </div>
        <div className="relative flex items-end justify-around border-b border-[#191c1d]" style={{ height: PLOT_HEIGHT + 24 }}>
          {values.map((value, index) => (
            <div key={statusLabels[index]} className="flex w-1/4 flex-col items-center gap-1">
              <div
                className={`w-[33px] ${value === 0 ? "bg-[#dce9ff]" : statusBarClassNames[index]}`}
                style={{ height: value === 0 ? 2 : Math.max(2, (value / axisMax) * PLOT_HEIGHT) }}
              />
              <span className="font-inter text-xs font-bold leading-5 text-[#191c1d]">{value}</span>
            </div>
          ))}
        </div>
        <div className="flex justify-around pt-2">
          {statusLabels.map((label) => (
            <span
              key={label}
              className="flex h-14 w-1/4 justify-center font-inter text-[9px] font-semibold leading-3 text-[#404943]"
            >
              <span className="origin-top-right -translate-x-1/2 -rotate-45 whitespace-nowrap">{label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const FAKULTAS_AXIS_MAX = 300;
const FAKULTAS_PLOT_HEIGHT = 320;

const headerCellClassName = "px-6 py-4 font-inter text-xs font-bold uppercase leading-4 tracking-[0.6px] text-[#404943]";

export default function DokumenKerjasamaPage() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="Mitra dan Kerjasama"
        description="Dashboard ini menyajikan informasi jumlah dokumen Memorandum of Understanding (MoU), Memorandum of Agreement (MoA), dan AI (Implementation Arrangement) selama 5 tahun terakhir"
      />

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <MetricCard
          label="Total Kerja Sama"
          value="1,586"
          icon={<HandshakeIcon className="size-6" />}
          footer={
            <p className="flex items-center gap-1 font-inter text-xs leading-4 text-[#006b44]">
              <TrendUpIcon className="size-3.5" />
              12.5% vs tahun lalu
            </p>
          }
        />
        <MetricCard
          label="MoU Aktif"
          value="234"
          icon={<BuildingIcon className="size-6" />}
          footer={
            <p className="flex items-center gap-1 font-inter text-xs leading-4 text-[#404943]">
              <InfoIcon className="size-3.5" />
              Menunggu verifikasi: 12
            </p>
          }
        />
        <MetricCard
          label="MoA Aktif"
          value="466"
          icon={<DocumentIcon className="size-6" />}
          footer={
            <p className="flex items-center gap-1 font-inter text-xs leading-4 text-[#b91c1c]">
              <AlertIcon className="size-3.5" />
              Segera kadaluarsa: 5
            </p>
          }
        />
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {dokumenCharts.map((chart) => (
          <DokumenStatusChart key={chart.title} {...chart} />
        ))}
      </section>

      <section className={`${cardClassName} mx-auto w-full max-w-[846px] overflow-hidden shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]`}>
        <div className="flex items-center justify-between border-b border-[#eceeef] px-6 py-6">
          <h2 className="font-inter text-lg font-bold leading-7 text-[#003421]">Statistik Kerjasama Per Fakultas</h2>
          <button type="button" aria-label="Menu grafik" className="text-[#404943] hover:text-[#003421]">
            <MenuIcon className="size-5" />
          </button>
        </div>

        <div className="overflow-x-auto px-6 pt-8">
          <div className="flex min-w-[680px]">
            <div className="flex items-center pr-2">
              <span className="-rotate-90 font-inter text-[11px] font-semibold text-[#404943]">Jumlah</span>
            </div>
            <div
              className="flex flex-col justify-between pr-2 text-right font-inter text-[11px] leading-none text-[#6b7280]"
              style={{ height: FAKULTAS_PLOT_HEIGHT }}
            >
              {[300, 200, 100, 0].map((tick) => (
                <span key={tick}>{tick}</span>
              ))}
            </div>
            <div className="flex flex-1 flex-col">
              <div className="relative flex border-b border-l border-[#d1d5db]" style={{ height: FAKULTAS_PLOT_HEIGHT }}>
                <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
                  {[0, 1, 2, 3].map((line) => (
                    <div key={line} className="border-t border-[#e5e7eb]" />
                  ))}
                </div>
                {fakultasData.map((item) => (
                  <div key={item.fakultas} className="relative flex flex-1 items-end justify-center gap-2.5">
                    {item.values.map((value, index) => (
                      <div
                        key={fakultasSeries[index].label}
                        className={`relative w-[18px] ${fakultasSeries[index].colorClassName}`}
                        style={{ height: (value / FAKULTAS_AXIS_MAX) * FAKULTAS_PLOT_HEIGHT }}
                      >
                        <span className="absolute -top-4 left-1/2 -translate-x-1/2 font-inter text-[11px] font-bold leading-none text-[#111827]">
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              <div className="flex h-48">
                {fakultasData.map((item) => (
                  <div key={item.fakultas} className="relative min-w-0 flex-1">
                    <span className="absolute right-1/2 top-2 origin-top-right -rotate-45 whitespace-nowrap font-inter text-[10px] text-[#4b5563]">
                      {item.fakultas}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-[#eceeef] bg-[#f9fafb] px-6 py-5 md:grid-cols-4">
          {legendItems.map((item) => (
            <span key={item.label} className="flex items-center gap-2 font-inter text-xs leading-4 text-[#1f2937]">
              <span className={`size-3.5 shrink-0 rounded-full ${item.color}`} />
              {item.label}
            </span>
          ))}
        </div>
      </section>

      <section className={`${cardClassName} overflow-hidden`}>
        <div className="flex items-center justify-between px-6 py-6">
          <h2 className="font-inter text-base font-semibold leading-6 text-[#003421]">Data Rincian Kerja Sama</h2>
          <button
            type="button"
            className="flex items-center gap-1 font-inter text-sm font-medium leading-5 text-[#006b44] hover:underline"
          >
            <DownloadIcon className="size-4" />
            Ekspor Data
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead className="bg-[#eff4ff]">
              <tr>
                <th className={`${headerCellClassName} w-[74px]`}>No</th>
                <th className={headerCellClassName}>Nama Mitra</th>
                <th className={headerCellClassName}>Fakultas</th>
                <th className={headerCellClassName}>Jenis</th>
                <th className={headerCellClassName}>Status</th>
                <th className={`${headerCellClassName} text-right`}>Masa Berlaku</th>
              </tr>
            </thead>
            <tbody>
              {rincian.map((row, index) => (
                <tr key={row.mitra} className="border-t border-[#bfc9c1]">
                  <td className="px-6 py-4 font-inter text-sm leading-5 text-[#191c1d]">
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td className="px-6 py-4 font-alan text-sm font-bold leading-5 text-[#003421]">{row.mitra}</td>
                  <td className="px-6 py-4 font-inter text-sm leading-5 text-[#191c1d]">{row.fakultas}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded px-2 py-0.5 font-alan text-xs font-bold leading-4 ${
                        jenisBadgeClassName[row.jenis]
                      }`}
                    >
                      {row.jenis}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="flex items-center gap-2 font-inter text-sm leading-5 text-[#191c1d]">
                      <span className={`size-2 rounded-full ${statusDotClassName[row.status]}`} />
                      {row.status}
                    </span>
                  </td>
                  <td
                    className={`px-6 py-4 text-right font-inter text-sm leading-5 ${
                      row.status === "Kadaluarsa" ? "text-[#b91c1c]" : "text-[#191c1d]"
                    }`}
                  >
                    {row.masaBerlaku}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-[#bfc9c1] px-6 py-6">
          <p className="font-inter text-sm leading-5 text-[#404943]">Menampilkan 4 dari 1,586 entri</p>
          <Link
            href="/tridharma/mitra"
            className="flex items-center gap-1 rounded-lg border border-[#a9b8d6] bg-[#eff4ff] px-4 py-2 font-inter text-sm font-medium leading-5 text-[#0b1c30] hover:bg-[#e2eaff]"
          >
            <ChevronLeftIcon className="size-4" />
            Kembali
          </Link>
        </div>
      </section>
    </DashboardShell>
  );
}
