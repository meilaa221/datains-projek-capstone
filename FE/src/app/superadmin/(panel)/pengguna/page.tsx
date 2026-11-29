import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import type { Pengguna } from "@/components/superadmin/pengguna/data";
import { PenggunaManager } from "@/components/superadmin/pengguna/PenggunaManager";
import { apiGet } from "@/lib/api";
import { halamanSuperadmin } from "@/lib/auth";
import { getPengaturan } from "@/lib/pengaturan";

export const metadata: Metadata = { title: "Manajemen Pengguna" };

export default async function PenggunaPage() {
  await halamanSuperadmin();
  const [{ pengguna, sesiId }, pengaturan] = await Promise.all([apiGet<{ pengguna: Pengguna[]; sesiId: string | null }>("/admin/pengguna"), getPengaturan()]);
  return (
    <>
      <PageHero
        eyebrow={`Tahun Akademik ${pengaturan.tahunAkademik}`}
        title="Manajemen Pengguna"
        description="Kelola akun panel admin dan hak aksesnya: Superadmin untuk konfigurasi sistem, Editor untuk menyusun dashboard, dan Pimpinan untuk melihat saja."
      />
      <PenggunaManager initialPengguna={pengguna} sesiId={sesiId} />
    </>
  );
}
