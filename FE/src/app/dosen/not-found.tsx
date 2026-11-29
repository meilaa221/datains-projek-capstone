import { StatusHalaman, TautanBeranda } from "@/components/layout/StatusHalaman";

export default function DosenTidakDitemukan() {
  return (
    <StatusHalaman
      kode="404"
      judul="Profil dosen tidak ditemukan"
      pesan="NIDN yang dibuka tidak ada di data dosen kampus, atau datanya belum disinkronkan. Periksa kembali tautannya."
      aksi={<TautanBeranda />}
    />
  );
}
