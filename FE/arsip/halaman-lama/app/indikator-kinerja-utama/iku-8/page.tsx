import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { OverviewCard } from "@/components/indikator-kinerja-utama/OverviewCard";
import { YearSelector } from "@/components/indikator-kinerja-utama/YearSelector";
import { DetailTable } from "@/components/indikator-kinerja-utama/DetailTable";

const headers = [
  "No",
  "Nama SDM",
  "NIDN/NIP",
  "Jabatan",
  "Bentuk Keterlibatan",
  "Tingkat Kebijakan",
  "Nama Kebijakan/Kegiatan",
  "Instansi Mitra",
];

const rows = [
  [
    "1",
    "Dr. Ahmad Fauzi, S.T., M.T.",
    "0012345678",
    "Dosen",
    "Anggota Tim Penyusun",
    "Nasional",
    "Penyusunan Rancangan Permen tentang Transformasi Digital Pendidikan Tinggi",
    "Kemdiktisaintek",
  ],
  [
    "2",
    "Dr. Siti Rahma, M.Pd.",
    "0023456789",
    "Dosen",
    "Narasumber/Ahli",
    "Nasional",
    "FGD Kebijakan MBKM Nasional",
    "Kemdiktisaintek",
  ],
  [
    "3",
    "Dr. Budi Santoso, M.Si.",
    "0034567890",
    "Peneliti",
    "Kontributor Kajian",
    "Nasional",
    "Kajian Kebijakan Hilirisasi Riset",
    "BRIN",
  ],
  [
    "4",
    "Dr. Rina Wulandari, M.Kes.",
    "0045678901",
    "Dosen",
    "Anggota Tim Penyusun",
    "Daerah",
    "Penyusunan Perda Penanggulangan Stunting",
    "Pemerintah Provinsi",
  ],
  [
    "5",
    "Dr. Dedi Prasetyo, M.P.",
    "0056789012",
    "Dosen",
    "Narasumber/Ahli",
    "Daerah",
    "Penyusunan RPJMD Kabupaten",
    "Bappeda Kabupaten",
  ],
  [
    "6",
    "Dr. Sri Wahyuni, M.Kom.",
    "0067890123",
    "Dosen",
    "Kontributor Kajian",
    "Daerah",
    "Kajian Smart City Daerah",
    "Pemerintah Kota",
  ],
  [
    "7",
    "Dr. Andi Kurniawan, M.T.",
    "0078901234",
    "Dosen",
    "Anggota Tim Penyusun",
    "Industri",
    "Penyusunan Standar Operasional Produksi",
    "PT Industri Maju",
  ],
  [
    "8",
    "Dr. Maya Putri, M.M.",
    "0089012345",
    "Dosen",
    "Narasumber/Ahli",
    "Industri",
    "Penyusunan Pedoman Tata Kelola Perusahaan",
    "PT BUMN X",
  ],
  [
    "9",
    "Dr. Rudi Hartono, S.H., M.H.",
    "0090123456",
    "Dosen",
    "Saksi Ahli",
    "Nasional/Daerah",
    "Perkara Lingkungan Hidup",
    "Pengadilan Negeri",
  ],
  [
    "10",
    "Dr. Nur Aisyah, M.Pd.",
    "0011223344",
    "Dosen",
    "Anggota Tim Penyusun",
    "Daerah",
    "Penyusunan Standar Pelayanan Pendidikan",
    "Dinas Pendidikan",
  ],
];

export default function Iku8Page() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="IKU 8 - Keterlibatan Kebijakan"
        description="Jumlah dosen/peneliti yang terlibat dalam penyusunan kebijakan nasional, daerah, atau industri."
        descriptionClassName="max-w-3xl pt-2 font-manrope text-base leading-[26px] text-[#3f4942]"
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <section className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <OverviewCard
            label="Capaian IKU 4"
            value="71%"
            valueColorClassName="text-[#005032]"
            icon={
              <div className="flex size-10 items-center justify-center rounded-full bg-[#dcfce7]">
                <img
                  src="/indikator-kinerja-utama/detail/icon-check-circle.svg"
                  alt=""
                  style={{ width: 18, height: 20 }}
                />
              </div>
            }
            progress={{ percent: 71, colorClassName: "bg-[#005032]" }}
            caption="Target Pencapaian Keseluruhan"
          />
          <OverviewCard
            label="Total SDM Terlibat"
            value="10"
            icon={
              <img
                src="/indikator-kinerja-utama/detail/icon-unit-list.svg"
                alt=""
                className="size-10"
              />
            }
            caption="Dosen dan peneliti aktif"
          />
          <OverviewCard
            label="Tingkat Kebijakan"
            value="73"
            icon={
              <img src="/indikator-kinerja-utama/detail/icon-gauge.svg" alt="" className="size-10" />
            }
            caption="Nasional, Daerah, Industri"
          />
          <OverviewCard
            label="Periode Update"
            value="Tahunan"
            icon={
              <div className="flex size-10 items-center justify-center rounded-full bg-[rgba(0,80,50,0.1)]">
                <img
                  src="/indikator-kinerja-utama/detail/icon-stat-period.svg"
                  alt=""
                  style={{ width: 18, height: 20 }}
                />
              </div>
            }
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
