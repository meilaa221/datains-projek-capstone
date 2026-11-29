import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { MetricCard } from "@/components/indikator-kinerja-utama/MetricCard";
import { IkuTable } from "@/components/indikator-kinerja-utama/IkuTable";

export default function IndikatorKinerjaUtamaPage() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="Dashboard Indikator Kinerja Utama"
        description={
          <>
            Dashboard Pemantauan dan Analisis Capaian 11 Indikator Kinerja
            Utama (IKU) Perguruan Tinggi untuk Mendukung Peningkatan Mutu
            Pendidikan, Penelitian, Pengabdian, dan Tata Kelola Institusi.
          </>
        }
        descriptionClassName="max-w-3xl pt-2 font-manrope text-base leading-[26px] text-[#3f4942]"
      />

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          iconSrc="/indikator-kinerja-utama/icon-metric-talenta.svg"
          iconWidth={46}
          iconHeight={42}
          value="76%"
          label="Talenta"
          progressPercent={76}
          progressColorClassName="bg-[#005032]"
        />
        <MetricCard
          iconSrc="/indikator-kinerja-utama/icon-metric-inovasi.svg"
          iconWidth={39}
          iconHeight={44}
          value="61%"
          label="Inovasi"
          progressPercent={61}
          progressColorClassName="bg-[#6f7a71]"
        />
        <MetricCard
          iconSrc="/indikator-kinerja-utama/icon-metric-dampak.svg"
          iconWidth={44}
          iconHeight={44}
          value="54%"
          label="Dampak"
          progressPercent={54}
          progressColorClassName="bg-[#ba1a1a]"
        />
        <MetricCard
          iconSrc="/indikator-kinerja-utama/icon-metric-tatakelola.svg"
          iconWidth={44}
          iconHeight={44}
          value="82%"
          label="Tata Kelola"
          progressPercent={82}
          progressColorClassName="bg-[#446464]"
        />
      </section>

      <IkuTable />
    </DashboardShell>
  );
}
