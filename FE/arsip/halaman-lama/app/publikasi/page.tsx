import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { PublikasiSummaryCard, ShareBar } from "@/components/publikasi/PublikasiSummaryCard";
import { PublikasiTrendChart, publikasiSeries } from "@/components/publikasi/PublikasiTrendChart";

type JenisPublikasi = "Internasional" | "Nasional" | "Prosiding";

const trendData: { tahun: string; values: [number, number, number] }[] = [
  { tahun: "2022", values: [120, 85, 45] },
  { tahun: "2023", values: [135, 90, 60] },
  { tahun: "2024", values: [150, 110, 52] },
  { tahun: "2025", values: [180, 105, 48] },
  { tahun: "2026", values: [210, 95, 75] },
];

const kategori = [
  { label: "Scopus Q1", value: 245, percent: 70, highlight: true },
  { label: "Scopus Q2-Q4", value: 857, percent: 50, highlight: false },
];

const publikasiTerbaru: {
  judul: string;
  penulis: string;
  jenis: JenisPublikasi;
  jurnal: string;
  tahun: string;
}[] = [
  {
    judul: "Analysis of Machine Learning in Academic Governance",
    penulis: "Dr. Ahmad Faisal, et al.",
    jenis: "Internasional",
    jurnal: "IEEE Access",
    tahun: "2026",
  },
  {
    judul: "Implementasi Kurikulum Merdeka di Pendidikan Tinggi",
    penulis: "Siti Aminah, M.Pd.",
    jenis: "Nasional",
    jurnal: "Jurnal Pendidikan",
    tahun: "2026",
  },
  {
    judul: "Sustainable Energy Sources in Tropical Regions",
    penulis: "Prof. Budi Santoso",
    jenis: "Internasional",
    jurnal: "Nature Sustainability",
    tahun: "2023",
  },
  {
    judul: "Digital Transformation of University Administration",
    penulis: "Rian Hidayat",
    jenis: "Prosiding",
    jurnal: "ICET Series",
    tahun: "2023",
  },
  {
    judul: "Studi Komparasi Bibliometrik Publikasi Dosen",
    penulis: "Tim Pusat Data",
    jenis: "Nasional",
    jurnal: "Jurnal Informetrika",
    tahun: "2023",
  },
];

const jenisBadgeClassName: Record<JenisPublikasi, string> = {
  Internasional: "bg-[#c6e9e9] text-[#4a6a6a]",
  Nasional: "bg-[#e1e3e4] text-[#3f4942]",
  Prosiding: "bg-[#ffdad6] text-[#91000f]",
};

const headerCellClassName =
  "px-6 py-4 font-manrope text-xs font-semibold uppercase leading-4 tracking-[0.6px] text-[#3f4942]";

export default function PublikasiPage() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="Publikasi"
        description="Menyajikan data publikasi sebagai indikator produktivitas dan kinerja akademik institusi."
      />

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <PublikasiSummaryCard
          label="Total Publikasi"
          value="2.415"
          valueColorClassName="text-[#005032]"
          icon={<img src="/publikasi/icon-total.svg" alt="" className="h-[50px] w-10" />}
          footer={
            <p className="flex items-center gap-2 font-manrope text-xs leading-4 text-[#3f4942]">
              <span className="flex items-center font-bold text-[#005032]">
                <img src="/publikasi/icon-trend-up.svg" alt="" className="h-[7px] w-[11.667px]" />
                12.5%
              </span>
              vs tahun lalu
            </p>
          }
        />
        <PublikasiSummaryCard
          label="Jurnal Internasional"
          value="1.102"
          icon={<img src="/publikasi/icon-internasional.svg" alt="" className="h-[50px] w-11" />}
          footer={<ShareBar percent={45.6} barColorClassName="bg-[#005032]" />}
        />
        <PublikasiSummaryCard
          label="Jurnal Nasional"
          value="854"
          icon={<img src="/publikasi/icon-nasional.svg" alt="" className="h-12 w-[42px]" />}
          footer={<ShareBar percent={35.3} barColorClassName="bg-[#91000f]" />}
        />
        <PublikasiSummaryCard
          label="Prosiding & Lainnya"
          value="459"
          icon={<img src="/publikasi/icon-prosiding.svg" alt="" className="h-[50px] w-10" />}
          footer={<ShareBar percent={19.1} barColorClassName="bg-[#6f7a71]" />}
        />
      </section>

      <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="flex flex-col gap-6 rounded-xl border border-[#bec9c0] bg-[#f8fafb] p-[25px] drop-shadow-[0px_4px_10px_rgba(0,0,0,0.05)] lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h4 className="font-manrope text-lg font-bold leading-6 tracking-[0.9px] text-[#191c1d]">
              Distribusi Jenis Publikasi
              <br />
              (5 Tahun Terakhir)
            </h4>
            <div className="flex items-center gap-4">
              {publikasiSeries.map((item) => (
                <span
                  key={item.label}
                  className="flex items-center gap-1 font-manrope text-[10px] uppercase leading-[15px] text-[#3f4942]"
                >
                  <span className={`size-3 rounded-full ${item.bgClassName}`} />
                  {item.label}
                </span>
              ))}
              <button type="button" aria-label="Opsi lainnya" className="flex items-center justify-center px-1">
                <img src="/publikasi/icon-more.svg" alt="" className="h-4 w-1" />
              </button>
            </div>
          </div>

          <PublikasiTrendChart data={trendData} />
        </div>

        <div className="flex flex-col rounded-xl border border-[#bec9c0] bg-[#f8fafb] p-[25px] drop-shadow-[0px_4px_10px_rgba(0,0,0,0.05)] lg:col-span-4">
          <h4 className="pb-6 font-manrope text-lg font-bold leading-6 tracking-[0.9px] text-[#191c1d]">
            Kategori Publikasi
          </h4>

          <div className="flex flex-col gap-4 pb-8">
            {kategori.map((item) => (
              <div key={item.label} className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="font-manrope text-sm font-semibold leading-5 text-[#191c1d]">{item.label}</span>
                  <span
                    className={`font-manrope text-base font-bold leading-6 ${
                      item.highlight ? "text-[#005032]" : "text-[#191c1d]"
                    }`}
                  >
                    {item.value}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#e6e8e9]">
                  <div
                    className={`h-full rounded-full ${item.highlight ? "bg-[#005032]" : "bg-[#446464]"}`}
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Sinta 1-2", value: 412, highlight: true },
              { label: "Sinta 3-6", value: 442, highlight: false },
            ].map((item) => (
              <div key={item.label} className="rounded-lg border border-[#bec9c0] bg-[#eceeef] p-[13px]">
                <p className="font-manrope text-[10px] uppercase leading-[15px] text-[#3f4942]">{item.label}</p>
                <p
                  className={`font-manrope text-lg font-bold leading-6 tracking-[0.9px] ${
                    item.highlight ? "text-[#005032]" : "text-[#191c1d]"
                  }`}
                >
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-[#bec9c0] bg-[#f8fafb] shadow-[0px_4px_20px_0px_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-between border-b border-[#bec9c0] px-6 pb-[25px] pt-6">
          <h4 className="font-manrope text-lg font-bold leading-6 tracking-[0.9px] text-[#191c1d]">
            Daftar Publikasi Terbaru
          </h4>
          <Link
            href="#"
            className="flex items-center gap-1 font-manrope text-xs font-bold uppercase leading-4 tracking-[0.6px] text-[#005032] hover:underline"
          >
            Lihat Semua
            <img src="/publikasi/icon-arrow-right.svg" alt="" className="size-[9.333px]" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left">
            <thead className="bg-[#f2f4f5]">
              <tr>
                <th className={`${headerCellClassName} w-[72px]`}>No.</th>
                <th className={headerCellClassName}>Judul</th>
                <th className={headerCellClassName}>Penulis</th>
                <th className={headerCellClassName}>Jenis</th>
                <th className={headerCellClassName}>Jurnal / Penerbit</th>
                <th className={headerCellClassName}>Tahun</th>
              </tr>
            </thead>
            <tbody>
              {publikasiTerbaru.map((row, index) => (
                <tr key={row.judul} className="border-t border-[#bec9c0] first:border-t-0">
                  <td className="px-6 py-4">
                    <span className="flex size-6 items-center justify-center rounded bg-[rgba(0,80,50,0.1)] font-manrope text-xs font-bold text-[#005032]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </td>
                  <td className="max-w-[315px] px-6 py-4 font-manrope text-base font-bold leading-6 text-[#191c1d]">
                    {row.judul}
                  </td>
                  <td className="max-w-[160px] px-6 py-4 font-manrope text-base leading-6 text-[#191c1d]">
                    {row.penulis}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex h-[22px] items-center rounded-full px-2 font-manrope text-[10px] font-bold uppercase ${
                        jenisBadgeClassName[row.jenis]
                      }`}
                    >
                      {row.jenis}
                    </span>
                  </td>
                  <td className="max-w-[175px] px-6 py-4 font-manrope text-base leading-6 text-[#3f4942]">
                    {row.jurnal}
                  </td>
                  <td className="px-6 py-4 font-manrope text-base leading-6 text-[#191c1d]">{row.tahun}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardShell>
  );
}
