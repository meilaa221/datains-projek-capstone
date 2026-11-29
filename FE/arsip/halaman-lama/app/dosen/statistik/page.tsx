import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { StatistikKpiCard } from "@/components/dosen/StatistikKpiCard";
import { FacultyBarChart } from "@/components/dosen/FacultyBarChart";
import { DistributionCard } from "@/components/dosen/DistributionCard";

const TOTAL_DOSEN = 1248;

const fakultasData: { fakultas: string; values: [number, number, number] }[] = [
  { fakultas: "Teknik", values: [12, 159, 74] },
  { fakultas: "Kedokteran", values: [6, 110, 82] },
  { fakultas: "Ekonomi & Bisnis", values: [10, 144, 58] },
  { fakultas: "Ilmu Budaya", values: [12, 102, 42] },
  { fakultas: "MIPA", values: [8, 114, 62] },
  { fakultas: "Hukum", values: [5, 59, 56] },
];

const kepegawaian = [
  { label: "Tetap", sublabel: "PNS/Yayasan", value: 973, colorClassName: "bg-[#006b44]" },
  { label: "Kontrak", sublabel: "Luar Biasa", value: 275, colorClassName: "bg-[#446464]" },
];

export default function StatistikDosenPage() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2024/2025"
        title="Statistik Dosen"
        description="Menyajikan statistik dosen berdasarkan pendidikan, jabatan akademik, dan status kepegawaian."
      />

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatistikKpiCard
          icon={<img src="/dosen/statistik/icon-total-dosen.svg" alt="" className="h-[34px] w-10" />}
          badge={
            <span className="flex items-center gap-1 rounded-full bg-[rgba(0,107,68,0.1)] px-2 py-1 font-manrope text-xs font-medium leading-4 text-[#005032]">
              <img src="/dosen/statistik/icon-trend-up.svg" alt="" className="h-[7px] w-[11.667px]" />
              2.4%
            </span>
          }
          label="Total Dosen"
          value="1.248"
          progress={100}
          barColorClassName="bg-[#005032]"
        />
        <StatistikKpiCard
          icon={<img src="/dosen/statistik/icon-dosen-aktif.svg" alt="" className="h-[38px] w-[38.2px]" />}
          badge={<span className="font-manrope text-xs font-bold leading-4 text-[#3f4942]">94% Target</span>}
          label="Dosen Aktif"
          value="1.173"
          progress={94}
          barColorClassName="bg-[#446464]"
        />
        <StatistikKpiCard
          icon={<img src="/dosen/statistik/icon-sertifikasi.svg" alt="" className="h-[43px] w-[38px]" />}
          badge={<span className="font-manrope text-xs font-bold leading-4 text-[#3f4942]">82% Capaian</span>}
          label="Sertifikasi Pendidik"
          value="1.023"
          progress={82}
          barColorClassName="bg-[#005032]"
        />
        <StatistikKpiCard
          icon={<img src="/dosen/statistik/icon-rasio.svg" alt="" className="h-10 w-[34px]" />}
          badge={
            <span className="rounded bg-[rgba(0,80,50,0.1)] px-2 py-0.5 font-manrope text-xs font-bold leading-4 text-[#005032]">
              Ideal
            </span>
          }
          label="Rasio Dosen:Mahasiswa"
          value="1:24"
          progress={100}
          barColorClassName="bg-[#005032]"
        />
      </section>

      <section className="flex flex-col gap-8 rounded-xl border border-[#bec9c0] bg-white p-[25px] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/dosen/statistik/icon-fakultas.svg" alt="" className="size-5" />
            <h5 className="font-manrope text-lg font-bold leading-6 tracking-[0.9px] text-[#191c1d]">
              Distribusi Dosen Per Fakultas
            </h5>
          </div>
          <button type="button" aria-label="Opsi lainnya" className="flex items-center justify-center px-2 pb-1.5">
            <img src="/dosen/statistik/icon-more.svg" alt="" className="h-4 w-1" />
          </button>
        </div>

        <FacultyBarChart data={fakultasData} />
      </section>

      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <DistributionCard
          icon={<img src="/dosen/statistik/icon-pendidikan.svg" alt="" className="h-[18px] w-[22px]" />}
          title="Distribusi Pendidikan"
          total={TOTAL_DOSEN}
          items={[
            { label: "S3 (Doktor)", value: 374 },
            { label: "S2 (Magister)", value: 811 },
            { label: "S1 (Sarjana)", value: 63 },
          ]}
        />
        <DistributionCard
          icon={<img src="/dosen/statistik/icon-jabatan.svg" alt="" className="h-5 w-2.5" />}
          title="Jabatan Akademik"
          total={TOTAL_DOSEN}
          items={[
            { label: "Guru Besar", value: 142 },
            { label: "Lektor Kepala", value: 386 },
            { label: "Lektor", value: 413 },
            { label: "Asisten Ahli", value: 307 },
          ]}
        />

        <div className="flex flex-col gap-6 rounded-xl border border-[#bec9c0] bg-white p-[25px] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
          <div className="flex items-center gap-2">
            <img src="/dosen/statistik/icon-kepegawaian.svg" alt="" className="size-5" />
            <h5 className="font-manrope text-lg font-bold leading-6 tracking-[0.9px] text-[#191c1d]">
              Status Kepegawaian
            </h5>
          </div>
          <div className="flex flex-col py-4">
            <div className="flex h-8 w-full overflow-hidden rounded-full bg-[#f2f4f5]">
              {kepegawaian.map((item) => (
                <div
                  key={item.label}
                  className={`flex h-full items-center justify-center font-manrope text-[10px] font-bold leading-[15px] text-white ${item.colorClassName}`}
                  style={{ width: `${(item.value / TOTAL_DOSEN) * 100}%` }}
                >
                  {item.value}
                </div>
              ))}
            </div>
            <div className="flex gap-4 pt-6">
              {kepegawaian.map((item) => (
                <div key={item.label} className="flex flex-1 items-center gap-2">
                  <span className={`size-3 rounded-full ${item.colorClassName}`} />
                  <div>
                    <p className="font-manrope text-xs font-semibold leading-4 text-[#191c1d]">{item.label}</p>
                    <p className="font-manrope text-[10px] leading-[15px] text-[#3f4942]">{item.sublabel}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </DashboardShell>
  );
}
