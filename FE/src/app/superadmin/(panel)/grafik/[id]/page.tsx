import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/PageHero";
import { ChartBuilder } from "@/components/superadmin/grafik/ChartBuilder";
import { halamanPengelola } from "@/lib/auth";
import { bahanPembuatGrafik } from "@/lib/pembuat-grafik";

export const metadata: Metadata = { title: "Edit Grafik" };

export default async function EditGrafikPage(props: PageProps<"/superadmin/grafik/[id]">) {
  await halamanPengelola();
  const { id } = await props.params;
  const bahan = await bahanPembuatGrafik(id);
  if (!bahan?.chart) notFound();
  const { chart, datasets, kartuAngka, folders } = bahan;

  return (
    <>
      <PageHero eyebrow="Pembuat Grafik" title="Edit Grafik" description={`Perbarui konfigurasi grafik "${chart.judul}".`} />
      <ChartBuilder
        datasets={datasets}
        chartId={chart.id}
        initialDatasetId={chart.datasetId}
        initialConfig={chart.config}
        pembandingOptions={kartuAngka}
        folders={folders}
        initialFolderId={chart.folderId}
      />
    </>
  );
}
