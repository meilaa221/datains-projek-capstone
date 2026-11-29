import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import {
  MetricSummaryTile,
  PeriodSummaryTile,
} from "@/components/indikator-kinerja-utama/SummaryTile";
import { YearSelector } from "@/components/indikator-kinerja-utama/YearSelector";
import { DetailTable } from "@/components/indikator-kinerja-utama/DetailTable";

const headers = [
  "No",
  "Sasaran",
  "Indikator Kinerja Utama",
  "Uraian Penjelasan",
  "Jumlah Kuantitatif",
  "Jumlah/Persentase",
  "Sumber Data",
  "Keterangan Lanjut",
  "Terakhir Diupdate",
];

const rows = [
  [
    "1",
    "Meningkatnya kelulusan tepat waktu mahasiswa Program D3",
    "Angka Efisiensi Edukasi (AEE) D3",
    "Persentase mahasiswa D3 yang lulus tepat waktu dibanding total mahasiswa aktif yang menjadi sasaran perhitungan.",
    "Jumlah mahasiswa lulus tepat waktu D3",
    "AEE Realisasi = (Jumlah mahasiswa lulus tepat waktu ÷ Total mahasiswa aktif) × 100% = 30%",
    "PDDIKTI, Sistem Akademik",
    "AEE Ideal = 33%, Tingkat Pencapaian = (30% ÷ 33%) × 100% = 90,91%",
    "Tahunan",
  ],
  [
    "2",
    "Meningkatnya kelulusan tepat waktu mahasiswa Program S1",
    "Angka Efisiensi Edukasi (AEE) S1",
    "Persentase mahasiswa S1 yang lulus tepat waktu dibanding total mahasiswa aktif yang menjadi sasaran perhitungan.",
    "Jumlah mahasiswa lulus tepat waktu S1",
    "AEE Realisasi = (Jumlah mahasiswa lulus tepat waktu ÷ Total mahasiswa aktif) × 100% = 20%",
    "PDDIKTI, Sistem Akademik",
    "AEE Ideal = 25%, Tingkat Pencapaian = (20% ÷ 25%) × 100% = 80,00%",
    "Tahunan",
  ],
  [
    "3",
    "Meningkatnya kelulusan tepat waktu mahasiswa Program S2",
    "Angka Efisiensi Edukasi (AEE) S2",
    "Persentase mahasiswa S2 yang lulus tepat waktu dibanding total mahasiswa aktif yang menjadi sasaran perhitungan.",
    "Jumlah mahasiswa lulus tepat waktu S2",
    "AEE Realisasi = (Jumlah mahasiswa lulus tepat waktu ÷ Total mahasiswa aktif) × 100% = 45%",
    "PDDIKTI, Sistem Akademik",
    "AEE Ideal = 50%, Tingkat Pencapaian = (45% ÷ 50%) × 100% = 90,00%",
    "Tahunan",
  ],
  [
    "4",
    "Meningkatnya kelulusan tepat waktu mahasiswa Program S3",
    "Angka Efisiensi Edukasi (AEE) S3",
    "Persentase mahasiswa S3 yang lulus tepat waktu dibanding total mahasiswa aktif yang menjadi sasaran perhitungan.",
    "Jumlah mahasiswa lulus tepat waktu S3",
    "AEE Realisasi = (Jumlah mahasiswa lulus tepat waktu ÷ Total mahasiswa aktif) × 100% = 30%",
    "PDDIKTI, Sistem Akademik",
    "AEE Ideal = 33%, Tingkat Pencapaian = (30% ÷ 33%) × 100% = 90,91%",
    "Tahunan",
  ],
];

export default function Iku1Page() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="IKU 1 - Kelulusan Tepat Waktu"
        description="Angka Efisiensi Edukasi (AEE) per jenjang program studi. Data bersumber dari PDDikti dan sistem akademik, diperbarui setiap tahun"
        descriptionClassName="max-w-3xl pt-2 font-manrope text-base leading-[26px] text-[#3f4942]"
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <section className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricSummaryTile
            iconSrc="/indikator-kinerja-utama/detail/icon-stat-average.svg"
            iconWidth={18}
            iconHeight={18}
            iconBgClassName="bg-[rgba(0,107,68,0.1)]"
            label="Rata-rata AEE"
            value="87,7 %"
            progressPercent={87.7}
            progressColorClassName="bg-[#005032]"
            footerIconSrc="/indikator-kinerja-utama/detail/icon-trend-up-small.svg"
            footerIconWidth={10}
            footerIconHeight={10}
            footerText="Tingkat Pencapaian"
          />
          <MetricSummaryTile
            iconSrc="/indikator-kinerja-utama/detail/icon-stat-best.svg"
            iconWidth={16}
            iconHeight={21}
            iconBgClassName="bg-[rgba(198,233,233,0.3)]"
            label="Jenjang Terbaik"
            value="D3"
            progressPercent={90.91}
            progressColorClassName="bg-[#446464]"
            footerIconSrc="/indikator-kinerja-utama/detail/icon-trend-up-medium.svg"
            footerIconWidth={10}
            footerIconHeight={6}
            footerText="90,91%"
          />
          <MetricSummaryTile
            iconSrc="/indikator-kinerja-utama/detail/icon-stat-warning.svg"
            iconWidth={20}
            iconHeight={20}
            iconBgClassName="bg-[rgba(255,218,214,0.2)]"
            label="Perlu Perhatian"
            value="S1"
            progressPercent={80}
            progressColorClassName="bg-[#ba1a1a]"
            footerIconSrc="/indikator-kinerja-utama/detail/icon-trend-down.svg"
            footerIconWidth={11}
            footerIconHeight={9.5}
            footerText="80,00%"
          />
          <PeriodSummaryTile
            iconSrc="/indikator-kinerja-utama/detail/icon-stat-period.svg"
            iconWidth={18}
            iconHeight={20}
            primaryText="Tahunan"
            secondaryText="Sumber : PDDikti, Siakad"
          />
        </section>

        <YearSelector />
      </div>

      <DetailTable headers={headers} rows={rows} />

      <Link
        href="/indikator-kinerja-utama"
        className="flex w-fit items-center gap-2 rounded-lg border border-[#6f7a71] px-6 py-2.5 font-manrope text-base text-[#446464]"
      >
        <img src="/indikator-kinerja-utama/detail/icon-back-arrow.svg" alt="" className="size-4" />
        Kembali
      </Link>
    </DashboardShell>
  );
}
