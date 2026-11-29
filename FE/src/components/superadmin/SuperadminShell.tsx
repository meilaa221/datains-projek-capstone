"use client";

import { type ReactNode, useState } from "react";
import { AdminTopbar } from "@/components/superadmin/AdminTopbar";
import { BantuanProvider } from "@/components/superadmin/bantuan/BantuanProvider";
import { navUntuk } from "@/components/superadmin/navigasi";
import { SuperadminSidebar } from "@/components/superadmin/SuperadminSidebar";
import type { Peran } from "@/lib/bantuan/topik";
import { useKunciLayar } from "@/lib/hooks/useKunciLayar";

/** Kerangka panel admin: sidebar (laci di layar kecil), bilah atas, dan isi halaman. */
export function SuperadminShell({
  nama,
  peranLabel,
  peran,
  namaSingkat,
  logo,
  emailKontak,
  children,
}: {
  nama: string;
  peranLabel: string;
  peran: Peran;
  namaSingkat: string;
  logo: string;
  /** Untuk tombol "Kirim email" di panel Bantuan. */
  emailKontak: string;
  children: ReactNode;
}) {
  const [menuBuka, setMenuBuka] = useState(false);
  const tutupMenu = () => setMenuBuka(false);
  const superadmin = peran === "SUPERADMIN";
  const groups = navUntuk(superadmin, peran !== "PIMPINAN");
  useKunciLayar(menuBuka, tutupMenu);

  return (
    <BantuanProvider groups={groups} peran={peran} emailKontak={emailKontak}>
      <div className="min-h-screen bg-gray-50">
        <SuperadminSidebar
          groups={groups}
          nama={nama}
          peranLabel={peranLabel}
          subjudul={peran === "PIMPINAN" ? "Panel Pimpinan" : "Panel Admin"}
          namaSingkat={namaSingkat}
          logo={logo}
          open={menuBuka}
          onClose={tutupMenu}
        />
        <div className="lg:pl-[252px]">
          <AdminTopbar groups={groups} nama={nama} peranLabel={peranLabel} superadmin={superadmin} onBukaMenu={() => setMenuBuka(true)} />
          <main className="flex flex-col gap-6 p-4 sm:p-6 lg:p-9">{children}</main>
        </div>
      </div>
    </BantuanProvider>
  );
}
