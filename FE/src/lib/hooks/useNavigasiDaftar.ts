"use client";

import { type KeyboardEvent, useState } from "react";

/**
 * Navigasi keyboard untuk daftar hasil (kotak cari): ↑ ↓ memilih, Enter membuka, Esc menutup.
 * `onKeyDown` dipasang di input; `pilih` menandai baris yang disorot.
 */
export function useNavigasiDaftar<T>(daftar: T[], buka: (item: T) => void, tutup: () => void) {
  const [pilih, setPilih] = useState(0);
  const aktif = Math.min(pilih, Math.max(daftar.length - 1, 0));

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setPilih(Math.min(aktif + 1, daftar.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setPilih(Math.max(aktif - 1, 0));
    } else if (event.key === "Enter" && daftar[aktif]) {
      event.preventDefault();
      buka(daftar[aktif]);
    } else if (event.key === "Escape") {
      tutup();
    }
  }

  return { pilih: aktif, setPilih, onKeyDown };
}
