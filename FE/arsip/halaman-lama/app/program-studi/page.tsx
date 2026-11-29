import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { SummaryCard } from "@/components/program-studi/SummaryCard";
import { FilterToolbar } from "@/components/program-studi/FilterToolbar";
import { ProdiTable } from "@/components/program-studi/ProdiTable";
import { Pagination } from "@/components/program-studi/Pagination";

export default function ProgramStudiPage() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="Daftar Program Studi & Akreditasi"
        description="Monitoring kualitas akademik dan status setifikasi program studi secara real-time. Pastikan kepatuhan terhadap standar BAN-PT dan lembaga internasional."
      />

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label={["TOTAL PROGRAM", "STUDI"]}
          value="42"
          iconSrc="/program-studi/icon-total-prodi.svg"
          iconBgClassName="bg-[rgba(0,80,50,0.1)]"
          iconWrapperClassName="size-12"
          iconWidth={18}
          iconHeight={18}
          progressPercent={100}
          progressColorClassName="bg-[#005032]"
          helper="Terdiri dari 12 Fakultas & Pascasarjana"
        />
        <SummaryCard
          label={["PREDIKAT UNGGUL"]}
          value="18"
          iconSrc="/program-studi/icon-predikat-unggul.svg"
          iconBgClassName="bg-[#dcfce7]"
          iconWrapperClassName="size-12"
          iconWidth={22}
          iconHeight={21}
          progressPercent={42}
          progressColorClassName="bg-[#16a34a]"
          helper="+2 Peningkatan dari tahun lalu"
          helperClassName="text-[#15803d] font-bold"
        />
        <SummaryCard
          label={["AKREDITASI", "INTERNASIONAL"]}
          value="05"
          iconSrc="/program-studi/icon-akreditasi-internasional.svg"
          iconBgClassName="bg-[#dbeafe]"
          iconWrapperClassName="h-12 w-[37.6px]"
          iconWidth={20}
          iconHeight={20}
          progressPercent={12}
          progressColorClassName="bg-[#2563eb]"
          helper="FIBAA, ABET, & AUN-QA"
        />
        <SummaryCard
          label={["AKAN", "KEDALUWARSA"]}
          value="03"
          valueClassName="text-[#ba1a1a]"
          iconSrc="/program-studi/icon-akan-kedaluwarsa.svg"
          iconBgClassName="bg-[rgba(255,218,214,0.2)]"
          iconWrapperClassName="h-12 w-[47.1px]"
          iconWidth={22}
          iconHeight={19}
          progressPercent={33}
          progressColorClassName="bg-[#ba1a1a]"
          helper="Masa berlaku < 6 Bulan"
          helperClassName="text-[#ba1a1a] font-bold"
        />
      </section>

      <div className="overflow-hidden rounded-xl border border-[#bec9c0] bg-white shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
        <FilterToolbar totalShowing="1 - 10" totalCount={42} />
        <ProdiTable />
        <Pagination />
      </div>

      <Link
        href="/"
        className="flex w-fit items-center gap-2 rounded-lg border border-[#6f7a71] px-6 py-2.5 font-manrope text-base text-[#446464]"
      >
        <img src="/program-studi/icon-back-arrow.svg" alt="" className="size-4" />
        Kembali
      </Link>
    </DashboardShell>
  );
}
