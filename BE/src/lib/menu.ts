import { prisma } from "@/lib/prisma";

import type { MenuNode } from "./menu-shared";

export { IKON_MENU, type MenuNode } from "./menu-shared";

/** Menu sidebar dua tingkat, terurut. */
export async function getMenuTree(): Promise<MenuNode[]> {
  const items = await prisma.menuItem.findMany({
    where: { parentId: null },
    orderBy: { urutan: "asc" },
    include: { children: { orderBy: { urutan: "asc" } } },
  });
  return items.map((item) => ({
    id: item.id,
    label: item.label,
    ikon: item.ikon,
    path: item.path,
    children: item.children.map((child) => ({ id: child.id, label: child.label, path: child.path })),
  }));
}
