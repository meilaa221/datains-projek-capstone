import "server-only";
import { apiGet } from "@/lib/api";
import type { MenuNode } from "./menu-shared";

export { IKON_MENU, type MenuNode } from "./menu-shared";

/** Menu sidebar dua tingkat, terurut. */
export async function getMenuTree(): Promise<MenuNode[]> {
  return apiGet<MenuNode[]>("/publik/menu");
}
