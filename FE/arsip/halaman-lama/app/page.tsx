import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { FeatureStatCard, MiniStatCard } from "@/components/dashboard/StatCard";
import { AccreditationCard } from "@/components/dashboard/AccreditationCard";
import { EnrollmentGrowthChart } from "@/components/dashboard/EnrollmentGrowthChart";
import { AccreditationDonut } from "@/components/dashboard/AccreditationDonut";
import { AccreditationTable } from "@/components/dashboard/AccreditationTable";

export default function Home() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="Dashboard Utama"
        description="Visualisasi Terintegrasi Akreditasi, Data Akademik, Sumber Daya Pendidikan, dan Perkembangan Program Studi."
      />

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <AccreditationCard />
        <FeatureStatCard
          label="Total Mahasiswa"
          value="7,00"
          trend="+4.2% YoY"
          iconSrc="/dashboard/icon-stat-mahasiswa-bg.svg"
          iconWidth={61}
          iconHeight={45}
        />
        <FeatureStatCard
          label="Jumlah Dosen"
          value="30"
          iconSrc="/dashboard/icon-stat-dosen-bg.svg"
          iconWidth={53}
          iconHeight={55}
        />
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <MiniStatCard label="Fakultas" value="4" helper="Disiplin Aktif" />
        <MiniStatCard
          label="Program Studi"
          value="22"
          helper="Akreditasi Beragam"
        />
        <MiniStatCard
          label="Rasio Dosen/Mahasiswa"
          value="1:14"
          helper="Standar Unggul"
        />
      </section>

      <section className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <EnrollmentGrowthChart />
        <AccreditationDonut />
      </section>

      <AccreditationTable />
    </DashboardShell>
  );
}
