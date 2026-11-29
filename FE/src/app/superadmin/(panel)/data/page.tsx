import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { DatasetsManager, type DatasetListItem } from "@/components/superadmin/data/DatasetsManager";
import { apiGet } from "@/lib/api";
import { getSesi } from "@/lib/auth";

export const metadata: Metadata = { title: "Dataset" };

export default async function DataPage() {
  const [datasets, sesi] = await Promise.all([apiGet<DatasetListItem[]>("/admin/data"), getSesi()]);
  const bisaUbah = sesi?.peran === "SUPERADMIN" || sesi?.peran === "EDITOR";

  return (
    <>
      <PageHero
        eyebrow="Data"
        title="Dataset"
        description={
          bisaUbah
            ? "Semua dataset yang dipakai grafik dan tabel dashboard: hasil sinkronisasi sumber data, unggahan Excel, maupun yang diisi manual. Perubahan langsung tampil di semua grafik yang memakai dataset tersebut."
            : "Data mentah di balik setiap grafik dashboard. Buka dataset untuk melihat isinya, atau unduh ke Excel untuk diolah sendiri."
        }
      />
      <DatasetsManager bisaUbah={bisaUbah} datasets={datasets} />
    </>
  );
}
