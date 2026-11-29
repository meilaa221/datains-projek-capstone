import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { DosenSummaryCard } from "@/components/dosen/DosenSummaryCard";
import { DosenTable } from "@/components/dosen/DosenTable";
import { dosenList } from "@/components/dosen/data";

export default function ProfilDosenPage() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="Jumlah Dosen"
        description="Menyajikan data jumlah dosen sebagai gambaran sumber daya akademik institusi."
      />

      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <DosenSummaryCard
          label="Total Dosen"
          value="1,248"
          icon={<img src="/dosen/profil/icon-total-dosen.svg" alt="" className="h-[15px] w-[30px]" />}
          iconBgClassName="bg-[rgba(130,216,168,0.2)]"
          progress={100}
          barColorClassName="bg-[#005032]"
          caption="Mencakup dosen tetap & tidak tetap"
        />
        <DosenSummaryCard
          label="Dosen Aktif"
          value="1,173"
          icon={<img src="/dosen/profil/icon-dosen-aktif.svg" alt="" className="h-[20.5px] w-[25px]" />}
          iconBgClassName="bg-[#c6e9e9]"
          progress={94}
          barColorClassName="bg-[#446464]"
          caption={
            <>
              <span className="font-bold text-[#005032]">94%</span> dari total populasi dosen
            </>
          }
        />
        <DosenSummaryCard
          label="Sertifikasi Pendidik"
          value="1,023"
          icon={<img src="/dosen/profil/icon-sertifikasi.svg" alt="" className="h-[26.25px] w-5" />}
          iconBgClassName="bg-[rgba(255,179,172,0.2)]"
          progress={82}
          barColorClassName="bg-[#91000f]"
          caption={
            <>
              <span className="font-bold text-[#91000f]">82%</span> Serdos tersertifikasi
            </>
          }
        />
      </section>

      <DosenTable rows={dosenList} total={1248} />
    </DashboardShell>
  );
}
