import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { ChartBuilder } from "@/components/superadmin/grafik/ChartBuilder";
import { halamanPengelola } from "@/lib/auth";
import { TAMPILAN_GRAFIK_AWAL } from "@/lib/charts/tampilan";
import { bahanPembuatGrafik } from "@/lib/pembuat-grafik";

export const metadata: Metadata = { title: "Buat Grafik Baru" };

export default async function GrafikBaruPage(props: PageProps<"/superadmin/grafik/baru">) {
  await halamanPengelola();
  const bahan = await bahanPembuatGrafik(null);
  const { datasets, kartuAngka, folders } = bahan ?? { datasets: [], kartuAngka: [], folders: [] };
  // ?dataset=<id> dari tombol "Buat Grafik dari Dataset Ini" di menu Dataset.
  // ?folder=<id> dari tombol Buat Grafik Baru saat sebuah folder sedang dibuka.
  const { dataset: datasetParam, folder: folderParam } = await props.searchParams;
  const awal = datasets.find((item) => item.id === datasetParam) ?? datasets[0];

  return (
    <>
      <PageHero
        eyebrow="Pembuat Grafik"
        title="Buat Grafik Baru"
        description="Pilih template dan data. Pratinjau di sebelah kanan langsung berubah mengikuti pilihan Anda."
      />
      {datasets.length ? (
        <ChartBuilder
          datasets={datasets}
          chartId={null}
          pembandingOptions={kartuAngka}
          folders={folders}
          initialFolderId={folders.find((item) => item.id === folderParam)?.id ?? null}
          initialDatasetId={awal.id}
          initialConfig={{
            judul: "",
            deskripsi: "",
            template: "BAR",
            dimensi: awal.kolom.find((column) => column.tipe === "dimensi")?.key ?? null,
            ukuran: awal.kolom.filter((column) => column.tipe === "ukuran").slice(0, 1).map((column) => column.key),
            agregasi: "SUM",
            urutan: "NONE",
            batas: null,
            filterKolom: null,
            filterNilai: null,
            rumus: "",
            tampilan: TAMPILAN_GRAFIK_AWAL,
          }}
        />
      ) : (
        <p className="rounded-xl border border-[#bfc9c1] bg-white px-6 py-10 text-center font-inter text-sm text-[#404943]">
          Belum ada dataset. Buat dulu dataset dari menu Sumber Data, atau unggah file Excel di menu Dataset.
        </p>
      )}
    </>
  );
}
