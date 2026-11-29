import type { ChartData } from "@/components/charts/ChartView";
import type { StatusKoneksi, TipeDatabase } from "@/components/superadmin/sumber-data/data";
import type { MenuNode } from "@/lib/menu-shared";

// Bentuk balasan GET /admin/beranda. Isinya disesuaikan peran oleh backend (lihat BE layanan/panel.ts).

export interface SumberBeranda {
  id: string;
  nama: string;
  tipe: TipeDatabase;
  /** Kosong untuk selain Superadmin. */
  host: string;
  port: number;
  aktif: boolean;
  status: StatusKoneksi;
  /** Kosong untuk selain Superadmin. */
  pesanStatus: string;
  latensiMs: number | null;
  terakhirSinkron: string | null;
  _count: { queries: number };
}

export type AktivitasRingkas = { id: string; waktu: string; nama: string; email: string; aktivitas: string; objek: string; berhasil: boolean };

export interface DataBeranda {
  jumlahGrafik: number;
  jumlahHalaman: number;
  jumlahMenu: number;
  jumlahSubmenu: number;
  sumber: SumberBeranda[];
  /** Kosong untuk selain Superadmin. */
  penggunaPerPeran: { peran: string; _count: number }[];
  jumlahQuery: number;
  identitasDiisi: boolean;
  jumlahDataset: number;
  /** Kosong untuk selain Superadmin. */
  aktivitasTerbaru: AktivitasRingkas[];
  /** Hanya untuk Pimpinan: Kartu Angka di halaman utama dashboard. */
  angkaUtama: ChartData[];
  /** Hanya untuk Pimpinan: menu sidebar dashboard publik. */
  menuDashboard: MenuNode[];
}

/** Waktu sinkron paling baru dari semua sumber data, atau null. */
export const sinkronTerakhir = (sumber: SumberBeranda[]) =>
  sumber
    .map((item) => item.terakhirSinkron)
    .filter(Boolean)
    .sort()
    .at(-1) ?? null;
