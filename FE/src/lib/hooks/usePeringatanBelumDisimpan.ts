"use client";

import { useEffect } from "react";

/** Browser meminta konfirmasi sebelum tab ditutup atau dimuat ulang selagi ada perubahan yang belum disimpan. */
export function usePeringatanBelumDisimpan(adaPerubahan: boolean) {
  useEffect(() => {
    if (!adaPerubahan) return;
    const peringatan = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", peringatan);
    return () => window.removeEventListener("beforeunload", peringatan);
  }, [adaPerubahan]);
}
