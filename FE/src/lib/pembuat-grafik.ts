import "server-only";
import { apiGetAtauNull } from "@/lib/api";
import type { DatasetWithRows } from "@/lib/charts/queries";
import type { ChartConfig } from "@/lib/charts/types";

/** Bahan Pembuat Grafik dari backend: dataset beserta barisnya, Kartu Angka untuk pembanding, folder, dan grafik yang diedit. */
export interface BahanPembuatGrafik {
  datasets: DatasetWithRows[];
  kartuAngka: { id: string; judul: string; nilai: number | null }[];
  folders: { id: string; nama: string }[];
  chart: { id: string; judul: string; datasetId: string; folderId: string | null; config: ChartConfig } | null;
}

/** `chartId` null untuk grafik baru; hasil null bila grafik yang diminta tidak ada. */
export function bahanPembuatGrafik(chartId: string | null) {
  return apiGetAtauNull<BahanPembuatGrafik>(`/admin/grafik/pembuat${chartId ? `?id=${encodeURIComponent(chartId)}` : ""}`);
}
