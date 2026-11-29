"use client";

import { HelpIcon } from "@/components/shared/LineIcons";
import { useBantuan } from "@/components/superadmin/bantuan/BantuanProvider";

/** Tautan kecil yang membuka topik tertentu di panel Bantuan. Isian formulir yang sedang diisi tetap aman. */
export function TautanBantuan({ topik, label = "Lihat panduan" }: { topik: string; label?: string }) {
  const { bukaBantuan } = useBantuan();
  return (
    <button
      type="button"
      onClick={() => bukaBantuan(topik)}
      className="inline-flex items-center gap-1 whitespace-nowrap font-inter text-xs font-semibold text-[#005032] hover:underline"
    >
      <HelpIcon className="size-3.5" />
      {label}
    </button>
  );
}
