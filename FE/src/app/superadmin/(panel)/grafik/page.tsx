import type { Metadata } from "next";
import type { ComponentProps } from "react";
import { PageHero } from "@/components/layout/PageHero";
import { GrafikManager } from "@/components/superadmin/grafik/GrafikManager";
import { apiGet } from "@/lib/api";
import { halamanPengelola } from "@/lib/auth";

export const metadata: Metadata = { title: "Pembuat Grafik" };

type DataGrafik = Omit<ComponentProps<typeof GrafikManager>, "folderAwal">;

export default async function GrafikPage(props: PageProps<"/superadmin/grafik">) {
  await halamanPengelola();
  const { folder } = await props.searchParams;
  // Grafik sudah dihitung backend, beserta halaman yang memakai tiap grafik.
  const { charts, folders, pagesByChart } = await apiGet<DataGrafik>("/admin/grafik");

  return (
    <>
      <PageHero
        eyebrow="Visualisasi"
        title="Pembuat Grafik"
        description="Buat grafik dari dataset siap pakai tanpa menulis kode. Pilih template, pilih data, lalu pasang di halaman lewat blok Grafik di menu Halaman & Menu."
      />

      <GrafikManager charts={charts} folders={folders} pagesByChart={pagesByChart} folderAwal={typeof folder === "string" ? folder : "semua"} />
    </>
  );
}
