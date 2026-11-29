import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { StatOverviewCard } from "@/components/indikator-kinerja-utama/StatOverviewCard";
import { YearSelector } from "@/components/indikator-kinerja-utama/YearSelector";
import { DetailTable } from "@/components/indikator-kinerja-utama/DetailTable";

const headers = [
  "No",
  "Jenis Publikasi Bereputasi Internasional",
  "Jumlah",
  "Bobot",
  "Nilai Bobot",
  "Jumlah Kolaborasi Internasional",
  "Nilai Bonus (0,25 × Jumlah Kolaborasi)",
];

const rows = [
  ["1", "Artikel Jurnal Q1", "10", "1,00", "10,00", "4", "1,00"],
  ["2", "Artikel Jurnal Q2", "8", "0,75", "6,00", "2", "0,50"],
  ["3", "Artikel Jurnal Q3", "5", "0,50", "2,50", "1", "0,25"],
  ["4", "Artikel Jurnal Q4", "4", "0,25", "1,00", "0", "0,00"],
  ["5", "Prosiding Internasional Scopus/WoS", "6", "0,25", "1,50", "1", "0,25"],
];

export default function Iku6Page() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="IKU 6 - Publikasi Ilmiah"
        description="Persentase publikasi bereputasi internasional yang terindeks di Scopus atau Web of Science (WoS). Penilaian mempertimbangkan bobot kuartil jurnal serta bonus kolaborasi internasional."
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <section className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatOverviewCard
            label="Capaian IKU 6"
            value="73%"
            valueSize={28}
            iconSrc="/indikator-kinerja-utama/iku-6/icon-capaian.svg"
            iconWidth={22}
            iconHeight={17}
            iconBgClassName="bg-[rgba(130,216,168,0.2)]"
            progress={{ percent: 73, colorClassName: "bg-[#005032]" }}
            caption="Tingkat Capaian"
            captionRight="80% Target"
          />
          <StatOverviewCard
            label="Total Publikasi"
            value="33"
            valueSize={28}
            iconSrc="/indikator-kinerja-utama/iku-6/icon-total-publikasi.svg"
            iconWidth={16}
            iconHeight={20}
            iconBgClassName="bg-[#c6e9e9]"
            caption={
              <>
                Artikel jurnal dan prosiding
                <br />
                terindeks
              </>
            }
          />
          <StatOverviewCard
            label="Total Nilai Bobot"
            value="21,00"
            valueSize={28}
            iconSrc="/indikator-kinerja-utama/iku-6/icon-nilai-bobot.svg"
            iconWidth={20}
            iconHeight={19}
            iconBgClassName="bg-[#ffdad6]"
            caption={
              <>
                Nilai dasar sebelum bonus
                <br />
                kolaborasi
              </>
            }
          />
          <StatOverviewCard
            label="Bonus Kolaborasi"
            value="+2,00"
            valueSize={28}
            iconSrc="/indikator-kinerja-utama/iku-6/icon-bonus.svg"
            iconWidth={20}
            iconHeight={20}
            iconBgClassName="bg-[#9df5c3]"
            caption={
              <>
                Dari <span className="font-bold text-[#005032]">8 Kolaborasi Internasional</span>
              </>
            }
          />
        </section>

        <YearSelector />
      </div>

      <DetailTable
        headers={headers}
        rows={rows}
        totalRow={["Total", "", "33", "", "21,00", "8", "2,00"]}
      />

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
