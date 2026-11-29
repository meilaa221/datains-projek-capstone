"use client";

import Link from "next/link";
import { useEffect } from "react";
import { kelasTombolGaris, kelasTombolUtama, StatusHalaman } from "@/components/layout/StatusHalaman";

export default function GalatPanel({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error("[datains] Halaman panel admin gagal dimuat:", error);
  }, [error]);

  const backendMati = /backend|tidak bisa dihubungi|fetch failed/i.test(error.message);

  return (
    <StatusHalaman
      kode="!"
      judul={backendMati ? "Server backend tidak bisa dihubungi" : "Halaman ini gagal dimuat"}
      pesan={
        <>
          {backendMati
            ? "Panel admin tidak bisa mengambil data karena server backend Datains sedang mati atau tidak terjangkau. Pastikan backend berjalan (cek /api/sehat), lalu coba lagi."
            : "Terjadi kesalahan saat memuat data halaman ini. Perubahan yang sudah tersimpan tidak hilang. Coba lagi; bila terus terjadi, catat kode galat di bawah dan laporkan ke tim TI."}
          {error.digest ? <span className="mt-2 block font-mono text-xs text-gray-400">Kode galat: {error.digest}</span> : null}
        </>
      }
      aksi={
        <>
          <button type="button" onClick={() => retry()} className={kelasTombolUtama}>
            Coba lagi
          </button>
          <Link href="/superadmin/beranda" className={kelasTombolGaris}>
            Ke Beranda panel
          </Link>
        </>
      }
    />
  );
}
