import { StatusHalaman, TautanBeranda } from "@/components/layout/StatusHalaman";

export default function HalamanTidakDitemukan() {
  return (
    <StatusHalaman
      kode="404"
      judul="Halaman tidak ditemukan"
      pesan={
        <>
          Alamat yang Anda buka tidak ada atau sudah dipindahkan. Pilih menu di samping, atau tekan <kbd className="rounded border border-gray-300 px-1.5 text-xs">Ctrl K</kbd> untuk mencari
          halaman dan grafik.
        </>
      }
      aksi={<TautanBeranda />}
    />
  );
}
