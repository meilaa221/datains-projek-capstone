"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { matchesPath } from "@/components/layout/Sidebar";
import { KotakCari } from "@/components/shared/KotakCari";
import { CheckIcon, ChevronRightIcon, LinkIcon, MenuIcon, PrinterIcon } from "@/components/shared/LineIcons";
import type { HasilCari } from "@/lib/cari-shared";
import type { MenuNode } from "@/lib/menu-shared";

const LABEL_JENIS: Record<HasilCari["jenis"], string> = { halaman: "Halaman", menu: "Menu", grafik: "Grafik" };
const kelasTombol = "flex items-center gap-1.5 rounded-full border border-[#e5e7eb] px-3 py-2 font-inter text-xs font-semibold text-[#404943] hover:bg-gray-50";

/** Cari halaman, menu, dan grafik lewat /api/cari, setelah berhenti mengetik 250 ms. */
function Pencarian() {
  const router = useRouter();
  const [kata, setKata] = useState("");
  const [hasil, setHasil] = useState<HasilCari[]>([]);
  const [status, setStatus] = useState<"siap" | "memuat" | "galat">("siap");
  const kunci = kata.trim();

  useEffect(() => {
    if (kunci.length < 2) return;
    const batal = new AbortController();
    const jeda = setTimeout(async () => {
      setStatus("memuat");
      try {
        const balasan = await fetch(`/api/cari?q=${encodeURIComponent(kunci)}`, { signal: batal.signal });
        if (!balasan.ok) throw new Error(`HTTP ${balasan.status}`);
        setHasil((await balasan.json()) as HasilCari[]);
        setStatus("siap");
      } catch (error) {
        if ((error as Error).name !== "AbortError") setStatus("galat");
      }
    }, 250);
    return () => {
      clearTimeout(jeda);
      batal.abort();
    };
  }, [kunci]);

  const pesan =
    status === "galat"
      ? "Pencarian sedang tidak tersedia. Coba lagi sebentar lagi."
      : status === "memuat" && !hasil.length
        ? "Mencari…"
        : !hasil.length
          ? `Tidak ada halaman atau grafik yang cocok dengan “${kunci}”.`
          : undefined;

  return (
    <KotakCari
      id="hasil-cari-dashboard"
      label="Cari halaman atau grafik"
      placeholder="Cari halaman atau grafik…"
      className="max-w-md"
      kata={kata}
      onKata={setKata}
      hasil={hasil}
      tampilDaftar={kunci.length >= 2}
      pesan={pesan}
      kunci={(item) => `${item.jenis}-${item.path}-${item.judul}`}
      onPilih={(item) => {
        setKata("");
        router.push(item.path);
      }}
      isi={(item) => (
        <>
          <span className="mt-0.5 shrink-0 rounded-md bg-[#e3f5ec] px-1.5 py-0.5 font-inter text-[10px] font-bold uppercase text-[#005032]">
            {LABEL_JENIS[item.jenis]}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-inter text-sm font-semibold text-[#191c1d]">{item.judul}</span>
            <span className="block truncate font-inter text-xs text-gray-500">{item.konteks}</span>
          </span>
        </>
      )}
    />
  );
}

function SalinTautan() {
  const [disalin, setDisalin] = useState(false);
  const salin = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setDisalin(true);
      setTimeout(() => setDisalin(false), 2000);
    } catch {
      // Browser menolak akses clipboard; tombol tetap tanpa perubahan.
    }
  };
  return (
    <button type="button" title="Salin tautan halaman ini" aria-label="Salin tautan halaman ini" onClick={salin} className={kelasTombol}>
      {disalin ? <CheckIcon className="size-4" /> : <LinkIcon className="size-4" />}
      <span className="hidden xl:inline">{disalin ? "Tersalin" : "Salin tautan"}</span>
    </button>
  );
}

/** Bilah atas dashboard publik: tombol menu (HP), posisi halaman, pencarian, salin tautan, dan cetak. */
export function TopNavbar({ menu, onBukaMenu }: { menu: MenuNode[]; onBukaMenu: () => void }) {
  const pathname = usePathname();
  const induk = menu.find((item) => matchesPath(pathname, item.path) || item.children.some((child) => matchesPath(pathname, child.path)));
  const anak = induk?.children.find((child) => matchesPath(pathname, child.path));

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-[#f1f5f9] bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8 print:hidden">
      <button
        type="button"
        onClick={onBukaMenu}
        aria-label="Buka menu"
        aria-controls="menu-dashboard"
        className="rounded-lg p-2 text-[#191c1d] hover:bg-gray-100 lg:hidden"
      >
        <MenuIcon className="size-5" />
      </button>

      {induk ? (
        <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 font-inter text-sm md:flex">
          {anak ? (
            <>
              <Link href={induk.path ?? anak.path ?? "/"} className="shrink-0 text-gray-500 hover:text-[#003421] hover:underline">
                {induk.label}
              </Link>
              <ChevronRightIcon className="size-4 shrink-0 text-gray-400" />
              <span className="truncate font-semibold text-[#191c1d]">{anak.label}</span>
            </>
          ) : (
            <span className="truncate font-semibold text-[#191c1d]">{induk.label}</span>
          )}
        </nav>
      ) : null}

      <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2">
        <Pencarian />
        <SalinTautan />
        <button
          type="button"
          title="Cetak atau simpan sebagai PDF"
          aria-label="Cetak atau simpan sebagai PDF"
          onClick={() => window.print()}
          className={`${kelasTombol} hidden sm:flex`}
        >
          <PrinterIcon className="size-4" />
          <span className="hidden xl:inline">Cetak / PDF</span>
        </button>
      </div>
    </header>
  );
}
