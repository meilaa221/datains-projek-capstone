import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { PengaturanForm } from "@/components/superadmin/pengaturan/PengaturanForm";
import { halamanSuperadmin } from "@/lib/auth";
import { getPengaturan } from "@/lib/pengaturan";

export const metadata: Metadata = { title: "Pengaturan" };

export default async function PengaturanPage() {
  await halamanSuperadmin();
  const pengaturan = await getPengaturan();
  return (
    <>
      <PageHero
        eyebrow={`Tahun Akademik ${pengaturan.tahunAkademik}`}
        title="Pengaturan"
        description="Kelola identitas institusi, tampilan, dan parameter keamanan portal."
      />
      <PengaturanForm initial={pengaturan} />
    </>
  );
}
