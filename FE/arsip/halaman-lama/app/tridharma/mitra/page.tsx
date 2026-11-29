import Link from "next/link";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { GroupedBarChart } from "@/components/tridharma/GroupedBarChart";
import { NavButtons } from "@/components/tridharma/NavButtons";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DocumentIcon,
  FilterIcon,
  GlobeIcon,
  SwapIcon,
  UsersIcon,
} from "@/components/shared/LineIcons";

type StatusKerjasama = "Aktif" | "Berakhir";

const trenKerjasama = [
  { label: "2020", values: [140, 90] },
  { label: "2021", values: [160, 110] },
  { label: "2022", values: [155, 130] },
  { label: "2023", values: [180, 145] },
  { label: "2024", values: [195, 160] },
];

const kategoriMitra = [
  { label: "Industri & Korporasi", percent: 45 },
  { label: "Instansi Pemerintah", percent: 28 },
  { label: "Perguruan Tinggi Lain", percent: 18 },
  { label: "LSM / NGO", percent: 9 },
];

const kerjasamaTerbaru: { mitra: string; jenis: string; status: StatusKerjasama; masaBerlaku: string }[] = [
  { mitra: "PT. Teknologi Masa Depan", jenis: "Magang & Rekrutmen", status: "Aktif", masaBerlaku: "12 Des 2026" },
  { mitra: "University of Global Science", jenis: "Penelitian Kolaboratif", status: "Aktif", masaBerlaku: "20 Jan 2025" },
  { mitra: "Dinas Pendidikan Provinsi", jenis: "Pendidikan & Pelatihan", status: "Berakhir", masaBerlaku: "01 Okt 2023" },
  { mitra: "BioPharma Research Institute", jenis: "Penelitian Terapan", status: "Aktif", masaBerlaku: "15 Mei 2027" },
];

const cardClassName = "rounded-xl border border-[#bec9c0] bg-white drop-shadow-[0px_4px_10px_rgba(0,0,0,0.05)]";

function SummaryCard({
  icon,
  iconBgClassName,
  badge,
  value,
  label,
  progress,
  barClassName,
}: {
  icon: ReactNode;
  iconBgClassName: string;
  badge: ReactNode;
  value: string;
  label: string;
  progress: number;
  barClassName: string;
}) {
  return (
    <div className={`${cardClassName} flex flex-col p-6`}>
      <div className="flex items-start justify-between">
        <span className={`flex size-12 items-center justify-center rounded-full ${iconBgClassName}`}>{icon}</span>
        {badge}
      </div>
      <p className="pt-4 font-noto-serif text-[40px] font-bold leading-[48px] text-[#191c1d]">{value}</p>
      <p className="font-manrope text-sm leading-5 text-[#3f4942]">{label}</p>
      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#eceeef]">
        <div className={`h-full ${barClassName}`} style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

const headerCellClassName = "px-6 py-4 font-manrope text-[11px] font-bold uppercase leading-4 tracking-[0.55px] text-[#3f4942]";

export default function MitraKerjasamaPage() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="Mitra dan Kerjasama"
        description="Menyajikan data tren kerjasama selama 5 tahun terakhir."
      />

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={<UsersIcon className="size-5 text-[#005032]" />}
          iconBgClassName="bg-[#9df5c3]"
          badge={<span className="font-manrope text-xs font-bold leading-4 text-[#005032]">+12% Bulan Ini</span>}
          value="156"
          label="Total Mitra"
          progress={76}
          barClassName="bg-[#005032]"
        />
        <SummaryCard
          icon={<SwapIcon className="size-5 text-[#2d5a5a]" />}
          iconBgClassName="bg-[#c6e9e9]"
          badge={<span className="font-manrope text-xs font-bold leading-4 text-[#005032]">Sangat Baik</span>}
          value="240"
          label="Kerjasama Aktif"
          progress={85}
          barClassName="bg-[#446464]"
        />
        <SummaryCard
          icon={<GlobeIcon className="size-5 text-[#003421]" />}
          iconBgClassName="bg-[#82d8a8]"
          badge={<span className="font-manrope text-xs leading-4 text-[#3f4942]">18 Negara</span>}
          value="42"
          label="Mitra Internasional"
          progress={45}
          barClassName="bg-[#006b44]"
        />
        <SummaryCard
          icon={<DocumentIcon className="size-5 text-[#3f4942]" />}
          iconBgClassName="bg-[#eceeef]"
          badge={<span className="font-manrope text-xs leading-4 text-[#3f4942]">Arsip Digital</span>}
          value="312"
          label="Total MoA/MoU"
          progress={92}
          barClassName="bg-[#6f7a71]"
        />
      </section>

      <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
        <div className={`${cardClassName} flex flex-col gap-8 p-[25px] lg:col-span-2`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h4 className="font-noto-serif text-lg font-bold leading-6 tracking-[0.9px] text-[#191c1d]">
              Tren Kerjasama (5 Tahun Terakhir)
            </h4>
            <div className="flex items-center gap-4 font-manrope text-xs font-medium leading-4 text-[#3f4942]">
              <span className="flex items-center gap-2">
                <span className="size-3 rounded-full bg-[#005032]" /> Nasional
              </span>
              <span className="flex items-center gap-2">
                <span className="size-3 rounded-full bg-[#82d8a8]" /> Internasional
              </span>
              <button type="button" aria-label="Opsi lainnya" className="flex items-center justify-center px-1">
                <img src="/tridharma/penelitian/icon-more.svg" alt="" className="h-4 w-1" />
              </button>
            </div>
          </div>
          <GroupedBarChart data={trenKerjasama} colorClassNames={["bg-[#006b44]", "bg-[#82d8a8]"]} />
        </div>

        <div className={`${cardClassName} flex flex-col p-8`}>
          <h4 className="pb-6 font-noto-serif text-[26px] font-bold leading-9 text-[#191c1d]">Kategori Mitra</h4>
          <div className="flex flex-col gap-5">
            {kategoriMitra.map((item) => (
              <div key={item.label} className="flex flex-col gap-2">
                <div className="flex items-center justify-between font-manrope text-base leading-6">
                  <span className="text-[#191c1d]">{item.label}</span>
                  <span className="text-[#005032]">{item.percent}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#e6e8e9]">
                  <div className="h-full rounded-full bg-[#005032]" style={{ width: `${item.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 border-t border-[#bec9c0] pt-8 text-center">
            <Link
              href="#"
              className="inline-flex items-center gap-1 font-manrope text-sm font-bold leading-5 text-[#005032] hover:underline"
            >
              Lihat Detail Kategori
              <ChevronRightIcon className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-[#bec9c0] bg-white drop-shadow-[0px_4px_10px_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-between px-6 py-6">
          <h4 className="font-noto-serif text-[26px] font-bold leading-9 text-[#191c1d]">Daftar Kerjasama Terbaru</h4>
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg bg-[#e6e8e9] px-4 py-2 font-manrope text-base leading-6 text-[#3f4942] hover:bg-[#dcdedf]"
          >
            <FilterIcon className="size-4" />
            Filter
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead className="border-y border-[#bec9c0] bg-[#f2f4f5]">
              <tr>
                <th className={`${headerCellClassName} w-[78px]`}>No.</th>
                <th className={headerCellClassName}>Nama Mitra</th>
                <th className={headerCellClassName}>Jenis Kerjasama</th>
                <th className={headerCellClassName}>Status</th>
                <th className={headerCellClassName}>Masa Berlaku</th>
              </tr>
            </thead>
            <tbody>
              {kerjasamaTerbaru.map((row, index) => {
                const aktif = row.status === "Aktif";
                return (
                  <tr key={row.mitra} className="border-t border-[#bec9c0] first:border-t-0">
                    <td className="px-6 py-5">
                      <span
                        className={`flex size-6 items-center justify-center rounded font-manrope text-[10px] font-bold ${
                          aktif ? "bg-[#9df5c3] text-[#005032]" : "bg-[#e1e3e4] text-[#3f4942]"
                        }`}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </td>
                    <td className="px-6 py-5 font-manrope text-base leading-6 text-[#191c1d]">{row.mitra}</td>
                    <td className="px-6 py-5 font-manrope text-base leading-6 text-[#191c1d]">{row.jenis}</td>
                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 font-manrope text-xs font-bold leading-4 ${
                          aktif ? "bg-[#e3efe8] text-[#1b5e44]" : "bg-[#eceeef] text-[#3f4942]"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-6 py-5 font-manrope text-base leading-6 text-[#3f4942]">{row.masaBerlaku}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#bec9c0] bg-[#f2f4f5] px-4 py-4">
          <p className="font-manrope text-xs leading-4 text-[#3f4942]">Menampilkan 4 dari 312 data kerjasama</p>
          <div className="flex gap-2">
            <button
              type="button"
              className="flex items-center gap-1 rounded-lg border border-[#c3c6d7] bg-[#eff4ff] px-4 py-2 font-manrope text-sm font-semibold leading-5 text-[#191c1d] hover:bg-[#e2eaff]"
            >
              <ChevronLeftIcon className="size-4" />
              Kembali
            </button>
            <button
              type="button"
              className="flex items-center gap-1 rounded-lg bg-[#003421] px-4 py-2 font-manrope text-sm font-semibold leading-5 text-white hover:bg-[#004d33]"
            >
              Berikutnya
              <ChevronRightIcon className="size-4" />
            </button>
          </div>
        </div>
      </section>

      <NavButtons next="/tridharma/mitra/dokumen" />
    </DashboardShell>
  );
}
