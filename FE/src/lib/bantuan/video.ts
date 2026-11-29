import type { LangkahTutorial } from "@/components/superadmin/bantuan/TutorialModal";
import { FITUR_MENU } from "@/lib/bantuan/fitur";
import { PANDUAN_MENU } from "@/lib/bantuan/panduan";
import { TUTORIAL_MENU } from "@/lib/bantuan/adegan-langkah";
import { BAB_FITUR } from "@/lib/bantuan/adegan-fitur";

/**
 * Urutan video satu menu: bab "Cara memakai" (satu adegan per langkah), lalu satu bab per kelompok fitur
 * dengan kursor menunjuk fitur demi fitur. Urutan ini sama dengan urutan di tab "Semua fitur",
 * sehingga tombol "▶ Tonton" bisa melompat ke langkah yang tepat.
 */
export function susunVideo(kunci: string): LangkahTutorial[] {
  const panduan = PANDUAN_MENU[kunci];
  if (!panduan) return [];
  const langkah: LangkahTutorial[] = [];
  let layar = 0;

  (TUTORIAL_MENU[kunci] ?? []).forEach((adegan, index) => {
    langkah.push({ bab: "Cara memakai", layar: layar++, adegan, teks: panduan.langkah[index] ?? "" });
  });

  (FITUR_MENU[kunci] ?? []).forEach((kelompok, index) => {
    const bab = BAB_FITUR[kunci]?.[index];
    const nomorLayar = layar++;
    kelompok.daftar.forEach((fitur, ke) => {
      langkah.push({
        bab: kelompok.bagian,
        layar: nomorLayar,
        adegan: bab ? { ...bab.adegan, sorot: bab.tur[ke] ?? undefined } : { menu: panduan.judul, isi: [] },
        judul: fitur.nama,
        teks: fitur.teks,
        awas: fitur.awas,
        contoh: fitur.contoh,
      });
    });
  });

  return langkah;
}
