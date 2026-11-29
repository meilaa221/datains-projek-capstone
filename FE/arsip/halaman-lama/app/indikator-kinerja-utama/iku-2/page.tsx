import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { MetricStatCard } from "@/components/indikator-kinerja-utama/MetricStatCard";
import { YearSelector } from "@/components/indikator-kinerja-utama/YearSelector";
import { DetailTable } from "@/components/indikator-kinerja-utama/DetailTable";

const headers = (level: string) => [
  "No",
  "Indikator",
  "Kriteria",
  "Jumlah Capaian",
  `Total Lulusan ${level}`,
  "Persentase",
];

function buildRows(lanjutStudi: [string, string]) {
  return [
    ["1", "Bekerja", "Perusahaan Swasta", "n", "N", "(n/N) × 100%"],
    ["2", "Bekerja", "Perusahaan Nirlaba", "n", "N", "(n/N) × 100%"],
    ["3", "Bekerja", "Organisasi Multilateral", "n", "N", "(n/N) × 100%"],
    ["4", "Bekerja", "Pemerintah/BUMN/BUMD", "n", "N", "(n/N) × 100%"],
    ["5", "Melanjutkan Studi", lanjutStudi[0], "n", "N", "(n/N) × 100%"],
    ["6", "Melanjutkan Studi", lanjutStudi[1], "n", "N", "(n/N) × 100%"],
    ["7", "Berwirausaha", "Pendiri/Co-Founder", "n", "N", "(n/N) × 100%"],
    ["8", "Berwirausaha", "Freelancer", "n", "N", "(n/N) × 100%"],
  ];
}

const programs = [
  {
    level: "D3",
    lanjutStudi: ["D4/S1 Terapan", "S1 Akademik"] as [string, string],
  },
  {
    level: "S1",
    lanjutStudi: ["S2 Dalam Negeri", "S2 Luar Negeri"] as [string, string],
  },
  {
    level: "S2",
    lanjutStudi: ["S3 Dalam Negeri", "S3 Luar Negeri"] as [string, string],
  },
];

export default function Iku2Page() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="IKU 2 - Kesiapan Lulusan"
        description="Persentase Lulusan Pendidikan Tinggi dan Vokasi yang Langsung Bekerja / Melanjutkan Jenjang Pendidikan Berikutnya / Berwirausaha dalam Jangka Waktu 1 Tahun Setelah Kelulusan."
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <section className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <MetricStatCard
            iconSrc="/indikator-kinerja-utama/iku-2/icon-capaian.svg"
            iconWidth={20}
            iconHeight={12}
            iconBgClassName="bg-[rgba(0,107,68,0.1)]"
            badge="+4.2%"
            label="Capaian IKU 2"
            value="79%"
            progress={{
              percent: 79,
              colorClassName: "bg-[#006b44]",
              caption: "Target Pencapaian Keseluruhan",
            }}
          />
          <MetricStatCard
            iconSrc="/indikator-kinerja-utama/iku-2/icon-bekerja.svg"
            iconWidth={20}
            iconHeight={19}
            iconBgClassName="bg-[rgba(198,233,233,0.2)]"
            label="Lulusan Bekerja"
            value="412"
            trend={{
              iconSrc: "/indikator-kinerja-utama/iku-2/icon-trend-up-small.svg",
              iconWidth: 14.7,
              iconHeight: 14,
              text: "90,91%",
              caption: "Pencapaian periode ini",
            }}
          />
          <MetricStatCard
            iconSrc="/indikator-kinerja-utama/iku-2/icon-lanjutan-studi.svg"
            iconWidth={22}
            iconHeight={18}
            iconBgClassName="bg-[rgba(198,233,233,0.2)]"
            label="Lanjutan Studi"
            value="95"
            trend={{
              iconSrc: "/indikator-kinerja-utama/iku-2/icon-trend-up-tiny.svg",
              iconWidth: 10.7,
              iconHeight: 10.7,
              text: "+12 mhs",
              caption: "Diterima jenjang lebih tinggi",
            }}
          />
          <MetricStatCard
            iconSrc="/indikator-kinerja-utama/iku-2/icon-berwirausaha.svg"
            iconWidth={20}
            iconHeight={20}
            iconBgClassName="bg-[rgba(198,233,233,0.2)]"
            label="Berwirausaha"
            value="48"
            trend={{
              iconSrc: "/indikator-kinerja-utama/iku-2/icon-status-dot.svg",
              iconWidth: 13.3,
              iconHeight: 13.3,
              text: "Aktif",
              caption: "Pendiri/freelancer aktif",
            }}
          />
        </section>

        <YearSelector />
      </div>

      <div className="flex flex-col gap-6">
        {programs.map((program) => (
          <div key={program.level} className="flex flex-col gap-0">
            <div className="rounded-t-lg bg-[#d9f5e3] px-6 py-3">
              <p className="font-manrope text-lg font-extrabold text-[#064e3b]">
                Program {program.level}
              </p>
            </div>
            <DetailTable
              headers={headers(program.level)}
              rows={buildRows(program.lanjutStudi)}
              totalRow={[
                `Total IKU 2 ${program.level}`,
                "",
                "",
                "Jumlah total n",
                "Nilai n tetap n",
                "((jumlah total n)/N) × 100%",
              ]}
            />
          </div>
        ))}
      </div>

      <Link
        href="/indikator-kinerja-utama"
        className="flex w-fit items-center gap-2 rounded-lg border border-[#6f7a71] px-6 py-2.5 font-manrope text-base text-[#446464]"
      >
        <img src="/indikator-kinerja-utama/iku-2/icon-back-arrow.svg" alt="" className="size-4" />
        Kembali
      </Link>
    </DashboardShell>
  );
}
