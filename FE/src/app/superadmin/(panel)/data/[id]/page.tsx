import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/PageHero";
import { DatasetEditor, type DatasetEditorProps } from "@/components/superadmin/data/DatasetEditor";
import { apiGetAtauNull, seg } from "@/lib/api";
import { getSesi } from "@/lib/auth";

export const metadata: Metadata = { title: "Detail Dataset" };

export default async function EditDataPage(props: PageProps<"/superadmin/data/[id]">) {
  const { id } = await props.params;
  const [isi, sesi] = await Promise.all([apiGetAtauNull<DatasetEditorProps>(`/admin/data/${seg(id)}`), getSesi()]);
  if (!isi) notFound();

  return (
    <>
      <PageHero
        eyebrow="Dataset"
        title={isi.dataset.nama}
        description={
          isi.dataset.deskripsi ||
          (isi.mode === "lihat"
            ? "Isi dataset ini. Gunakan Unduh CSV atau Salin ke Excel untuk mengolahnya sendiri."
            : "Ubah kolom dan baris dataset ini, lalu simpan.")
        }
      />
      <DatasetEditor dataset={isi.dataset} dipakai={isi.dipakai} mode={isi.mode} sinkron={isi.sinkron} superadmin={sesi?.peran === "SUPERADMIN"} />
    </>
  );
}
