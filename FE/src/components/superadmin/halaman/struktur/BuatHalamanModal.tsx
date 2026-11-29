"use client";

import { useState } from "react";
import type { MenuNode } from "@/lib/menu-shared";
import { Modal } from "../../Modal";
import { inputClassName, labelClassName } from "../FieldEditor";
import { PilihIkon, slug } from "./ikon-menu";

/** Letak halaman baru di sidebar: "utama", "tidak" (belum dipasang), atau id menu utama (jadi submenunya). */
export type LetakBaru = { letak: string; ikon: string };

/** Awalan alamat sebuah grup, diambil dari alamat halaman di dalamnya, mis. "/mahasiswa". */
function awalanGrup(menu: MenuNode[], id: string) {
  const grup = menu.find((item) => item.id === id);
  const contoh = grup?.path ?? grup?.children.find((anak) => anak.path)?.path ?? "";
  const bagian = contoh.split("/")[1];
  return bagian ? `/${bagian}` : "";
}

export function BuatHalamanModal({
  open,
  onClose,
  menu,
  letakAwal,
  pending,
  galat,
  onBuat,
}: {
  open: boolean;
  onClose: () => void;
  menu: MenuNode[];
  /** Mis. id grup saat dibuka dari tombol "Buat halaman baru di …". */
  letakAwal: string;
  pending: boolean;
  galat: string;
  onBuat: (judul: string, path: string, letak: LetakBaru) => void;
}) {
  const [judul, setJudul] = useState("");
  const [letak, setLetak] = useState(letakAwal);
  const [ikon, setIkon] = useState("dashboard");
  const [alamatManual, setAlamatManual] = useState<string | null>(null);

  // Mulai bersih setiap kali dibuka.
  const [bukaTerakhir, setBukaTerakhir] = useState(open);
  if (open !== bukaTerakhir) {
    setBukaTerakhir(open);
    if (open) {
      setJudul("");
      setLetak(letakAwal);
      setIkon("dashboard");
      setAlamatManual(null);
    }
  }

  const alamatOtomatis = `${letak !== "utama" && letak !== "tidak" ? awalanGrup(menu, letak) : ""}/${slug(judul)}`;
  const alamat = alamatManual ?? alamatOtomatis;

  return (
    <Modal open={open} onClose={onClose} labelledBy="buat-halaman-title" maxWidthClassName="max-w-[500px]">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onBuat(judul.trim(), alamat.trim(), { letak, ikon });
        }}
      >
        <div className="flex flex-col gap-4 px-7 py-6">
          <h2 id="buat-halaman-title" className="font-inter text-lg font-bold text-[#191c1d]">
            Buat Halaman Baru
          </h2>
          <label className="flex flex-col gap-1.5">
            <span className={labelClassName}>Judul halaman</span>
            <input autoFocus value={judul} onChange={(event) => setJudul(event.target.value)} placeholder="Contoh: Beasiswa" className={inputClassName} />
            <span className="font-inter text-xs text-[#6b7280]">Judul ini juga menjadi nama di sidebar; bisa diganti kapan saja.</span>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClassName}>Letak di sidebar</span>
            <select value={letak} onChange={(event) => setLetak(event.target.value)} className={inputClassName}>
              <option value="utama">Menu utama (sejajar Beranda, Mahasiswa, …)</option>
              {menu.map((item) => (
                <option key={item.id} value={item.id}>
                  Di dalam “{item.label}”
                </option>
              ))}
              <option value="tidak">Jangan pasang di sidebar dulu</option>
            </select>
          </label>

          {letak === "utama" ? (
            <div className="flex items-center gap-3">
              <span className={labelClassName}>Ikon</span>
              <PilihIkon value={ikon} onChange={setIkon} />
            </div>
          ) : null}

          <label className="flex flex-col gap-1.5">
            <span className={labelClassName}>Alamat halaman</span>
            <input value={alamat} onChange={(event) => setAlamatManual(event.target.value)} className={`${inputClassName} font-mono`} />
            <span className="font-inter text-xs text-[#6b7280]">Dibuat otomatis dari judul; ubah bila perlu.</span>
          </label>

          {galat ? (
            <p role="alert" className="rounded-lg bg-[#fee2e2] px-4 py-2 font-inter text-sm text-[#b91c1c]">
              {galat}
            </p>
          ) : null}
        </div>
        <div className="flex justify-end gap-3 border-t border-[#e5e7eb] bg-[#eff4ff] px-7 py-4">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 font-inter text-sm text-[#005032] hover:underline">
            Batal
          </button>
          <button
            type="submit"
            disabled={pending || !judul.trim()}
            className="rounded-lg bg-[#003421] px-5 py-2 font-inter text-sm font-semibold text-white hover:bg-[#004d33] disabled:opacity-60"
          >
            {pending ? "Membuat..." : "Buat & Isi Halaman"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
