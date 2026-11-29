"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ujiSemuaSumber } from "@/app/superadmin/(panel)/sumber-data/actions";
import { RefreshIcon } from "@/components/shared/LineIcons";

export function CekUlangButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [pesan, setPesan] = useState("");

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            try {
              const hasil = await ujiSemuaSumber();
              setPesan(hasil.diuji ? `${hasil.diuji} sumber diuji, ${hasil.gagal} gagal.` : "Belum ada sumber data aktif.");
              router.refresh();
            } catch {
              setPesan("Gagal menguji sumber data.");
            }
          })
        }
        className="flex items-center gap-1.5 font-inter text-sm font-bold text-[#006b44] hover:underline disabled:opacity-60"
      >
        <RefreshIcon className={`size-4 ${pending ? "animate-spin" : ""}`} />
        {pending ? "Menguji..." : "Cek Ulang Semua"}
      </button>
      {pesan ? <p className="font-inter text-xs text-[#404943]">{pesan}</p> : null}
    </div>
  );
}
