import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { AsistenView } from "@/components/superadmin/asisten/AsistenView";
import { apiGet } from "@/lib/api";
import type { InfoAsisten } from "@/lib/asisten-shared";
import { halamanPengelola } from "@/lib/auth";

export const metadata: Metadata = { title: "Asisten Datains" };

export default async function AsistenPage() {
  await halamanPengelola();
  const info = await apiGet<InfoAsisten>("/admin/asisten");

  return (
    <>
      <PageHero
        eyebrow="Visualisasi"
        title="Asisten Datains"
        description="Tulis grafik yang diinginkan dengan bahasa sehari-hari. Asisten mencari dataset yang cocok, memeriksa kualitas datanya, menyiapkan grafik beserta query SQL-nya, lalu menyimpannya setelah Anda setujui."
      />
      <AsistenView info={info} />
    </>
  );
}
