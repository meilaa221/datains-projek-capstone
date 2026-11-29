import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import type { InfoHalaman } from "@/components/superadmin/halaman/struktur/GrupMenu";
import { StrukturSitus } from "@/components/superadmin/halaman/struktur/StrukturSitus";
import { apiGet } from "@/lib/api";
import { halamanPengelola } from "@/lib/auth";
import type { MenuNode } from "@/lib/menu-shared";

export const metadata: Metadata = { title: "Halaman & Menu" };

export default async function HalamanPage() {
  await halamanPengelola();
  const [halaman, { menu }] = await Promise.all([apiGet<InfoHalaman[]>("/admin/halaman"), apiGet<{ menu: MenuNode[] }>("/admin/menu")]);

  return (
    <>
      <PageHero
        eyebrow="Situs Publik"
        title="Halaman & Menu"
        description="Buat halaman situs publik, atur letaknya di sidebar, lalu susun isinya dari blok grafik, tabel, dan teks."
      />
      <StrukturSitus menu={menu} halaman={halaman} />
    </>
  );
}
