import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { InsightCard } from "@/components/indikator-kinerja-utama/InsightCard";
import { YearSelector } from "@/components/indikator-kinerja-utama/YearSelector";
import { DetailTable } from "@/components/indikator-kinerja-utama/DetailTable";

const headers = [
  "No",
  "Unit Kerja/Fakultas",
  "Jenis Usulan",
  "Tahun",
  "Status Pengajuan",
  "Nomor Surat Usulan",
  "Bukti Pengajuan",
];

const rows = [
  ["1", "Fakultas Teknik", "WBK", "2025", "Diajukan", "001/ZI/FT/2025", "Surat Usulan"],
  ["2", "Fakultas Ekonomi dan Bisnis", "WBK", "2025", "Diajukan", "002/ZI/FEB/2025", "Surat Usulan"],
  ["3", "Fakultas Hukum", "WBBM", "2025", "Diajukan", "003/ZI/FH/2025", "Surat Usulan"],
  ["4", "Biro Akademik dan Kemahasiswaan", "WBK", "2025", "Diajukan", "004/ZI/BAK/2025", "Surat Usulan"],
  ["5", "LPPM", "WBK", "2025", "Diajukan", "005/ZI/LPPM/2025", "Surat Usulan"],
];

const totalRow = ["Total Unit Kerja Mengusulkan ZI", "", "", "", "", "5 Unit"];

export default function Iku10Page() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="IKU 10 - Zona Integritas (WBK/WBBM)"
        description="Jumlah usulan Zona Integritas (WBK/WBBM). Mengukur komitmen unit kerja dan fakultas dalam membangun tata kelola yang bersih, transparan, dan akuntabel."
        descriptionClassName="max-w-3xl pt-2 font-work-sans text-lg leading-[29.25px] text-[#404944]"
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <section className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <InsightCard
            iconSrc="/indikator-kinerja-utama/detail/icon-check-circle.svg"
            iconWidth={18}
            iconHeight={20}
            label="Capaian IKU 10"
            value="3"
            footer={<p className="font-manrope text-xs font-medium text-[#3f4942]">Usulan yang diterima</p>}
          />
          <InsightCard
            iconSrc="/indikator-kinerja-utama/detail/icon-unit-list.svg"
            iconWidth={40}
            iconHeight={40}
            standaloneIcon
            label="Total Unit Mengusulkan"
            value="5"
            footer={<p className="font-manrope text-xs font-medium text-[#3f4942]">Unit</p>}
          />
          <InsightCard
            iconSrc="/indikator-kinerja-utama/detail/icon-document.svg"
            iconWidth={40}
            iconHeight={40}
            standaloneIcon
            label="Jenis Usulan WBK"
            value="4"
            footer={<p className="font-manrope text-xs font-medium text-[#3f4942]">Unit</p>}
          />
          <InsightCard
            iconSrc="/indikator-kinerja-utama/detail/icon-document.svg"
            iconWidth={40}
            iconHeight={40}
            standaloneIcon
            label="Jenis Usulan WBBM"
            value="1"
            footer={<p className="font-manrope text-xs font-medium text-[#3f4942]">Unit</p>}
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
