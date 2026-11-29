"use client";

import { useEffect, useEffectEvent } from "react";
import { sedangMengetik } from "@/lib/teks";

/** Ctrl+K / ⌘K, atau "/" saat tidak sedang mengetik, memanggil `fokus` (mis. memfokuskan kotak cari). */
export function usePintasanCari(fokus: () => void) {
  const onFokus = useEffectEvent(fokus);
  useEffect(() => {
    const tombol = (event: KeyboardEvent) => {
      const ctrlK = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
      if (ctrlK || (event.key === "/" && !sedangMengetik(event.target))) {
        event.preventDefault();
        onFokus();
      }
    };
    window.addEventListener("keydown", tombol);
    return () => window.removeEventListener("keydown", tombol);
  }, []);
}
