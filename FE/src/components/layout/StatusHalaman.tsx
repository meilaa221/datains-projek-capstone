import Link from "next/link";
import type { ReactNode } from "react";

// Tampilan status halaman (404, galat, kosong) dan kerangka pemuatan yang dipakai situs publik & panel admin.

export function StatusHalaman({
  kode,
  judul,
  pesan,
  aksi,
}: {
  /** Teks besar di atas, mis. "404". */
  kode: string;
  judul: string;
  pesan: ReactNode;
  aksi?: ReactNode;
}) {
  return (
    <section className="flex flex-1 items-center justify-center py-10">
      <div className="flex w-full max-w-lg flex-col items-center gap-3 rounded-2xl border border-[#e5e7eb] bg-white px-6 py-10 text-center shadow-[0_4px_10px_rgba(0,0,0,0.04)] sm:px-10">
        <span className="font-noto-serif text-5xl font-bold text-[#cfe9dc]">{kode}</span>
        <h1 className="font-noto-serif text-2xl font-bold text-[#191c1d]">{judul}</h1>
        <div className="font-inter text-sm leading-6 text-[#404943]">{pesan}</div>
        {aksi ? <div className="flex flex-wrap justify-center gap-2 pt-3">{aksi}</div> : null}
      </div>
    </section>
  );
}

export const kelasTombolUtama = "rounded-lg bg-[#003421] px-5 py-2.5 font-inter text-sm font-semibold text-white hover:bg-[#004d33]";
export const kelasTombolGaris = "rounded-lg border border-[#d1d5db] bg-white px-5 py-2.5 font-inter text-sm font-semibold text-[#191c1d] hover:bg-gray-50";

export function TautanBeranda({ href = "/", label = "Kembali ke Beranda" }: { href?: string; label?: string }) {
  return (
    <Link href={href} className={kelasTombolUtama}>
      {label}
    </Link>
  );
}

const kotak = "animate-pulse rounded-xl bg-[#e9edf0]";

/** Kerangka abu-abu berdenyut selagi isi halaman dimuat. */
export function KerangkaHalaman({ label = "Memuat halaman…" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">{label}</span>
      <div className={`${kotak} h-[150px]`} />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className={`${kotak} h-[110px]`} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className={`${kotak} h-[320px] xl:col-span-2`} />
        <div className={`${kotak} h-[320px]`} />
      </div>
      <div className={`${kotak} h-[240px]`} />
    </div>
  );
}
