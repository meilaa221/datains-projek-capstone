import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { StatOverviewCard } from "@/components/indikator-kinerja-utama/StatOverviewCard";
import { YearSelector } from "@/components/indikator-kinerja-utama/YearSelector";
import { DetailTable } from "@/components/indikator-kinerja-utama/DetailTable";

const headers = ["No", "SDGs", "Contoh Program/Kegiatan yang Diakui", "Jumlah Kegiatan"];

const rows = [
  [
    "1",
    "SDG 1 – Tanpa Kemiskinan (No Poverty)",
    "Beasiswa mahasiswa kurang mampu, KIP Kuliah, pemberdayaan UMKM desa, pelatihan peningkatan pendapatan masyarakat",
    "12",
  ],
  [
    "2",
    "SDG 4 – Pendidikan Berkualitas (Quality Education)",
    "Pengembangan kurikulum, MBKM, pelatihan guru, literasi digital, penelitian pendidikan, penyediaan akses belajar",
    "25",
  ],
  [
    "3",
    "SDG 17 – Kemitraan untuk Mencapai Tujuan (Partnerships for the Goals)",
    "MoU/MoA dengan industri, pemerintah, sekolah, universitas luar negeri, program kolaborasi riset",
    "18",
  ],
  [
    "4",
    "SDG 3 – Kehidupan Sehat dan Sejahtera (SDG Pilihan 1)",
    "Penelitian kesehatan, program pencegahan stunting, pemeriksaan kesehatan masyarakat, kampanye kesehatan mental",
    "10",
  ],
  [
    "5",
    "SDG 8 – Pekerjaan Layak dan Pertumbuhan Ekonomi (SDG Pilihan 2)",
    "Inkubator bisnis, pelatihan kewirausahaan, pendampingan UMKM, program magang industri",
    "8",
  ],
];

export default function Iku7Page() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="IKU 7 - Keberlanjutan SDGs"
        description="Persentase keterlibatan perguruan tinggi dalam SDG 1 (Tanpa Kemiskinan), SDG 4 (Pendidikan Berkualitas), SDG 17 (Kemitraan), serta dua SDG lainnya sesuai dengan keunggulan institusi."
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <section className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <StatOverviewCard
            label="Capaian IKU 4"
            value="60%"
            iconSrc="/indikator-kinerja-utama/iku-7/icon-capaian.svg"
            iconWidth={18}
            iconHeight={20}
            iconBgClassName="bg-[rgba(0,107,68,0.1)]"
            progress={{ percent: 60, colorClassName: "bg-[#006b44]" }}
            caption="Target Pencapaian Keseluruhan"
          />
          <StatOverviewCard
            label="Total SDGs"
            value="5"
            iconSrc="/indikator-kinerja-utama/iku-7/icon-total-sdgs.svg"
            iconWidth={20}
            iconHeight={20}
            iconBgClassName="bg-[#f0fdf4]"
            caption={
              <div className="flex gap-2 pt-1">
                <span className="rounded bg-[#002020] px-2 py-0.5 text-[10px] text-white">
                  3 WAJIB
                </span>
                <span className="rounded bg-[#446464] px-2 py-0.5 text-[10px] text-white">
                  2 PILIHAN
                </span>
              </div>
            }
          />
          <StatOverviewCard
            label="Total Kegiatan"
            value="73"
            iconSrc="/indikator-kinerja-utama/iku-7/icon-total-kegiatan-badge.svg"
            iconWidth={40}
            iconHeight={40}
            iconBgClassName=""
            caption={
              <>
                Seluruh program SDGs
                <br />
                terintegrasi kurikulum
              </>
            }
          />
          <StatOverviewCard
            label="Periode Update"
            value="Tahunan"
            valueSize={24}
            iconSrc="/indikator-kinerja-utama/iku-7/icon-periode.svg"
            iconWidth={18}
            iconHeight={20}
            iconBgClassName="bg-[rgba(0,107,68,0.1)]"
            caption="Siklus pelaporan berkala"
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
