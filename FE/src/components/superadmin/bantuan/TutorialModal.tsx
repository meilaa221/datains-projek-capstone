"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, RefreshIcon } from "@/components/shared/LineIcons";
import { ContohFitur } from "./ContohFitur";
import { type Fase, Layar, LEBAR, MS_PER_HURUF, T_GERAK, TINGGI } from "./LayarTiruan";
import type { Contoh } from "@/lib/bantuan/rincian";
import type { Adegan } from "@/lib/bantuan/adegan-tipe";

/** Satu langkah video: adegan + keterangan. Langkah dengan `layar` sama memakai layar yang sama (kursor meluncur, tidak dimuat ulang). */
export interface LangkahTutorial {
  bab: string;
  layar: number;
  adegan: Adegan;
  judul?: string;
  teks: string;
  awas?: string;
  contoh?: Contoh;
}

// Tutorial bergambar ala video: tiruan layar panel admin + kursor yang bergerak, mengklik, dan mengetik.

/** Lama satu langkah: cukup untuk membaca keterangannya. */
const durasiUntuk = (langkah: LangkahTutorial) =>
  Math.min(langkah.contoh ? 22000 : 13000, Math.max(5200, 2600 + (langkah.teks.length + (langkah.awas?.length ?? 0)) * 38) + (langkah.contoh ? 6000 : 0));

export function TutorialModal({
  open,
  onClose,
  judul,
  langkah: daftar,
  mulaiDari = 0,
}: {
  open: boolean;
  onClose: () => void;
  judul: string;
  langkah: LangkahTutorial[];
  /** Indeks langkah pertama yang diputar, mis. awal sebuah bab. */
  mulaiDari?: number;
}) {
  const [langkah, setLangkah] = useState(0);
  const [waktu, setWaktu] = useState(0);
  const [main, setMain] = useState(true);
  const bingkai = useRef<HTMLDivElement>(null);
  const [skala, setSkala] = useState(1);
  const tutupBtn = useRef<HTMLButtonElement>(null);
  const sekarang = daftar[Math.min(langkah, daftar.length - 1)];
  const durasi = sekarang ? durasiUntuk(sekarang) : 1;
  const selesai = langkah === daftar.length - 1 && waktu >= durasi;

  const daftarBab = daftar.reduce<{ nama: string; mulai: number; jumlah: number }[]>((hasil, item, index) => {
    const akhir = hasil[hasil.length - 1];
    if (akhir && akhir.nama === item.bab) akhir.jumlah++;
    else hasil.push({ nama: item.bab, mulai: index, jumlah: 1 });
    return hasil;
  }, []);
  const babKe = Math.max(
    0,
    daftarBab.findLastIndex((item) => item.mulai <= langkah),
  );

  // Mulai dari langkah yang diminta setiap kali modal dibuka.
  const [bukaTerakhir, setBukaTerakhir] = useState(false);
  if (open !== bukaTerakhir) {
    setBukaTerakhir(open);
    if (open) {
      setLangkah(Math.min(mulaiDari, daftar.length - 1));
      setWaktu(0);
      setMain(true);
    }
  }

  // Jam tutorial: maju selama diputar, pindah langkah otomatis.
  useEffect(() => {
    if (!open || !main) return;
    let sebelumnya = performance.now();
    let frame = requestAnimationFrame(function jalan(kini) {
      const selisih = kini - sebelumnya;
      sebelumnya = kini;
      setWaktu((nilai) => nilai + selisih);
      frame = requestAnimationFrame(jalan);
    });
    return () => cancelAnimationFrame(frame);
  }, [open, main]);

  if (waktu >= durasi && main) {
    if (langkah < daftar.length - 1) {
      setLangkah(langkah + 1);
      setWaktu(0);
    } else {
      setMain(false);
      setWaktu(durasi);
    }
  }

  const keLangkah = useCallback((ke: number) => {
    setLangkah(ke);
    setWaktu(0);
  }, []);

  useLayoutEffect(() => {
    if (!open || !bingkai.current) return;
    const el = bingkai.current;
    const ukur = () => setSkala(el.clientWidth / LEBAR);
    ukur();
    const pengamat = new ResizeObserver(ukur);
    pengamat.observe(el);
    return () => pengamat.disconnect();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    tutupBtn.current?.focus({ preventScroll: true });
    const handler = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).tagName === "SELECT") return;
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      } else if (event.key === "ArrowRight") keLangkah(Math.min(langkah + 1, daftar.length - 1));
      else if (event.key === "ArrowLeft") keLangkah(Math.max(langkah - 1, 0));
      else if (event.key === " " && (event.target as HTMLElement).tagName !== "BUTTON") {
        event.preventDefault();
        setMain((nilai) => !nilai);
      }
    };
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [open, onClose, langkah, daftar.length, keLangkah]);

  if (!open || !sekarang) return null;

  const bab = daftarBab[babKe];
  const ketik = sekarang.adegan.ketik;
  // Di dalam bab fitur, kursor sudah di layar: langsung meluncur ke fitur berikutnya.
  const lanjutan = langkah > 0 && daftar[langkah - 1].layar === sekarang.layar;
  const tGerak = lanjutan ? 150 : T_GERAK;
  const fase: Fase = {
    sorot: sekarang.adegan.sorot,
    gerak: waktu >= tGerak,
    tiba: waktu >= tGerak + 900,
    klik: waktu >= tGerak + 1000 && waktu < tGerak + 1350,
    hasil: waktu >= tGerak + 1300,
    huruf: ketik ? Math.max(0, Math.floor((waktu - tGerak - 1300) / MS_PER_HURUF)) : 0,
    ketik,
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-3 sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-tutorial"
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-full w-full max-w-[900px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <header className="flex flex-wrap items-center gap-3 border-b border-[#eceeef] px-5 py-3">
          <div className="min-w-0 flex-1">
            <p className="font-inter text-[11px] font-semibold uppercase tracking-[0.8px] text-[#446464]">Video tutorial bergambar</p>
            <h2 id="judul-tutorial" className="truncate font-inter text-base font-bold text-[#191c1d]">
              {judul}
            </h2>
          </div>
          <label className="flex items-center gap-2 font-inter text-xs text-[#404943]">
            Bab
            <select
              value={babKe}
              onChange={(event) => keLangkah(daftarBab[Number(event.target.value)].mulai)}
              className="max-w-[240px] rounded-lg border border-[#d1d5db] bg-white px-2 py-1.5 font-inter text-xs text-[#191c1d]"
            >
              {daftarBab.map((item, index) => (
                <option key={`${item.nama}-${index}`} value={index}>
                  {index + 1}. {item.nama} ({item.jumlah})
                </option>
              ))}
            </select>
          </label>
          <button ref={tutupBtn} type="button" onClick={onClose} aria-label="Tutup tutorial" className="rounded-lg p-2 text-[#404943] hover:bg-gray-100">
            <CloseIcon className="size-5" />
          </button>
        </header>

        <div className="overflow-y-auto">
          <div ref={bingkai} className="relative w-full overflow-hidden bg-[#111827]" style={{ height: TINGGI * skala }}>
            <style>{`@keyframes muncul { from { opacity: 0; transform: scale(.96) } to { opacity: 1; transform: none } }`}</style>
            <div
              key={sekarang.layar}
              className="absolute left-0 top-0 origin-top-left animate-[muncul_400ms_ease-out]"
              style={{ width: LEBAR, height: TINGGI, transform: `scale(${skala})` }}
            >
              <Layar adegan={sekarang.adegan} fase={fase} />
            </div>
            {selesai ? (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <button
                  type="button"
                  onClick={() => {
                    keLangkah(0);
                    setMain(true);
                  }}
                  className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-inter text-sm font-semibold text-[#003421] shadow-lg hover:bg-[#f0fdf4]"
                >
                  <RefreshIcon className="size-4" />
                  Putar ulang dari awal
                </button>
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-2 bg-[#111827] px-3 pb-2">
            <span className="shrink-0 font-inter text-[10px] text-white/60">
              Bab {babKe + 1}/{daftarBab.length}
            </span>
            <div className="flex flex-1 gap-[3px]">
              {Array.from({ length: bab.jumlah }, (_, index) => {
                const ke = bab.mulai + index;
                return (
                  <button
                    key={ke}
                    type="button"
                    aria-label={`Langkah ${ke + 1}`}
                    onClick={() => keLangkah(ke)}
                    className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20"
                  >
                    <span
                      className="block h-full rounded-full bg-[#5fe3a1]"
                      style={{ width: ke < langkah ? "100%" : ke === langkah ? `${Math.min(100, (waktu / durasi) * 100)}%` : "0%" }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start">
            <div className="flex min-w-0 flex-1 gap-3" aria-live="polite">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#003421] font-inter text-xs font-bold text-white">
                {langkah - bab.mulai + 1}
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="font-inter text-[11px] font-semibold uppercase tracking-[0.6px] text-[#446464]">{bab.nama}</p>
                {sekarang.judul ? <p className="font-inter text-sm font-bold text-[#191c1d]">{sekarang.judul}</p> : null}
                <p className="font-inter text-sm leading-6 text-[#404943]">{sekarang.teks}</p>
                {sekarang.awas ? (
                  <p className="mt-1 rounded-md bg-[#fffbeb] px-2.5 py-1.5 font-inter text-xs leading-5 text-[#92400e]">⚠ {sekarang.awas}</p>
                ) : null}
                {sekarang.contoh ? (
                  <div className="mt-2">
                    <ContohFitur contoh={sekarang.contoh} ringkas />
                  </div>
                ) : null}
              </div>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-1.5">
              <span className="mr-1 font-inter text-xs text-[#6b7280]">
                {langkah + 1} / {daftar.length}
              </span>
              <button
                type="button"
                aria-label="Langkah sebelumnya"
                disabled={langkah === 0}
                onClick={() => keLangkah(langkah - 1)}
                className="rounded-full border border-[#d1d5db] p-2 hover:bg-gray-50 disabled:opacity-30"
              >
                <ChevronLeftIcon className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (selesai) keLangkah(0);
                  setMain((nilai) => !nilai || selesai);
                }}
                className="min-w-[84px] rounded-full bg-[#003421] px-4 py-2 font-inter text-sm font-semibold text-white hover:bg-[#004d33]"
              >
                {main ? "❚❚ Jeda" : selesai ? "↻ Ulangi" : "▶ Putar"}
              </button>
              <button
                type="button"
                aria-label="Langkah berikutnya"
                disabled={langkah === daftar.length - 1}
                onClick={() => keLangkah(langkah + 1)}
                className="rounded-full border border-[#d1d5db] p-2 hover:bg-gray-50 disabled:opacity-30"
              >
                <ChevronRightIcon className="size-4" />
              </button>
            </div>
          </div>
          <p className="px-5 pb-4 font-inter text-[11px] text-[#9ca3af]">
            Gambar adalah ilustrasi sederhana dari layar panel admin. Tombol ← → untuk pindah langkah, spasi untuk jeda, pilih Bab untuk melompat.
          </p>
        </div>
      </div>
    </div>
  );
}
