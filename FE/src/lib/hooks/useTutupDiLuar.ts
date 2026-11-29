"use client";

import { type RefObject, useEffect, useEffectEvent } from "react";

/** Menutup popover saat klik di luar elemen `ref` atau menekan Esc. */
export function useTutupDiLuar(ref: RefObject<HTMLElement | null>, aktif: boolean, tutup: () => void) {
  const onTutup = useEffectEvent(tutup);
  useEffect(() => {
    if (!aktif) return;
    const klik = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onTutup();
    };
    const tombol = (event: KeyboardEvent) => event.key === "Escape" && onTutup();
    document.addEventListener("mousedown", klik);
    document.addEventListener("keydown", tombol);
    return () => {
      document.removeEventListener("mousedown", klik);
      document.removeEventListener("keydown", tombol);
    };
  }, [ref, aktif]);
}
