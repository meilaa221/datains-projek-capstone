import "server-only";
import { cache } from "react";
import { apiGetAtauNull } from "@/lib/api";
import type { RenderedChart } from "@/lib/charts/queries";
import type { ResolvedTable } from "./table";
import type { BlockData } from "./types";

export interface LoadedPage {
  judul: string;
  blocks: BlockData[];
  charts: Record<string, RenderedChart>;
  tables: Record<string, ResolvedTable>;
}

/** Halaman dashboard dari backend; null bila alamatnya tidak ada. Di-cache per request agar generateMetadata dan halaman tidak mengulang request yang sama. */
export const loadPage = cache(async (path: string): Promise<LoadedPage | null> => {
  return apiGetAtauNull<LoadedPage>(`/publik/halaman?path=${encodeURIComponent(path)}`);
});
