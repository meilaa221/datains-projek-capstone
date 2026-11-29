import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import {
  AlertIcon,
  BanknoteIcon,
  BriefcaseIcon,
  ChartSearchIcon,
  CheckCircleIcon,
  GraduationCapIcon,
  InfoIcon,
  MoreVerticalIcon,
} from "@/components/shared/LineIcons";

const sebaranPendapatan = [
  { label: "PNBP Akademik", percent: 60, color: "#006b44", dotClassName: "bg-[#006b44]" },
  { label: "Hibah Riset", percent: 25, color: "#5fd8a5", dotClassName: "bg-[#5fd8a5]" },
  { label: "Kerjasama Industri", percent: 15, color: "#8ef5c4", dotClassName: "bg-[#8ef5c4]" },
];

const realisasiUnit = [
  { unit: "Fakultas Teknik", terpakai: 78 },
  { unit: "Fakultas Kedokteran", terpakai: 92 },
  { unit: "Direktorat Riset", terpakai: 45 },
  { unit: "Lembaga Kemahasiswaan", terpakai: 64 },
];

const kesehatanFinansial = [
  { judul: "Kapasitas Operasional", keterangan: "Cadangan kas mencukupi untuk 12 bulan.", aman: true },
  { judul: "Efisiensi Biaya SDM", keterangan: "Rasio gaji terhadap PNBP di bawah 45%.", aman: true },
  { judul: "Penyerapan Hibah", keterangan: "Beberapa proyek riset mengalami delay admin.", aman: false },
];

const cardClassName = "rounded-xl border border-[#bfc9c1] bg-white";

function SummaryCard({
  icon,
  iconBgClassName,
  badge,
  label,
  value,
  footer,
}: {
  icon: ReactNode;
  iconBgClassName: string;
  badge?: ReactNode;
  label: string;
  value: string;
  footer: ReactNode;
}) {
  return (
    <div className={`${cardClassName} flex flex-col p-6`}>
      <div className="flex items-start justify-between">
        <span className={`flex size-12 items-center justify-center rounded-full ${iconBgClassName}`}>{icon}</span>
        {badge}
      </div>
      <p className="pt-5 font-manrope text-sm font-medium leading-5 text-[#191c1d]">{label}</p>
      <p className="pt-2 font-manrope text-[28px] font-bold leading-9 text-[#191c1d]">{value}</p>
      <div className="pt-3">{footer}</div>
    </div>
  );
}

function TargetBar({ percent, barClassName }: { percent: number; barClassName: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="h-2 w-full rounded-full bg-[#e6e8e9]">
        <div className={`h-full rounded-full ${barClassName}`} style={{ width: `${percent}%` }} />
      </div>
      <div className="flex justify-between font-manrope text-xs leading-4 text-[#3f4942]">
        <span>Target Tercapai</span>
        <span>{percent}%</span>
      </div>
    </div>
  );
}

const DONUT_RADIUS = 38;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

function SebaranDonut() {
  const segments = sebaranPendapatan.map((item, index) => ({
    ...item,
    length: (item.percent / 100) * DONUT_CIRCUMFERENCE,
    start: sebaranPendapatan.slice(0, index).reduce((sum, prev) => sum + (prev.percent / 100) * DONUT_CIRCUMFERENCE, 0),
  }));

  return (
    <div className="relative mx-auto size-48">
      {/* Dimulai dari atas searah jarum jam; segmen pertama digambar terakhir agar ujung bulatnya menimpa segmen lain. */}
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        {segments.reverse().map((item) => (
          <circle
            key={item.label}
            cx="50"
            cy="50"
            r={DONUT_RADIUS}
            fill="none"
            stroke={item.color}
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray={`${item.length} ${DONUT_CIRCUMFERENCE - item.length}`}
            strokeDashoffset={-item.start}
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-inter text-2xl leading-8 text-[#191c1d]">100%</span>
        <span className="font-mono text-xs tracking-[0.5px] text-[#404943]">Realisasi</span>
      </div>
    </div>
  );
}

export default function KeuanganPage() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="Keuangan"
        description="Dashboard ini menyajikan informasi pendapatan, realisasi anggaran, efisiensi anggaran, sebaran sumber pendapatan, serta kondisi kesehatan finansial."
      />

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={<BanknoteIcon className="size-5 text-[#005032]" />}
          iconBgClassName="bg-[#e3efe8]"
          badge={<span className="font-manrope text-sm font-bold leading-5 text-[#005032]">+12%</span>}
          label="Total Pendapatan"
          value="Rp 450M"
          footer={<p className="font-manrope text-xs leading-4 text-[#3f4942]">+12% dari tahun lalu</p>}
        />
        <SummaryCard
          icon={<GraduationCapIcon className="size-5 text-[#446464]" />}
          iconBgClassName="bg-[#e6e8e9]"
          label="Pendapatan UKT"
          value="Rp 280M"
          footer={<TargetBar percent={85} barClassName="bg-[#005032]" />}
        />
        <SummaryCard
          icon={<BriefcaseIcon className="size-5 text-[#ba1a1a]" />}
          iconBgClassName="bg-[#ffdad6]"
          label="Pendapatan Non-UKT"
          value="Rp 170M"
          footer={<TargetBar percent={70} barClassName="bg-[#91000f]" />}
        />
        <SummaryCard
          icon={<ChartSearchIcon className="size-5 text-[#005032]" />}
          iconBgClassName="bg-[#e3efe8]"
          badge={
            <span className="rounded bg-[#e3efe8] px-2 py-1 font-manrope text-[10px] font-bold uppercase leading-3 text-[#005032]">
              Sangat Baik
            </span>
          }
          label="Efisiensi Anggaran"
          value="92%"
          footer={<p className="font-manrope text-xs leading-4 text-[#6f7a71]">Berdasarkan audit internal triwulan</p>}
        />
      </section>

      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className={`${cardClassName} flex flex-col gap-8 p-6`}>
          <h3 className="font-inter text-xl font-medium leading-7 text-[#191c1d]">Sebaran Pendapatan</h3>
          <SebaranDonut />
          <ul className="flex flex-col gap-3">
            {sebaranPendapatan.map((item) => (
              <li key={item.label} className="flex items-center justify-between font-inter text-sm leading-5">
                <span className="flex items-center gap-3 text-[#191c1d]">
                  <span className={`size-3 rounded-full ${item.dotClassName}`} />
                  {item.label}
                </span>
                <span className="font-bold text-[#191c1d]">{item.percent}%</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={`${cardClassName} flex flex-col gap-6 p-6`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-inter text-xl font-medium leading-7 text-[#191c1d]">Realisasi Anggaran per Unit</h3>
              <p className="font-inter text-sm leading-5 text-[#404943]">Perbandingan Alokasi vs Penggunaan Aktual</p>
            </div>
            <div className="flex items-center gap-4 font-inter text-xs leading-4 text-[#191c1d]">
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded-sm bg-[#c5d0c8]" /> Alokasi
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded-sm bg-[#006b44]" /> Realisasi
              </span>
              <button type="button" aria-label="Opsi lainnya" className="text-[#404943] hover:text-[#191c1d]">
                <MoreVerticalIcon className="size-5" />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            {realisasiUnit.map((item) => (
              <div key={item.unit} className="flex flex-col gap-2">
                <div className="flex justify-between font-inter text-xs leading-4">
                  <span className="font-semibold tracking-[0.3px] text-[#191c1d]">{item.unit}</span>
                  <span className="tracking-[0.3px] text-[#404943]">{item.terpakai}% Terpakai</span>
                </div>
                <div className="h-8 w-full bg-[#eff3fd]">
                  <div className="h-full bg-[#006b44]" style={{ width: `${item.terpakai}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <div className={`${cardClassName} flex flex-col gap-6 p-6`}>
          <h3 className="font-inter text-xl font-medium leading-7 text-[#191c1d]">Status Kesehatan Finansial</h3>
          <ul className="flex flex-col gap-4">
            {kesehatanFinansial.map((item) => (
              <li key={item.judul} className="flex items-center gap-4 rounded bg-[#f2f4f5] px-5 py-4">
                <span className={`size-3.5 shrink-0 rounded-full ${item.aman ? "bg-[#006b44]" : "bg-[#f59e0b]"}`} />
                <div className="flex-1">
                  <p className="font-inter text-base font-semibold leading-6 text-[#0b1c30]">{item.judul}</p>
                  <p className="font-inter text-sm leading-5 text-[#404943]">{item.keterangan}</p>
                </div>
                {item.aman ? (
                  <CheckCircleIcon className="size-5 shrink-0 text-[#006b44]" />
                ) : (
                  <AlertIcon className="size-5 shrink-0 text-[#d97706]" />
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center gap-4 rounded-lg border border-[#a9c0ec] bg-[#dce9ff] px-6 py-6">
          <InfoIcon className="size-6 shrink-0 text-[#005032]" />
          <p className="font-inter text-sm font-bold leading-[22px] text-[#2b3a35]">
            Catatan Auditor: Seluruh data keuangan telah divalidasi oleh Kantor Audit Internal per tanggal 15 Oktober
            2025.
          </p>
        </div>
      </section>
    </DashboardShell>
  );
}
