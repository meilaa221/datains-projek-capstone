import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import type { Koneksi } from "@/components/superadmin/sumber-data/data";
import { SumberDataManager } from "@/components/superadmin/sumber-data/SumberDataManager";
import { apiGet } from "@/lib/api";
import { halamanSuperadmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Sumber Data" };

export default async function SumberDataPage() {
  await halamanSuperadmin();
  // datasetManual: dataset yang bukan hasil sinkron otomatis, jadi boleh ditimpa lewat unggah file.
  const { koneksi, datasetManual } = await apiGet<{ koneksi: Koneksi[]; datasetManual: { id: string; nama: string }[] }>("/admin/sumber-data");
  return (
    <>
      <PageHero
        eyebrow="Integrasi Data"
        title="Manajemen Sumber Data"
        description="Hubungkan Neo Feeder PDDikti dan database sistem kampus (SIAKAD, SIMPEG, dll), atau unggah file CSV/Excel. Datains hanya membaca data lalu menyalinnya ke dataset sesuai jadwal, sehingga sistem sumber tidak pernah diubah."
      />
      <SumberDataManager initialKoneksi={koneksi} datasetManual={datasetManual} />
    </>
  );
}
