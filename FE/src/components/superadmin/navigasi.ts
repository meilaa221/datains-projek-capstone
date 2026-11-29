import type { ComponentType } from "react";
import {
  ArchiveIcon,
  ChartSquareIcon,
  DatabaseIcon,
  DocumentIcon,
  GridIcon,
  HistoryIcon,
  SettingsIcon,
  SparkleIcon,
  UsersIcon,
} from "@/components/shared/LineIcons";

// Daftar menu panel admin: dipakai sidebar, pencarian menu, dan breadcrumb di bilah atas.

/** superadmin: khusus Superadmin; pengelola: Superadmin & Editor (disembunyikan dari Pimpinan). */
export type NavItem = {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  /** Penjelasan singkat, tampil sebagai tooltip dan di hasil pencarian menu. */
  deskripsi: string;
  /** Kata lain yang bisa diketik di pencarian menu. */
  kataKunci?: string;
  superadmin?: boolean;
  pengelola?: boolean;
};

export type NavGroup = { title: string; items: NavItem[] };

// Urutan mengikuti alur kerja: sumber data → dataset → grafik → halaman → menu.
export const navGroups: NavGroup[] = [
  {
    title: "Ringkasan",
    items: [{ label: "Beranda", href: "/superadmin/beranda", icon: GridIcon, deskripsi: "Ringkasan isi Datains dan pintasan kerja" }],
  },
  {
    title: "Data",
    items: [
      {
        label: "Sumber Data",
        href: "/superadmin/sumber-data",
        icon: DatabaseIcon,
        deskripsi: "Hubungkan database kampus, PDDikti, dan sistem lain",
        kataKunci: "koneksi database sql sinkron pddikti",
        superadmin: true,
      },
      {
        label: "Dataset",
        href: "/superadmin/data",
        icon: ArchiveIcon,
        deskripsi: "Kelola tabel data, unggah Excel/CSV, dan ubah isinya",
        kataKunci: "data tabel excel csv unggah impor",
      },
    ],
  },
  {
    title: "Visualisasi",
    items: [
      {
        label: "Pembuat Grafik",
        href: "/superadmin/grafik",
        icon: ChartSquareIcon,
        deskripsi: "Buat grafik dan kartu angka dari dataset",
        kataKunci: "chart diagram kartu angka statistik",
        pengelola: true,
      },
      {
        label: "Asisten Datains",
        href: "/superadmin/asisten",
        icon: SparkleIcon,
        deskripsi: "Minta grafik, SQL, atau cek kualitas data lewat chat",
        kataKunci: "ai chat tanya bantu otomatis",
        pengelola: true,
      },
    ],
  },
  {
    title: "Situs Publik",
    items: [
      {
        label: "Halaman & Menu",
        href: "/superadmin/halaman",
        icon: DocumentIcon,
        deskripsi: "Buat halaman situs publik, atur letaknya di sidebar, dan susun isinya",
        kataKunci: "halaman dashboard blok konten menu sidebar navigasi submenu pemetaan penyusun",
        pengelola: true,
      },
    ],
  },
  {
    title: "Sistem",
    items: [
      {
        label: "Pengguna",
        href: "/superadmin/pengguna",
        icon: UsersIcon,
        deskripsi: "Kelola akun, peran, dan akses",
        kataKunci: "akun user peran editor pimpinan",
        superadmin: true,
      },
      {
        label: "Pengaturan",
        href: "/superadmin/pengaturan",
        icon: SettingsIcon,
        deskripsi: "Identitas kampus, logo, dan tahun akademik",
        kataKunci: "logo nama tahun akademik",
        superadmin: true,
      },
      {
        label: "Log Aktivitas",
        href: "/superadmin/log-aktifitas",
        icon: HistoryIcon,
        deskripsi: "Riwayat perubahan dan login pengguna",
        kataKunci: "audit riwayat log aktifitas",
        superadmin: true,
      },
    ],
  },
];

export function navUntuk(superadmin: boolean, pengelola: boolean): NavGroup[] {
  return navGroups
    .map((group) => ({ ...group, items: group.items.filter((item) => (superadmin || !item.superadmin) && (pengelola || !item.pengelola)) }))
    .filter((group) => group.items.length > 0);
}

export function menuAktif(groups: NavGroup[], pathname: string): { group: NavGroup; item: NavItem } | null {
  for (const group of groups) {
    for (const item of group.items) {
      if (pathname === item.href || pathname.startsWith(`${item.href}/`)) return { group, item };
    }
  }
  return null;
}
