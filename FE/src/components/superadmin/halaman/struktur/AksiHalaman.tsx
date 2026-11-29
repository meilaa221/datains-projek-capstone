"use client";

import { useRef, useState } from "react";
import { MoreVerticalIcon, PencilIcon, TrashIcon } from "@/components/shared/LineIcons";
import { useTutupDiLuar } from "@/lib/hooks/useTutupDiLuar";

/** Tombol ⋯ untuk satu halaman: ubah judul & alamat, atau hapus halamannya. */
export function AksiHalaman({ judul, disabled, onUbah, onHapus }: { judul: string; disabled: boolean; onUbah: () => void; onHapus: () => void }) {
  const [buka, setBuka] = useState(false);
  const wadah = useRef<HTMLDivElement>(null);
  useTutupDiLuar(wadah, buka, () => setBuka(false));
  const kelasItem = "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left font-inter text-sm hover:bg-gray-50";

  return (
    <div ref={wadah} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={buka}
        aria-label={`Pilihan lain untuk halaman ${judul}`}
        title="Ubah judul & alamat, atau hapus halaman"
        onClick={() => setBuka((nilai) => !nilai)}
        className="rounded-lg p-1.5 text-[#404943] hover:bg-[#f2f4f5] disabled:opacity-50"
      >
        <MoreVerticalIcon className="size-4" />
      </button>
      {buka ? (
        <div role="menu" className="absolute right-0 top-full z-30 mt-1 w-56 rounded-xl border border-[#eceeef] bg-white p-1.5 shadow-lg">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setBuka(false);
              onUbah();
            }}
            className={`${kelasItem} text-[#191c1d]`}
          >
            <PencilIcon className="size-4 text-gray-500" /> Ubah judul & alamat
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setBuka(false);
              onHapus();
            }}
            className={`${kelasItem} text-red-700 hover:bg-red-50`}
          >
            <TrashIcon className="size-4" /> Hapus halaman
          </button>
        </div>
      ) : null}
    </div>
  );
}
