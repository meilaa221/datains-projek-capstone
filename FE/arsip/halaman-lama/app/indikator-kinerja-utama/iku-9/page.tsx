import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { InsightCard } from "@/components/indikator-kinerja-utama/InsightCard";
import { YearSelector } from "@/components/indikator-kinerja-utama/YearSelector";
import { DetailTable } from "@/components/indikator-kinerja-utama/DetailTable";

const headers = ["No", "Sumber Pendapatan", "Kategori", "Mitra/Unit", "Realisasi (Rp)", "Bukti"];

const rows = [
  ["1", "Hibah Penelitian Kemendikbud", "Riset & Inovasi", "Kemendikbud", "500.000.000", "Kontrak Hibah"],
  ["2", "Penelitian Kerja Sama Industri", "Riset & Inovasi", "PT ABC", "300.000.000", "MoA & Invoice"],
  ["3", "Royalti HKI/Paten", "Riset & Inovasi", "Direktorat HKI", "50.000.000", "Bukti Royalti"],
  ["4", "Pelatihan Sertifikasi Profesi", "Kerja Sama & Layanan", "LSP XYZ", "150.000.000", "Laporan Keuangan"],
  ["5", "Jasa Laboratorium", "Kerja Sama & Layanan", "Industri Mitra", "100.000.000", "Invoice"],
  ["6", "Sewa Gedung Aula", "Unit Bisnis", "Internal/Eksternal", "75.000.000", "Bukti Sewa"],
  ["7", "Kantin Kampus", "Unit Bisnis", "Unit Usaha", "60.000.000", "Laporan Pendapatan"],
  ["8", "Penerbitan Jurnal & Buku", "Unit Bisnis", "Penerbit Universitas", "40.000.000", "Laporan Keuangan"],
];

const totalRow = ["Total Pendapatan Non Mahasiswa", "", "", "1.275.000.000", ""];

export default function Iku9Page() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="IKU 9 - Kemandirian Pendapatan"
        description="Persentase pendapatan nonpendidikan terhadap total pendapatan institusi."
        descriptionClassName="max-w-3xl pt-2 font-work-sans text-lg leading-[29.25px] text-[#404944]"
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <section className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <InsightCard
            iconSrc="/indikator-kinerja-utama/detail/icon-check-circle.svg"
            iconWidth={18}
            iconHeight={20}
            label="Capaian IKU 4"
            value="84%"
            footer={
              <div className="flex flex-col gap-2">
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#eceeef]">
                  <div className="h-full rounded-full bg-[#006b44]" style={{ width: "84%" }} />
                </div>
                <p className="font-manrope text-xs font-medium text-[#3f4942]">
                  Target Pencapaian Keseluruhan
                </p>
              </div>
            }
          />
          <InsightCard
            iconSrc="/indikator-kinerja-utama/detail/icon-coin.svg"
            iconWidth={34}
            iconHeight={33}
            standaloneIcon
            label="Total pendapatan Non-UKT"
            value="Rp. 1.275.000.000"
            valueClassName="font-noto-serif text-xl leading-[48px] text-[#005032]"
          />
          <InsightCard
            iconSrc="/indikator-kinerja-utama/detail/icon-star.svg"
            iconWidth={40}
            iconHeight={40}
            standaloneIcon
            label="Sumber Terbesar"
            value="Rp. 500.000.000"
            valueClassName="font-noto-serif text-xl leading-[48px] text-[#005032]"
            footer={
              <p className="font-manrope text-xs font-medium leading-tight text-[#3f4942]">
                Hibah Penelitian Kemendikbud
              </p>
            }
          />
          <InsightCard
            iconSrc="/indikator-kinerja-utama/detail/icon-category-grid.svg"
            iconWidth={19}
            iconHeight={20}
            label="Kategori"
            value="3"
            valueClassName="font-noto-serif text-2xl leading-[36px] text-[#005032]"
            footer={
              <div className="flex flex-wrap gap-1.5">
                {["RISET", "KERJASAMA", "BISNIS"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded bg-[#eceeef] px-2 py-0.5 font-manrope text-[10px] font-bold text-[#3f4942]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            }
          />
        </section>

        <YearSelector />
      </div>

      <DetailTable headers={headers} rows={rows} totalRow={totalRow} />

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
