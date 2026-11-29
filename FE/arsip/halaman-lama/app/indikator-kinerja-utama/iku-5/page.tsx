import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { StatOverviewCard } from "@/components/indikator-kinerja-utama/StatOverviewCard";
import { YearSelector } from "@/components/indikator-kinerja-utama/YearSelector";
import { DetailTable } from "@/components/indikator-kinerja-utama/DetailTable";

const headers = ["No", "Jenis Luaran IKU 5", "Jumlah (Judul/Produk)"];

const rows = [
  ["1", "Jurnal ilmiah hasil kolaborasi", "5 artikel"],
  ["2", "Buku akademik hasil kolaborasi", "2 buku"],
  ["3", "Chapter dalam buku akademik hasil kolaborasi", "3 chapter"],
  ["4", "Handbook hasil kolaborasi", "1 handbook"],
  ["5", "Guideline/Pedoman hasil kolaborasi", "2 dokumen"],
  ["6", "Manual hasil kolaborasi", "1 manual"],
  ["7", "Textbook hasil kolaborasi", "1 buku"],
  ["8", "Monograf hasil kolaborasi", "1 monograf"],
  ["9", "Ensiklopedia hasil kolaborasi", "0"],
  ["10", "Kamus hasil kolaborasi", "0"],
  ["11", "Studi kasus kolaborasi", "4 studi kasus"],
  ["12", "Produk fisik hasil kolaborasi", "3 produk"],
  ["13", "Produk digital hasil kolaborasi", "2 aplikasi/sistem"],
  ["14", "Algoritme hasil kolaborasi", "1 algoritme"],
  ["15", "Prototipe hasil kolaborasi", "2 prototipe"],
  ["16", "Pengembangan invensi dengan mitra", "3 invensi"],
  ["17", "Karya visual hasil kolaborasi", "2 karya"],
  ["18", "Karya audio hasil kolaborasi", "1 karya"],
  ["19", "Karya audiovisual hasil kolaborasi", "1 karya"],
  ["20", "Karya pertunjukan (performance) hasil kolaborasi", "2 pertunjukan"],
];

export default function Iku5Page() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="IKU 5 - Kemitraan"
        description="Rasio luaran kerja sama perguruan tinggi dengan industri, start-up, dan lembaga mitra."
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <section className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <StatOverviewCard
            label="Capaian IKU 4"
            value="73%"
            iconSrc="/indikator-kinerja-utama/iku-5/icon-capaian.svg"
            iconWidth={18}
            iconHeight={20}
            iconBgClassName="bg-[rgba(0,107,68,0.1)]"
            progress={{ percent: 73, colorClassName: "bg-[#006b44]" }}
            caption="Target Pencapaian Keseluruhan"
          />
          <StatOverviewCard
            label="Total Luaran"
            value="36"
            iconSrc="/indikator-kinerja-utama/iku-5/icon-total-luaran.svg"
            iconWidth={20}
            iconHeight={20}
            iconBgClassName="bg-[#f0fdf4]"
            caption="Dari seluruh kategori kolaborasi"
          />
          <StatOverviewCard
            label="Mitra Aktif"
            value="3"
            iconSrc="/indikator-kinerja-utama/iku-5/icon-mitra-aktif.svg"
            iconWidth={20}
            iconHeight={16}
            iconBgClassName="bg-[rgba(0,107,68,0.1)]"
            caption="Start-Up, Industri, Lembaga"
          />
          <StatOverviewCard
            label="Periode Update"
            value="Tahunan"
            valueSize={24}
            iconSrc="/indikator-kinerja-utama/iku-5/icon-periode.svg"
            iconWidth={18}
            iconHeight={20}
            iconBgClassName="bg-[rgba(0,107,68,0.1)]"
            caption="Siklus pelaporan berkala"
          />
        </section>

        <YearSelector />
      </div>

      <DetailTable
        headers={headers}
        rows={rows}
        totalRow={["Total Luaran", "", "36 luaran"]}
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
