"use client";

import { useEffect, useEffectEvent } from "react";

/** Selama `aktif`: halaman di belakang tidak bisa digulir dan Esc memanggil `tutup`. Untuk modal dan laci menu. */
export function useKunciLayar(aktif: boolean, tutup: () => void) {
  const onTutup = useEffectEvent(tutup);
  useEffect(() => {
    if (!aktif) return;
    const tombol = (event: KeyboardEvent) => event.key === "Escape" && onTutup();
    const overflowSebelumnya = document.body.style.overflow;
    document.addEventListener("keydown", tombol);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", tombol);
      document.body.style.overflow = overflowSebelumnya;
    };
  }, [aktif]);
}
