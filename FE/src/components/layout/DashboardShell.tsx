import type { ReactNode } from "react";
import { getMenuTree, type MenuNode } from "@/lib/menu";
import { getPengaturan } from "@/lib/pengaturan";
import { DashboardFrame } from "./DashboardFrame";

export async function DashboardShell({ children }: { children: ReactNode }) {
  let menu: MenuNode[] = [];
  try {
    menu = await getMenuTree();
  } catch (error) {
    // Halaman tetap tampil (tanpa menu) walau database sedang tidak bisa dihubungi.
    console.error("Gagal memuat menu sidebar:", error);
  }

  const { logo, namaUniversitas } = await getPengaturan();

  return (
    <DashboardFrame menu={menu} logo={logo} namaUniversitas={namaUniversitas}>
      {children}
    </DashboardFrame>
  );
}
