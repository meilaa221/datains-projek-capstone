// Konstanta dan tipe menu yang aman diimpor dari Client Component (tanpa Prisma/pg).
export const IKON_MENU = ["dashboard", "kpi", "mahasiswa", "dosen", "publikasi", "tridharma", "tatakelola"] as const;

export interface MenuNode {
  id: string;
  label: string;
  ikon: string;
  path: string | null;
  children: { id: string; label: string; path: string | null }[];
}
