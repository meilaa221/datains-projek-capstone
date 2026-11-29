import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { InsightCard } from "@/components/indikator-kinerja-utama/InsightCard";
import { YearSelector } from "@/components/indikator-kinerja-utama/YearSelector";
import { DetailTable } from "@/components/indikator-kinerja-utama/DetailTable";
import { SectionBanner } from "@/components/indikator-kinerja-utama/SectionBanner";

const wtpHeaders = ["No", "Tahun Audit", "Auditor", "Opini Audit", "Nomor Laporan", "Tanggal Audit", "File Bukti"];
const wtpRows = [
  ["1", "2025", "BPK RI", "WTP", "12/LHP/XIX/2025", "15-03-2025", "PDF"],
  ["2", "2024", "BPK RI", "WTP", "10/LHP/XIX/2024", "20-03-2024", "PDF"],
];

const sakipHeaders = ["No", "Tahun", "Nilai SAKIP", "Predikat", "Evaluator", "Nomor SK/Hasil Evaluasi", "File Bukti"];
const sakipRows = [
  ["1", "2025", "85", "A", "KemenPANRB", "SAKIP-2025-001", "PDF"],
  ["2", "2024", "82", "A", "KemenPANRB", "SAKIP-2024-001", "PDF"],
];

const pelanggaranHeaders = [
  "No",
  "Nomor Laporan",
  "Tanggal",
  "Jenis Pelanggaran",
  "Unit Terlapor",
  "Status Verifikasi",
  "Status Tindak Lanjut",
];
const pelanggaranRows = [
  ["1", "AIA-2025-001", "10-01-2025", "Plagiarisme", "Fakultas Teknik", "Terverifikasi", "Selesai"],
  ["2", "AIA-2025-002", "15-03-2025", "Falsifikasi Data", "Fakultas MIPA", "Terverifikasi", "Proses"],
  ["3", "AIA-2025-003", "01-05-2025", "Pelanggaran Etika Publikasi", "Fakultas Kedokteran", "Terverifikasi", "Selesai"],
];

export default function Iku11Page() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="IKU 11 - Akuntabilitas"
        description="Opini WTP atas laporan keuangan perguruan tinggi, didukung penilaian SAKIP dan penanganan pelanggaran integritas akademik."
        descriptionClassName="max-w-3xl pt-2 font-work-sans text-lg leading-[29.25px] text-[#404944]"
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <section className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <InsightCard
            iconSrc="/indikator-kinerja-utama/detail/icon-check-circle.svg"
            iconWidth={18}
            iconHeight={20}
            label="Capaian IKU 11"
            value="83%"
            footer={
              <div className="flex flex-col gap-2">
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#eceeef]">
                  <div className="h-full rounded-full bg-[#006b44]" style={{ width: "83%" }} />
                </div>
                <p className="font-manrope text-xs font-medium text-[#3f4942]">
                  Target Pencapaian Keseluruhan
                </p>
              </div>
            }
          />
          <InsightCard
            iconSrc="/indikator-kinerja-utama/detail/icon-wtp-badge.svg"
            iconWidth={28}
            iconHeight={32}
            standaloneIcon
            label="Opini Audit"
            value="WTP"
            footer={<p className="font-manrope text-xs font-medium text-[#3f4942]">2 Tahun bertutur-turut</p>}
          />
          <InsightCard
            iconSrc="/indikator-kinerja-utama/detail/icon-gauge.svg"
            iconWidth={40}
            iconHeight={40}
            standaloneIcon
            label="Nilai SAKIP"
            value="85"
            footer={<p className="font-manrope text-xs font-medium text-[#3f4942]">(Predikat A)</p>}
          />
          <InsightCard
            iconSrc="/indikator-kinerja-utama/detail/icon-alert-triangle.svg"
            iconWidth={22}
            iconHeight={19}
            label="Pelanggaran Ditangani"
            value="3 Laporan"
            valueClassName="font-noto-serif text-2xl leading-[36px] text-[#005032]"
            footer={<p className="font-manrope text-xs font-medium text-[#3f4942]">2 Selesai, 1 Proses</p>}
          />
        </section>

        <YearSelector />
      </div>

      <div className="flex flex-col gap-3">
        <SectionBanner title="WTP Atas Laporan Keuangan PT" />
        <DetailTable headers={wtpHeaders} rows={wtpRows} />
      </div>

      <div className="flex flex-col gap-3">
        <SectionBanner title="Penilaian SAKIP" />
        <DetailTable headers={sakipHeaders} rows={sakipRows} />
      </div>

      <div className="flex flex-col gap-3">
        <SectionBanner title="Laporan Pelanggaran Integritas Akademik" />
        <DetailTable headers={pelanggaranHeaders} rows={pelanggaranRows} />
      </div>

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
