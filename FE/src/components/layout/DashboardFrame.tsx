"use client";

import { type ReactNode, useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNavbar } from "@/components/layout/TopNavbar";
import { useKunciLayar } from "@/lib/hooks/useKunciLayar";
import type { MenuNode } from "@/lib/menu-shared";

/** Kerangka dashboard publik: sidebar (laci di layar kecil) + bilah atas + isi halaman + kaki halaman. */
export function DashboardFrame({ menu, logo, namaUniversitas, children }: { menu: MenuNode[]; logo: string; namaUniversitas: string; children: ReactNode }) {
  const [menuBuka, setMenuBuka] = useState(false);
  const tutupMenu = () => setMenuBuka(false);
  useKunciLayar(menuBuka, tutupMenu);

  return (
    <div className="min-h-screen bg-gray-50 print:bg-white">
      <a
        href="#isi-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lg"
      >
        Lewati ke isi halaman
      </a>
      <Sidebar menu={menu} logo={logo} namaUniversitas={namaUniversitas} open={menuBuka} onClose={tutupMenu} />

      <div className="flex min-h-screen flex-col lg:pl-[252px] print:pl-0">
        <TopNavbar menu={menu} onBukaMenu={() => setMenuBuka(true)} />

        <main id="isi-utama" className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-9 print:p-0">
          {children}
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eceeef] px-4 py-4 font-inter text-xs text-gray-500 sm:px-6 lg:px-9">
          <span>
            © {new Date().getFullYear()} {namaUniversitas}
          </span>
          <span>Data diperbarui otomatis dari sistem kampus · Ditenagai Datains</span>
        </footer>
      </div>
    </div>
  );
}
