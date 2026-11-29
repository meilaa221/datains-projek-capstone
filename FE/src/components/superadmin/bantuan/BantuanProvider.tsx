"use client";

import dynamic from "next/dynamic";
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import type { NavGroup } from "@/components/superadmin/navigasi";
import type { Peran } from "@/lib/bantuan/topik";
import { sedangMengetik } from "@/lib/teks";

// Panel beserta seluruh isi bantuannya baru diunduh saat Bantuan pertama kali dibuka,
// jadi halaman admin lain tidak ikut menanggung ukurannya.
const PanelBantuan = dynamic(() => import("./PanelBantuan"), { ssr: false });

type Konteks = { bukaBantuan: (topik?: string) => void };
const BantuanContext = createContext<Konteks>({ bukaBantuan: () => {} });

/** `bukaBantuan()` membuka panel untuk menu yang sedang dibuka; `bukaBantuan("unggah-excel")` langsung ke topik itu. */
export const useBantuan = () => useContext(BantuanContext);

export type FokusTopik = { id: string; n: number } | null;

export function BantuanProvider({ groups, peran, emailKontak, children }: { groups: NavGroup[]; peran: Peran; emailKontak: string; children: ReactNode }) {
  const [buka, setBuka] = useState(false);
  const [pernahDibuka, setPernahDibuka] = useState(false);
  const [fokus, setFokus] = useState<FokusTopik>(null);

  const nilai = useMemo<Konteks>(
    () => ({
      bukaBantuan: (topik) => {
        // `n` membuat permintaan topik yang sama dua kali tetap dianggap baru.
        setFokus(topik ? { id: topik, n: Date.now() } : null);
        setPernahDibuka(true);
        setBuka(true);
      },
    }),
    [],
  );

  // Tombol "?" membuka bantuan dari mana saja, kecuali saat sedang mengetik.
  useEffect(() => {
    const tombol = (event: KeyboardEvent) => {
      if (event.key === "?" && !sedangMengetik(event.target)) {
        event.preventDefault();
        nilai.bukaBantuan();
      }
    };
    window.addEventListener("keydown", tombol);
    return () => window.removeEventListener("keydown", tombol);
  }, [nilai]);

  return (
    <BantuanContext.Provider value={nilai}>
      {children}
      {pernahDibuka ? (
        <PanelBantuan buka={buka} onTutup={() => setBuka(false)} fokusTopik={fokus} groups={groups} peran={peran} emailKontak={emailKontak} />
      ) : null}
    </BantuanContext.Provider>
  );
}
