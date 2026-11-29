"use client";

import { useState, useTransition } from "react";
import { pasangTemplate } from "@/app/superadmin/(panel)/sumber-data/actions";
import { GridIcon } from "@/components/shared/LineIcons";
import { TEMPLATE_PATH, type Koneksi } from "./data";

// Pasang dataset + grafik + halaman "Statistik PDDikti" sekaligus dari sumber Neo Feeder.

export function TemplateCard({ koneksi, onChanged }: { koneksi: Koneksi; onChanged: (koneksi: Koneksi[], pesan: string) => void }) {
  const [pending, startTransition] = useTransition();
  const [hasil, setHasil] = useState<{ path: string; dibuat: string[]; dilewati: string[] } | null>(null);
  const [error, setError] = useState("");

  function pasang() {
    setError("");
    startTransition(async () => {
      const result = await pasangTemplate(koneksi.id);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      setHasil(result);
      onChanged(result.koneksi, `Halaman ${result.path} siap dibuka.`);
    });
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#005032]">
            <GridIcon className="size-5" />
          </span>
          <div>
            <p className="font-inter text-sm font-bold text-[#003421]">Template Dashboard Statistik PDDikti</p>
            <p className="font-inter text-xs leading-5 text-[#404943]">
              Sekali klik: buat dataset mahasiswa, lulusan, dan dosen dari Feeder, lengkap dengan grafik dan halaman dashboard {TEMPLATE_PATH} yang langsung
              terisi.
            </p>
          </div>
        </div>
        {hasil ? null : (
          <button
            type="button"
            onClick={pasang}
            disabled={pending}
            className="shrink-0 rounded-lg bg-[#003421] px-4 py-2 font-inter text-sm font-bold text-white hover:bg-[#004d33] disabled:opacity-60"
          >
            {pending ? "Memasang... (bisa 1-2 menit)" : "Pasang Template"}
          </button>
        )}
      </div>
      {hasil ? (
        <div className="flex flex-col gap-2 rounded-lg bg-white px-4 py-3 font-inter text-xs text-[#404943]">
          <p className="font-semibold text-[#166534]">Template terpasang:</p>
          <ul className="list-disc pl-5">
            {hasil.dibuat.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {hasil.dilewati.length ? (
            <>
              <p className="pt-1 font-semibold text-[#b45309]">Dilewati (data tidak tersedia di Feeder ini):</p>
              <ul className="list-disc pl-5">
                {hasil.dilewati.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </>
          ) : null}
          <a href={hasil.path} target="_blank" rel="noreferrer" className="pt-1 font-bold text-[#003421] underline">
            Buka halaman {hasil.path} ↗
          </a>
        </div>
      ) : null}
      {error ? <p className="rounded-lg bg-[#fee2e2] px-4 py-2 font-inter text-xs text-[#b91c1c]">{error}</p> : null}
    </div>
  );
}
