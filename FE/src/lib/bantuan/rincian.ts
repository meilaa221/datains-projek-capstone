// Penjelasan rinci + contoh tabel untuk fitur yang konsepnya perlu dipahami betul.
// Kunci: "<kunci menu>|<nama fitur>"; isinya menggantikan teks dasar di fitur-*.ts.

import { RINCIAN_GRAFIK } from "./rincian-grafik";
import { RINCIAN_LAIN } from "./rincian-lain";
import type { RincianFitur } from "./rincian-tipe";

export type { Contoh, Istilah, RincianFitur, TabelContoh } from "./rincian-tipe";
export { ISTILAH_MENU } from "./istilah";

export const RINCIAN_FITUR: Record<string, RincianFitur> = { ...RINCIAN_GRAFIK, ...RINCIAN_LAIN };
