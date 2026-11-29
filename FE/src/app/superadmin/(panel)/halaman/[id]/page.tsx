import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ComponentProps } from "react";
import { PageHero } from "@/components/layout/PageHero";
import { PageEditor } from "@/components/superadmin/halaman/PageEditor";
import { apiGetAtauNull, seg } from "@/lib/api";
import { halamanPengelola } from "@/lib/auth";

export const metadata: Metadata = { title: "Susun Halaman" };

export default async function EditHalamanPage(props: PageProps<"/superadmin/halaman/[id]">) {
  await halamanPengelola();
  const { id } = await props.params;
  // Semua grafik sudah dihitung backend, agar blok langsung menampilkan angkanya begitu grafik dipilih di editor.
  const editor = await apiGetAtauNull<ComponentProps<typeof PageEditor>>(`/admin/halaman/${seg(id)}`);
  if (!editor) notFound();

  return (
    <>
      <PageHero eyebrow="Halaman & Menu" title={editor.page.judul} description={`Susun blok untuk halaman ${editor.page.path}.`} />
      <PageEditor page={editor.page} blocks={editor.blocks} data={editor.data} context={editor.context} />
    </>
  );
}
