// Adegan video bab "Cara memakai" per menu; tipe adegan ada di adegan-tipe.ts.

import { LANGKAH_DATA } from "./adegan-langkah-data";
import { LANGKAH_SISTEM } from "./adegan-langkah-sistem";
import { LANGKAH_SITUS } from "./adegan-langkah-situs";
import { LANGKAH_VISUAL } from "./adegan-langkah-visual";
import type { Adegan } from "./adegan-tipe";
import { LANGKAH_PIMPINAN } from "./pimpinan";

export type { Adegan, ElemenAdegan, Tombol } from "./adegan-tipe";

export const TUTORIAL_MENU: Record<string, Adegan[]> = { ...LANGKAH_DATA, ...LANGKAH_VISUAL, ...LANGKAH_SITUS, ...LANGKAH_SISTEM, ...LANGKAH_PIMPINAN };
