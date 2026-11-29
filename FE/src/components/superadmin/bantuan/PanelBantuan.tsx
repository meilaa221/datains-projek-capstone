"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CloseIcon, HelpIcon, MailIcon } from "@/components/shared/LineIcons";
import { menuAktif, type NavGroup } from "@/components/superadmin/navigasi";
import { TOPIK_BANTUAN, type Peran, type TopikBantuan } from "@/lib/bantuan/topik";
import { FITUR_MENU } from "@/lib/bantuan/fitur";
import { ISTILAH_MENU } from "@/lib/bantuan/rincian";
import { kunciPanduan, PANDUAN_MENU } from "@/lib/bantuan/panduan";
import { Bagian } from "./bagian";
import type { FokusTopik } from "./BantuanProvider";
import { TabFitur } from "./TabFitur";
import { TabRingkasan } from "./TabRingkasan";
import { TabTanyaJawab, Topik } from "./TabTanyaJawab";

const VideoTutorial = dynamic(() => import("./VideoTutorial"), { ssr: false });

type Tab = "ringkasan" | "fitur" | "tanya";

/** Panel Bantuan di sisi kanan. Isinya mengikuti menu yang sedang dibuka. */
export default function PanelBantuan({
  buka,
  onTutup,
  fokusTopik,
  groups,
  peran,
  emailKontak,
}: {
  buka: boolean;
  onTutup: () => void;
  /** Topik yang dibuka langsung dari tautan "Lihat panduan" di formulir. */
  fokusTopik: FokusTopik;
  groups: NavGroup[];
  peran: Peran;
  emailKontak: string;
}) {
  const pathname = usePathname();
  const kunci = kunciPanduan(pathname, menuAktif(groups, pathname)?.item.href ?? null, peran === "PIMPINAN");
  const panduan = kunci ? PANDUAN_MENU[kunci] : null;
  const fitur = kunci ? (FITUR_MENU[kunci] ?? []) : [];
  const jumlahFitur = fitur.reduce((total, kelompok) => total + kelompok.daftar.length, 0);
  const topikMenu = (panduan?.topik ?? []).map((id) => TOPIK_BANTUAN.find((topik) => topik.id === id)).filter((topik): topik is TopikBantuan => Boolean(topik));

  const [tab, setTab] = useState<Tab>("ringkasan");
  const [kataFitur, setKataFitur] = useState("");
  const [kataTanya, setKataTanya] = useState("");
  const [terbuka, setTerbuka] = useState<Set<string>>(new Set());
  /** null = video tertutup; angka = langkah video yang diputar pertama. */
  const [putarDari, setPutarDari] = useState<number | null>(null);
  const isi = useRef<HTMLDivElement>(null);
  const tombolTutup = useRef<HTMLButtonElement>(null);

  // Topik dari tautan formulir: tetap di Ringkasan bila topiknya ada di sana, selain itu pindah ke Tanya-jawab.
  const [fokusTerakhir, setFokusTerakhir] = useState(fokusTopik);
  if (fokusTopik !== fokusTerakhir) {
    setFokusTerakhir(fokusTopik);
    if (fokusTopik) {
      setTab(panduan && topikMenu.some((topik) => topik.id === fokusTopik.id) ? "ringkasan" : "tanya");
      setKataTanya("");
      setTerbuka((nilai) => new Set(nilai).add(fokusTopik.id));
    }
  }
  useEffect(() => {
    if (!buka || !fokusTopik) return;
    const frame = requestAnimationFrame(() => document.getElementById(`bantuan-${fokusTopik.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    return () => cancelAnimationFrame(frame);
  }, [buka, fokusTopik, tab]);

  // Pindah menu: mulai lagi dari tab Ringkasan, paling atas.
  const [pathTerakhir, setPathTerakhir] = useState(pathname);
  if (pathname !== pathTerakhir) {
    setPathTerakhir(pathname);
    setTab("ringkasan");
    setKataFitur("");
  }
  useEffect(() => {
    isi.current?.scrollTo({ top: 0 });
  }, [pathname]);

  // Esc menutup panel, kecuali video sedang terbuka (Esc menutup videonya dulu).
  const videoTerbuka = putarDari !== null;
  useEffect(() => {
    if (!buka) return;
    tombolTutup.current?.focus({ preventScroll: true });
    const tombol = (event: KeyboardEvent) => event.key === "Escape" && !videoTerbuka && onTutup();
    window.addEventListener("keydown", tombol);
    return () => window.removeEventListener("keydown", tombol);
  }, [buka, onTutup, videoTerbuka]);

  const toggle = (id: string) =>
    setTerbuka((nilai) => {
      const baru = new Set(nilai);
      if (baru.has(id)) baru.delete(id);
      else baru.add(id);
      return baru;
    });

  const tabAktif: Tab = panduan ? tab : "tanya";
  const judul = !panduan || tabAktif === "tanya" ? "Tanya-jawab" : tabAktif === "fitur" ? `Fitur ${panduan.judul}` : panduan.judul;
  const jumlahLangkah = panduan?.langkah.length ?? 0;
  const daftarTab: [Tab, string][] = [
    ["ringkasan", "Ringkasan"],
    ["fitur", `Semua fitur (${jumlahFitur})`],
    ["tanya", "Tanya-jawab"],
  ];

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onTutup}
        className={`fixed inset-0 z-[60] bg-black/30 transition-opacity ${buka ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-bantuan"
        aria-hidden={!buka}
        inert={!buka}
        className={`fixed inset-y-0 right-0 z-[61] flex w-full max-w-[460px] flex-col bg-white shadow-2xl transition-transform duration-200 ${buka ? "translate-x-0" : "translate-x-full"}`}
      >
        <header className="flex items-start gap-3 border-b border-[#eceeef] px-5 py-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[#003421]">
            <HelpIcon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-inter text-xs font-semibold uppercase tracking-[0.8px] text-[#446464]">Bantuan</p>
            <h2 id="judul-bantuan" className="truncate font-noto-serif text-xl font-bold text-[#191c1d]">
              {judul}
            </h2>
          </div>
          <button ref={tombolTutup} type="button" onClick={onTutup} aria-label="Tutup bantuan" className="rounded-lg p-2 text-[#404943] hover:bg-gray-100">
            <CloseIcon className="size-5" />
          </button>
        </header>

        {panduan ? (
          <div role="tablist" className="flex gap-1 border-b border-[#eceeef] px-5">
            {daftarTab.map(([nilai, label]) => (
              <button
                key={nilai}
                type="button"
                role="tab"
                aria-selected={tabAktif === nilai}
                onClick={() => setTab(nilai)}
                className={`-mb-px border-b-2 px-3 py-2.5 font-inter text-sm ${
                  tabAktif === nilai ? "border-[#003421] font-semibold text-[#003421]" : "border-transparent text-[#6b7280] hover:text-[#191c1d]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}

        <div ref={isi} className="flex-1 overflow-y-auto px-5 py-5">
          {panduan && kunci && tabAktif === "ringkasan" ? (
            <TabRingkasan
              panduan={panduan}
              istilah={ISTILAH_MENU[kunci]}
              keteranganVideo={`Tonton video tutorial · ${fitur.length + 1} bab · ${jumlahLangkah + jumlahFitur} langkah`}
              onPutar={() => setPutarDari(0)}
              onLihatFitur={jumlahFitur ? () => setTab("fitur") : undefined}
              tambahan={
                topikMenu.length ? (
                  <Bagian judul="Pertanyaan terkait">
                    <ul className="overflow-hidden rounded-xl border border-[#e5e7eb]">
                      {topikMenu.map((topik) => (
                        <Topik
                          key={topik.id}
                          topik={topik}
                          peran={peran}
                          terbuka={terbuka.has(topik.id)}
                          onToggle={() => toggle(topik.id)}
                          onTautan={onTutup}
                        />
                      ))}
                    </ul>
                  </Bagian>
                ) : null
              }
            />
          ) : panduan && tabAktif === "fitur" ? (
            <TabFitur judul={panduan.judul} fitur={fitur} awalVideo={jumlahLangkah} kata={kataFitur} onKata={setKataFitur} onTonton={setPutarDari} />
          ) : (
            <TabTanyaJawab kata={kataTanya} onKata={setKataTanya} peran={peran} terbuka={terbuka} onToggle={toggle} onTautan={onTutup} />
          )}
        </div>

        <footer className="flex items-center gap-3 border-t border-[#eceeef] bg-[#f8f9fa] px-5 py-3">
          <p className="flex-1 font-inter text-xs leading-5 text-[#404943]">
            {peran === "SUPERADMIN"
              ? "Masalah server atau instalasi? Hubungi tim TI kampus."
              : "Butuh akses, akun, atau sumber data? Hubungi Superadmin kampus."}
          </p>
          {emailKontak ? (
            <a
              href={`mailto:${emailKontak}`}
              className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#003421] px-3 py-2 font-inter text-xs font-semibold text-white hover:bg-[#004d33]"
            >
              <MailIcon className="size-3.5" />
              Kirim email
            </a>
          ) : null}
        </footer>
      </aside>

      {buka && panduan && kunci && videoTerbuka ? (
        <VideoTutorial key={putarDari} kunci={kunci} judul={panduan.judul} mulaiDari={putarDari} onTutup={() => setPutarDari(null)} />
      ) : null}
    </>
  );
}
