import Link from "next/link";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { GroupedBarChart } from "@/components/tridharma/GroupedBarChart";
import { NavButtons } from "@/components/tridharma/NavButtons";

type StatusKegiatan = "Selesai" | "On-Going" | "Verifikasi";

const trenKegiatan = [
  { tahun: "2022", penelitian: 140, pengabdian: 90 },
  { tahun: "2023", penelitian: 160, pengabdian: 110 },
  { tahun: "2024", penelitian: 155, pengabdian: 130 },
  { tahun: "2025", penelitian: 180, pengabdian: 145 },
  { tahun: "2026", penelitian: 195, pengabdian: 160 },
];

const sumberPendanaan = [
  { label: "Internal Institusi", percent: 55, barClassName: "bg-[#005032]" },
  { label: "Hibah Nasional", percent: 30, barClassName: "bg-[#82d8a8]" },
  { label: "Kerjasama Internasional", percent: 15, barClassName: "bg-[#446464]" },
];

const kegiatanTerbaru: {
  judul: string;
  ketua: string;
  jenis: string;
  sumberDana: string;
  status: StatusKegiatan;
}[] = [
  {
    judul: "Analisis Big Data untuk Prediksi",
    ketua: "Prof. Dr. Ir. Sudarsono",
    jenis: "Penelitian",
    sumberDana: "Hibah Nasional",
    status: "Selesai",
  },
  {
    judul: "Pemberdayaan UMKM Digital di…",
    ketua: "Dr. Maria Ulfa, M.M.",
    jenis: "Pengabdian",
    sumberDana: "Internal",
    status: "On-Going",
  },
  {
    judul: "Studi Ketahanan Pangan…",
    ketua: "Agus Setiawan, Ph.D.",
    jenis: "Penelitian",
    sumberDana: "Internasional",
    status: "Verifikasi",
  },
  {
    judul: "Optimasi Jaringan Listrik…",
    ketua: "Ir. Bambang Triyono",
    jenis: "Penelitian",
    sumberDana: "Internal",
    status: "On-Going",
  },
  {
    judul: "Pelatihan Pengolahan Limbah…",
    ketua: "Dr. Sari Widiastuti",
    jenis: "Pengabdian",
    sumberDana: "Hibah Nasional",
    status: "Selesai",
  },
];

const statusClassName: Record<StatusKegiatan, string> = {
  Selesai: "bg-[#d1fae5] text-[#065f46]",
  "On-Going": "bg-[#fef3c7] text-[#92400e]",
  Verifikasi: "bg-[#e0f2fe] text-[#075985]",
};

const cardClassName =
  "rounded-xl border border-[rgba(111,122,113,0.1)] bg-white drop-shadow-[0px_4px_10px_rgba(0,0,0,0.05)]";

function SummaryCard({
  icon,
  badge,
  label,
  value,
  progress,
  barClassName,
}: {
  icon: ReactNode;
  badge?: ReactNode;
  label: string;
  value: string;
  progress: number;
  barClassName: string;
}) {
  return (
    <div className={`${cardClassName} flex flex-col gap-1 p-[25px]`}>
      <div className="flex items-start justify-between">
        {icon}
        {badge}
      </div>
      <p className="pt-3 font-manrope text-base leading-6 text-[#3f4942]">{label}</p>
      <p className="pb-3 font-manrope text-[32px] font-bold leading-[48px] text-[#191c1d]">{value}</p>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#eceeef]">
        <div className={`h-full ${barClassName}`} style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

const headerCellClassName =
  "px-6 py-4 font-manrope text-base font-bold uppercase leading-6 tracking-[0.8px] text-[#3f4942]";

export default function PenelitianPengabdianPage() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="Penelitian dan Pengabdian"
        description="Dashboard ini menyajikan informasi jumlah, tren, dan sebaran penelitian sebagai indikator produktivitas serta kontribusi ilmiah institusi."
      />

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={<img src="/tridharma/penelitian/icon-total-penelitian.svg" alt="" className="h-12 w-[42.057px]" />}
          badge={
            <span className="flex items-center font-manrope text-xs font-bold leading-4 text-[#005032]">
              <img src="/tridharma/penelitian/icon-trend-up.svg" alt="" className="h-2 w-[13.333px]" />
              +4.2%
            </span>
          }
          label="Total Penelitian"
          value="1.150"
          progress={75}
          barClassName="bg-[#005032]"
        />
        <SummaryCard
          icon={<img src="/tridharma/penelitian/icon-total-pengabdian.svg" alt="" className="size-[46px]" />}
          label="Total Pengabdian"
          value="840"
          progress={60}
          barClassName="bg-[#446464]"
        />
        <SummaryCard
          icon={<img src="/tridharma/penelitian/icon-dana-penelitian.svg" alt="" className="size-[46px]" />}
          label="Dana Penelitian"
          value="Rp 12,5 M"
          progress={85}
          barClassName="bg-[#005032]"
        />
        <SummaryCard
          icon={<img src="/tridharma/penelitian/icon-dana-pengabdian.svg" alt="" className="h-12 w-[43px]" />}
          label="Dana Pengabdian"
          value="Rp 4,8 M"
          progress={45}
          barClassName="bg-[#446464]"
        />
      </section>

      <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
        <div className={`${cardClassName} flex flex-col gap-8 p-[25px] lg:col-span-2`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-8">
              <h4 className="font-noto-serif text-lg font-bold leading-6 tracking-[0.9px] text-[#191c1d]">
                Tren Kegiatan (5 Tahun Terakhir)
              </h4>
              <div className="flex items-center gap-4 font-manrope text-xs font-medium leading-4 text-[#3f4942]">
                <span className="flex items-center gap-2">
                  <span className="size-3 rounded-full bg-[#005032]" /> Penelitian
                </span>
                <span className="flex items-center gap-2">
                  <span className="size-3 rounded-full bg-[#82d8a8]" /> Pengabdian
                </span>
              </div>
            </div>
            <button type="button" aria-label="Opsi lainnya" className="flex items-center justify-center px-1">
              <img src="/tridharma/penelitian/icon-more.svg" alt="" className="h-4 w-1" />
            </button>
          </div>

          <GroupedBarChart
            data={trenKegiatan.map((item) => ({ label: item.tahun, values: [item.penelitian, item.pengabdian] }))}
            colorClassNames={["bg-[#006b44]", "bg-[#82d8a8]"]}
          />
        </div>

        <div className={`${cardClassName} flex flex-col gap-8 p-[25px]`}>
          <h4 className="font-noto-serif text-lg font-bold leading-6 tracking-[0.9px] text-[#191c1d]">
            Sumber Pendanaan
          </h4>
          <div className="flex flex-col gap-6">
            {sumberPendanaan.map((item) => (
              <div key={item.label} className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-manrope text-sm font-semibold leading-5 text-[#191c1d]">{item.label}</span>
                  <span className="font-manrope text-base font-bold leading-6 text-[#005032]">{item.percent}%</span>
                </div>
                <div className="h-3 w-full rounded-full bg-[#eceeef]">
                  <div className={`h-full rounded-full ${item.barClassName}`} style={{ width: `${item.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-3 rounded-lg bg-[#f2f4f5] px-4 pb-4 pt-6">
            <img src="/tridharma/penelitian/icon-info.svg" alt="" className="size-5 shrink-0" />
            <p className="font-manrope text-xs font-medium leading-[19.5px] text-[#3f4942]">
              Peningkatan pendanaan internal sebesar 12% tercatat dari alokasi dana efisiensi operasional tahun
              berjalan.
            </p>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-[rgba(111,122,113,0.1)] bg-white shadow-[0px_4px_20px_0px_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-between border-b border-[rgba(190,201,192,0.3)] px-6 pb-[25px] pt-6">
          <h4 className="font-noto-serif text-lg font-bold leading-6 tracking-[0.9px] text-[#191c1d]">
            Daftar Kegiatan Terbaru
          </h4>
          <Link href="#" className="flex items-center gap-1 font-manrope text-base leading-6 text-[#005032] hover:underline">
            Lihat Semua
            <img src="/tridharma/penelitian/icon-chevron-right-green.svg" alt="" className="h-[9px] w-[5.55px]" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left">
            <thead>
              <tr>
                <th className={`${headerCellClassName} w-[78px]`}>No.</th>
                <th className={headerCellClassName}>Judul Kegiatan</th>
                <th className={headerCellClassName}>
                  Ketua
                  <br />
                  Pelaksana
                </th>
                <th className={headerCellClassName}>Jenis</th>
                <th className={headerCellClassName}>
                  Sumber
                  <br />
                  Dana
                </th>
                <th className={headerCellClassName}>Status</th>
              </tr>
            </thead>
            <tbody>
              {kegiatanTerbaru.map((row, index) => (
                <tr key={row.judul} className="border-t border-[rgba(190,201,192,0.2)]">
                  <td className="px-6 py-4">
                    <span className="flex size-6 items-center justify-center rounded bg-[rgba(0,80,50,0.1)] font-manrope text-xs font-bold text-[#005032]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </td>
                  <td className="max-w-[270px] truncate py-4 pl-6 font-manrope text-base font-semibold leading-6 text-[#191c1d]">
                    {row.judul}
                  </td>
                  <td className="max-w-[200px] py-4 pl-12 pr-6 font-manrope text-sm font-semibold leading-5 text-[#3f4942]">
                    {row.ketua}
                  </td>
                  <td className="px-6 py-4 font-manrope text-sm font-semibold leading-5 text-[#3f4942]">{row.jenis}</td>
                  <td className="px-6 py-4 font-manrope text-sm font-semibold leading-5 text-[#3f4942]">
                    {row.sumberDana}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded px-2.5 py-[1.5px] font-manrope text-xs font-semibold leading-[18px] whitespace-nowrap ${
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

      <NavButtons next="/tridharma/penelitian/proposal-masuk" />
    </DashboardShell>
  );
}
