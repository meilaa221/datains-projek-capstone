import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import {
  ArchiveIcon,
  ChartSquareIcon,
  ClipboardCheckIcon,
  DatabaseIcon,
  EyeIcon,
  GridIcon,
  RefreshIcon,
  SparkleIcon,
  UserSquareIcon,
  UsersIcon,
} from "@/components/shared/LineIcons";
import { AktivitasTerbaru, PanduanMemulai, PintasanCepat, StatCard, type Pintasan } from "@/components/superadmin/beranda/bagian";
import { BerandaPimpinan } from "@/components/superadmin/beranda/BerandaPimpinan";
import type { DataBeranda } from "@/components/superadmin/beranda/data";
import { StatusSumberData } from "@/components/superadmin/beranda/StatusSumberData";
import { apiGet } from "@/lib/api";
import { getSesi } from "@/lib/auth";
import { getPengaturan } from "@/lib/pengaturan";

export const metadata: Metadata = { title: "Beranda" };

// Beranda menyesuaikan peran:
//   Superadmin → panduan memulai, pintasan, ringkasan sistem (termasuk akun), status sumber data, aktivitas terbaru.
//   Editor     → pintasan menyusun dashboard, ringkasan konten, status sumber data tanpa alamat server.
//   Pimpinan   → ringkasan angka kampus dan pintu ke setiap halaman dashboard (BerandaPimpinan).

export default async function BerandaPage() {
  const [sesi, data, pengaturan] = await Promise.all([getSesi(), apiGet<DataBeranda>("/admin/beranda"), getPengaturan()]);
  const nama = sesi?.nama ?? "Admin";

  if (sesi?.peran === "PIMPINAN") {
    return <BerandaPimpinan nama={nama} namaUniversitas={pengaturan.namaUniversitas} tahunAkademik={pengaturan.tahunAkademik} data={data} />;
  }

  const superadmin = sesi?.peran === "SUPERADMIN";
  const { jumlahGrafik, jumlahHalaman, jumlahMenu, jumlahSubmenu, sumber, penggunaPerPeran, jumlahQuery, identitasDiisi, jumlahDataset, aktivitasTerbaru } =
    data;
  const aktif = sumber.filter((item) => item.aktif);
  const gangguan = aktif.filter((item) => item.status === "GANGGUAN").length;
  const jumlahPengguna = penggunaPerPeran.reduce((total, item) => total + item._count, 0);
  const rincianPengguna = penggunaPerPeran.map((item) => `${item._count} ${item.peran.toLowerCase()}`).join(" · ");

  const langkah = [
    {
      judul: "Isi identitas kampus",
      keterangan: "Nama universitas, nama singkat, logo, dan tahun akademik.",
      href: "/superadmin/pengaturan",
      selesai: identitasDiisi,
    },
    {
      judul: "Hubungkan sumber data",
      keterangan: "Mulai dari Neo Feeder PDDikti, lalu database SIAKAD/SIMPEG bila ada.",
      href: "/superadmin/sumber-data",
      selesai: sumber.some((item) => item.status === "TERHUBUNG"),
    },
    {
      judul: "Tarik data pertama",
      keterangan: "Pasang Template Statistik PDDikti, buat dataset dari query, atau unggah Excel.",
      href: "/superadmin/sumber-data",
      selesai: jumlahQuery > 0,
    },
    {
      judul: "Susun grafik & halaman",
      keterangan: "Atur grafik dan halaman dashboard yang akan dilihat pimpinan.",
      href: "/superadmin/halaman",
      selesai: jumlahGrafik > 0 && jumlahHalaman > 0,
    },
    {
      judul: "Buat akun pengguna",
      keterangan: "Akun Editor untuk staf dan akun Pimpinan untuk Rektor/WR.",
      href: "/superadmin/pengguna",
      selesai: jumlahPengguna > 0,
    },
  ];

  const pintasan: Pintasan[] = [
    {
      judul: "Buat grafik baru",
      keterangan: `dari ${jumlahDataset} dataset yang ada`,
      href: "/superadmin/grafik/baru",
      ikon: <ChartSquareIcon className="size-5" />,
    },
    {
      judul: "Tanya Asisten Datains",
      keterangan: "minta grafik dengan bahasa sehari-hari",
      href: "/superadmin/asisten",
      ikon: <SparkleIcon className="size-5" />,
    },
    { judul: "Susun halaman dashboard", keterangan: `${jumlahHalaman} halaman tersedia`, href: "/superadmin/halaman", ikon: <GridIcon className="size-5" /> },
    { judul: "Lihat situs publik", keterangan: "buka dashboard pimpinan di tab baru", href: "/", ikon: <EyeIcon className="size-5" />, luar: true },
  ];

  return (
    <>
      <PageHero
        eyebrow={`Tahun Akademik ${pengaturan.tahunAkademik}`}
        title={`Selamat datang, ${nama}`}
        description={
          superadmin
            ? "Pusat konfigurasi visualisasi data dari berbagai sumber. Atur koneksi database, buat grafik dari dataset siap pakai, dan tentukan apa yang tampil di dashboard pimpinan."
            : "Susun grafik dan halaman dashboard dari dataset kampus. Dataset dari sistem kampus diperbarui otomatis; Anda juga bisa mengunggah data Excel."
        }
      />

      {superadmin ? <PanduanMemulai langkah={langkah} /> : null}

      <PintasanCepat daftar={pintasan} />

      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          bgClassName="bg-gradient-to-br from-[#014a31] to-[#01291b]"
          icon={<ClipboardCheckIcon className="size-5" />}
          badge={
            <span className="rounded-md bg-[#1f6b4a] px-2 py-1 font-inter text-[10px] font-bold uppercase tracking-[0.6px] text-[#86efac]">Live Status</span>
          }
          label="Sumber Data Aktif"
          value={String(aktif.length)}
          unit="Unit"
          footer={aktif.length ? `${aktif.length - gangguan} sehat · ${gangguan} gangguan` : "Belum ada sumber data"}
          watermark={<DatabaseIcon className="size-28" />}
        />
        <StatCard
          bgClassName="bg-gradient-to-br from-[#02593c] to-[#014a31]"
          icon={<RefreshIcon className="size-5" />}
          label="Grafik Tersimpan"
          value={String(jumlahGrafik)}
          unit="Grafik"
          footer={`dari dataset siap pakai, untuk ${jumlahHalaman} halaman dashboard`}
          watermark={<ChartSquareIcon className="size-28" />}
        />
        <StatCard
          bgClassName="bg-gradient-to-br from-[#04774f] to-[#03643f]"
          icon={<EyeIcon className="size-5" />}
          label="Menu Dashboard"
          value={String(jumlahMenu)}
          unit="Menu"
          footer={`${jumlahSubmenu} submenu, diatur di Halaman & Menu`}
          watermark={<GridIcon className="size-28" />}
        />
        {superadmin ? (
          <StatCard
            bgClassName="bg-gradient-to-br from-[#062c1e] to-[#021a11]"
            icon={<UserSquareIcon className="size-5" />}
            label="Pengguna Aktif"
            value={String(jumlahPengguna)}
            unit="Akun"
            footer={rincianPengguna || "Hanya akun superadmin cadangan (.env)"}
            watermark={<UsersIcon className="size-28" />}
          />
        ) : (
          <StatCard
            bgClassName="bg-gradient-to-br from-[#062c1e] to-[#021a11]"
            icon={<ArchiveIcon className="size-5" />}
            label="Dataset"
            value={String(jumlahDataset)}
            unit="Dataset"
            footer="siap dipakai di Pembuat Grafik"
            watermark={<DatabaseIcon className="size-28" />}
          />
        )}
      </section>

      <StatusSumberData sumber={sumber} superadmin={superadmin} />

      {superadmin ? <AktivitasTerbaru daftar={aktivitasTerbaru} /> : null}
    </>
  );
}
