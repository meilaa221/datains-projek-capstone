"use client";

import { useState } from "react";
import { Modal } from "../../Modal";
import { inputClassName, labelClassName } from "../FieldEditor";
import type { InfoHalaman } from "./GrupMenu";

/** Jendela ubah judul & alamat halaman. Menu sidebar yang menunjuk alamat lama ikut pindah (diurus backend). */
export function UbahHalamanModal({
  halaman,
  pending,
  galat,
  onClose,
  onSimpan,
}: {
  halaman: InfoHalaman | null;
  pending: boolean;
  galat: string;
  onClose: () => void;
  onSimpan: (judul: string, path: string) => void;
}) {
  const [judul, setJudul] = useState("");
  const [path, setPath] = useState("");
  const [idTerakhir, setIdTerakhir] = useState<string | null>(null);
  if ((halaman?.id ?? null) !== idTerakhir) {
    setIdTerakhir(halaman?.id ?? null);
    setJudul(halaman?.judul ?? "");
    setPath(halaman?.path ?? "");
  }

  return (
    <Modal open={halaman !== null} onClose={onClose} labelledBy="ubah-halaman-title" maxWidthClassName="max-w-[480px]">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSimpan(judul.trim(), path.trim());
        }}
      >
        <div className="flex flex-col gap-4 px-7 py-6">
          <h2 id="ubah-halaman-title" className="font-inter text-lg font-bold text-[#191c1d]">
            Ubah judul & alamat
          </h2>
          <label className="flex flex-col gap-1.5">
            <span className={labelClassName}>Judul halaman</span>
            <input value={judul} onChange={(event) => setJudul(event.target.value)} className={inputClassName} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={labelClassName}>Alamat halaman</span>
            <input
              value={path}
              onChange={(event) => setPath(event.target.value)}
              placeholder="/indikator-kinerja-utama/iku-12"
              className={`${inputClassName} font-mono`}
            />
            <span className="font-inter text-xs leading-5 text-[#6b7280]">
              Menu di sidebar ikut pindah ke alamat baru. Tombol atau tautan di halaman lain yang menulis alamat lama perlu disesuaikan sendiri.
            </span>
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
            disabled={pending || !judul.trim() || !path.trim()}
            className="rounded-lg bg-[#003421] px-5 py-2 font-inter text-sm font-semibold text-white hover:bg-[#004d33] disabled:opacity-60"
          >
            {pending ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/** Konfirmasi hapus halaman permanen. */
export function HapusHalamanModal({ halaman, onClose, onHapus }: { halaman: InfoHalaman | null; onClose: () => void; onHapus: () => void }) {
  return (
    <Modal open={halaman !== null} onClose={onClose} labelledBy="hapus-halaman-title" maxWidthClassName="max-w-[460px]">
      <div className="flex flex-col gap-3 px-7 py-6">
        <h2 id="hapus-halaman-title" className="font-inter text-lg font-bold text-[#191c1d]">
          Hapus halaman “{halaman?.judul}”?
        </h2>
        <p className="font-inter text-sm leading-6 text-[#404943]">
          Halaman <span className="font-mono text-xs">{halaman?.path}</span> beserta {halaman?.jumlahBlok ?? 0} blok isinya akan dihapus permanen dan{" "}
          <b>tidak bisa dibatalkan</b>. Menu sidebar yang menunjuk halaman ini ikut dihapus.
        </p>
        <p className="font-inter text-xs text-[#6b7280]">Grafik dan dataset yang dipakai halaman ini tidak ikut terhapus.</p>
      </div>
      <div className="flex justify-end gap-3 border-t border-[#e5e7eb] bg-[#f9fafb] px-7 py-4">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#d1d5db] bg-white px-4 py-2 font-inter text-sm font-medium text-[#191c1d] hover:bg-[#f3f4f6]"
        >
          Batal
        </button>
        <button type="button" onClick={onHapus} className="rounded-lg bg-[#dc2626] px-4 py-2 font-inter text-sm font-semibold text-white hover:bg-[#b91c1c]">
          Hapus halaman
        </button>
      </div>
    </Modal>
  );
}
