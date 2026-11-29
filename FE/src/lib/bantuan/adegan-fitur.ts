// Adegan video "Semua fitur": satu adegan per kelompok fitur, urutannya sama dengan fitur.ts.

import { BAB_DATA } from "./adegan-fitur-data";
import { BAB_SISTEM } from "./adegan-fitur-sistem";
import { BAB_SITUS } from "./adegan-fitur-situs";
import { BAB_VISUAL } from "./adegan-fitur-visual";
import type { BabFitur } from "./adegan-alat";
import { BAB_PIMPINAN } from "./pimpinan";

export const BAB_FITUR: Record<string, BabFitur[]> = { ...BAB_DATA, ...BAB_VISUAL, ...BAB_SITUS, ...BAB_SISTEM, ...BAB_PIMPINAN };
