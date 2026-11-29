import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { SuperadminShell } from "@/components/superadmin/SuperadminShell";
import { getSesi, PERAN_LABEL } from "@/lib/auth";
import { getPengaturan } from "@/lib/pengaturan";

export const metadata: Metadata = {
  // Tiap halaman mengisi judulnya sendiri, mis. "Pembuat Grafik | Panel Admin Datains".
  title: { template: "%s | Panel Admin Datains", default: "Panel Admin Datains" },
  robots: { index: false, follow: false },
};

export default async function SuperadminPanelLayout({ children }: { children: ReactNode }) {
  // Proxy sudah memblokir akses tanpa sesi; di sini dicek ulang termasuk status aktif akunnya.
  const sesi = await getSesi();
  if (!sesi) notFound();
  const pengaturan = await getPengaturan();

  return (
    <SuperadminShell
      nama={sesi.nama}
      peranLabel={PERAN_LABEL[sesi.peran]}
      peran={sesi.peran}
      namaSingkat={pengaturan.namaSingkat}
      logo={pengaturan.logo}
      emailKontak={pengaturan.emailKontak}
    >
      {children}
    </SuperadminShell>
  );
}
