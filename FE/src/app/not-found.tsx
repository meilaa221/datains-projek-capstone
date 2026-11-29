import { DashboardShell } from "@/components/layout/DashboardShell";
import { StatusHalaman, TautanBeranda } from "@/components/layout/StatusHalaman";

// 404 untuk alamat di luar dashboard (termasuk panel admin bagi yang belum login, agar keberadaannya tidak terlihat).
export default function TidakDitemukan() {
  return (
    <DashboardShell>
      <StatusHalaman kode="404" judul="Halaman tidak ditemukan" pesan="Alamat yang Anda buka tidak ada atau sudah dipindahkan." aksi={<TautanBeranda />} />
    </DashboardShell>
  );
}
