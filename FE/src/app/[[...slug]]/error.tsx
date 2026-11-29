"use client";

import Link from "next/link";
import { useEffect } from "react";
import { kelasTombolGaris, kelasTombolUtama, StatusHalaman } from "@/components/layout/StatusHalaman";

export default function GalatHalaman({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error("[datains] Halaman dashboard gagal dimuat:", error);
  }, [error]);

  return (
    <StatusHalaman
      kode="!"
      judul="Halaman belum bisa ditampilkan"
      pesan={
        <>
          Data dashboard sedang tidak bisa dimuat, biasanya karena server sedang sibuk atau koneksi terputus. Coba muat ulang; bila masih gagal, hubungi admin Datains kampus.
          {error.digest ? <span className="mt-2 block font-mono text-xs text-gray-400">Kode galat: {error.digest}</span> : null}
        </>
      }
      aksi={
        <>
          <button type="button" onClick={() => retry()} className={kelasTombolUtama}>
            Coba lagi
          </button>
          <Link href="/" className={kelasTombolGaris}>
            Ke Beranda
          </Link>
        </>
      }
    />
  );
}
