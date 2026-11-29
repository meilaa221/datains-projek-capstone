import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import {
  AwardIcon,
  ChecklistIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  FolderUserIcon,
  ShieldCheckIcon,
} from "@/components/shared/LineIcons";

type StatusUsulan = "Diajukan ke KemenPAN-RB" | "Verifikasi Internal TPI" | "Perbaikan Dokumen" | "Diterima";

const usulan: {
  unit: string;
  lokasi: string;
  kategori: "WBK" | "WBBM";
  status: StatusUsulan;
  tanggal: string;
}[] = [
  { unit: "Fakultas Teknik", lokasi: "Kampus Terpadu", kategori: "WBBM", status: "Diajukan ke KemenPAN-RB", tanggal: "12 Mei 2026" },
  { unit: "Fakultas Kedokteran", lokasi: "Kesehatan Terpadu", kategori: "WBK", status: "Verifikasi Internal TPI", tanggal: "10 Mei 2026" },
  { unit: "Biro Akademik", lokasi: "Administrasi Pusat", kategori: "WBK", status: "Perbaikan Dokumen", tanggal: "08 Mei 2026" },
  { unit: "Pascasarjana", lokasi: "Pusat Penelitian", kategori: "WBBM", status: "Diterima", tanggal: "05 Mei 2026" },
];

const statusStyle: Record<StatusUsulan, { dot: string; pill: string; nomor: string }> = {
  "Diajukan ke KemenPAN-RB": {
    dot: "bg-[#005032]",
    pill: "bg-[#e3efe8] text-[#005032]",
    nomor: "bg-[#c6e9e9] text-[#2d5a5a]",
  },
  "Verifikasi Internal TPI": {
    dot: "bg-[#446464]",
    pill: "bg-[#e6f4f4] text-[#2d5a5a]",
    nomor: "bg-[#9df5c3] text-[#005032]",
  },
  "Perbaikan Dokumen": {
    dot: "bg-[#ba1a1a]",
    pill: "bg-[#ffdad6] text-[#93000a]",
    nomor: "bg-[#ffdad6] text-[#ba1a1a]",
  },
  Diterima: {
    dot: "bg-[#005032]",
    pill: "bg-[#9df5c3] text-[#003421]",
    nomor: "bg-[#82d8a8] text-[#003421]",
  },
};

const cardClassName = "rounded-xl border border-[#bfc9c1] bg-white";

function SummaryCard({
  label,
  value,
  valueClassName,
  icon,
  iconBgClassName,
  progress,
  barClassName,
  footer,
}: {
  label: string;
  value: string;
  valueClassName: string;
  icon: ReactNode;
  iconBgClassName: string;
  progress: number;
  barClassName: string;
  footer: ReactNode;
}) {
  return (
    <div className={`${cardClassName} flex flex-col gap-4 px-6 py-6`}>
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <p className="font-manrope text-base leading-6 text-[#3f4942]">{label}</p>
          <p className={`font-noto-serif text-[40px] font-bold leading-[48px] ${valueClassName}`}>{value}</p>
        </div>
        <span className={`flex size-10 items-center justify-center rounded-full ${iconBgClassName}`}>{icon}</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-[#eceeef]">
        <div className={`h-full rounded-full ${barClassName}`} style={{ width: `${progress}%` }} />
      </div>
      <p className="font-manrope text-xs leading-4 text-[#3f4942]">{footer}</p>
    </div>
  );
}

const headerCellClassName = "px-6 py-4 font-manrope text-base font-semibold leading-6 text-[#3f4942]";

export default function IntegritasPage() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="Integritas"
        description="Dashboard ini menyajikan informasi usulan Zona Integritas, progres verifikasi TPI, capaian WBK/WBBM, serta status pengajuan setiap unit kerja secara berkala."
      />

      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <SummaryCard
          label="Total Usulan"
          value="24"
          valueClassName="text-[#005032]"
          icon={<FolderUserIcon className="size-5 text-[#005032]" />}
          iconBgClassName="bg-[#e3f5ec]"
          progress={100}
          barClassName="bg-[#005032]"
          footer="Terakumulasi dari seluruh unit kerja"
        />
        <SummaryCard
          label="Unit Terverifikasi TPI"
          value="16"
          valueClassName="text-[#446464]"
          icon={<ChecklistIcon className="size-5 text-[#446464]" />}
          iconBgClassName="bg-[#e6f0f0]"
          progress={66}
          barClassName="bg-[#446464]"
          footer={
            <>
              <span className="font-bold text-[#005032]">66%</span>{" "}
              <span className="font-semibold text-[#191c1d]">Progress verifikasi internal</span>
            </>
          }
        />
        <SummaryCard
          label="Unit Lolos WBK/WBBM"
          value="08"
          valueClassName="text-[#006b44]"
          icon={<AwardIcon className="size-5 text-[#005032]" />}
          iconBgClassName="bg-[#9df5c3]"
          progress={33}
          barClassName="bg-[#006b44]"
          footer={
            <>
              <span className="font-bold text-[#005032]">+2</span>{" "}
              <span className="font-semibold text-[#191c1d]">dari periode sebelumnya</span>
            </>
          }
        />
      </section>

      <section className={`${cardClassName} overflow-hidden`}>
        <div className="flex items-center justify-between px-6 py-5">
          <h3 className="font-manrope text-lg font-semibold leading-7 tracking-[0.5px] text-[#191c1d]">
            Tabel Tracking Usulan
          </h3>
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg border border-[#6f7a71] px-3 py-1.5 font-manrope text-xs font-medium leading-4 text-[#191c1d] hover:bg-[#f2f4f5]"
          >
            <DownloadIcon className="size-4" />
            Export
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead className="bg-[#f2f4f5]">
              <tr>
                <th className={`${headerCellClassName} w-[120px] pl-16`}>No.</th>
                <th className={headerCellClassName}>
                  Fakultas / Unit
                  <br />
                  Kerja
                </th>
                <th className={headerCellClassName}>
                  Kategori
                  <br />
                  Pengajuan
                </th>
                <th className={headerCellClassName}>Status Posisi Saat Ini</th>
                <th className={headerCellClassName}>
                  Tanggal
                  <br />
                  Update
                </th>
              </tr>
            </thead>
            <tbody>
              {usulan.map((row, index) => {
                const style = statusStyle[row.status];
                return (
                  <tr key={row.unit} className="border-t border-[#eceeef] first:border-t-[#bfc9c1]">
                    <td className="py-4 pl-16 pr-6">
                      <span
                        className={`flex size-8 items-center justify-center rounded font-manrope text-xs font-bold ${style.nomor}`}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-manrope text-base leading-6 text-[#191c1d]">{row.unit}</p>
                      <p className="font-manrope text-xs leading-4 text-[#3f4942]">{row.lokasi}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-full bg-[#e1e3e4] px-3 py-1 font-manrope text-xs font-bold leading-4 text-[#191c1d]">
                        {row.kategori}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-3">
                        <span className={`size-2 shrink-0 rounded-full ${style.dot}`} />
                        <span
                          className={`max-w-[170px] rounded-md px-3 py-1 font-manrope text-xs font-medium leading-4 ${style.pill}`}
                        >
                          {row.status}
                        </span>
                      </span>
                    </td>
                    <td className="px-6 py-4 font-manrope text-base leading-6 text-[#3f4942]">{row.tanggal}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#bfc9c1] px-6 py-4">
          <p className="font-manrope text-xs leading-4 text-[#191c1d]">Menampilkan 4 dari 24 usulan</p>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Halaman sebelumnya" disabled className="p-1 text-[#bfc9c1]">
              <ChevronLeftIcon className="size-4" />
            </button>
            <button
              type="button"
              className="flex size-8 items-center justify-center rounded bg-[#005032] font-manrope text-xs font-medium text-white"
            >
              1
            </button>
            {["2", "3"].map((page) => (
              <button
                key={page}
                type="button"
                className="flex size-8 items-center justify-center rounded font-manrope text-xs font-medium text-[#191c1d] hover:bg-[#f2f4f5]"
              >
                {page}
              </button>
            ))}
            <button type="button" aria-label="Halaman berikutnya" className="p-1 text-[#191c1d]">
              <ChevronRightIcon className="size-4" />
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 pt-4 md:grid-cols-2">
        <div className="relative min-h-[255px] overflow-hidden rounded-lg">
          <img
            src="/tata-kelola/sinergi-anti-korupsi.jpg"
            alt=""
            className="absolute inset-0 size-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <div className="absolute inset-x-6 bottom-6 text-white">
            <p className="font-manrope text-base font-bold leading-6 tracking-[0.8px]">Sinergi Anti-Korupsi</p>
            <p className="font-manrope text-sm leading-6 text-white/90">
              Membangun lingkungan kampus yang transparan dan akuntabel.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-[#003421] bg-[#006b44] px-8 py-8 text-center">
          <ShieldCheckIcon className="size-10 text-[#9df5c3]" />
          <h3 className="font-noto-serif text-[26px] font-bold leading-9 text-[#9df5c3]">Komitmen Integritas</h3>
          <p className="max-w-[400px] font-manrope text-sm leading-6 text-white/90">
            Setiap data yang masuk telah melalui proses verifikasi berlapis oleh Tim Penilai Internal (TPI) untuk
            menjamin kualitas pengajuan predikat Zona Integritas.
          </p>
        </div>
      </section>
    </DashboardShell>
  );
}
