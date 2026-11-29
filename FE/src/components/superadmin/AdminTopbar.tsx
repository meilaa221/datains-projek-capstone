"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { logout } from "@/app/superadmin/actions";
import { KotakCari } from "@/components/shared/KotakCari";
import { ChevronDownIcon, ChevronRightIcon, EyeIcon, HelpIcon, LogOutIcon, MenuIcon, SettingsIcon } from "@/components/shared/LineIcons";
import { useBantuan } from "@/components/superadmin/bantuan/BantuanProvider";
import { menuAktif, type NavGroup, type NavItem } from "@/components/superadmin/navigasi";
import { useTutupDiLuar } from "@/lib/hooks/useTutupDiLuar";
import { normalTeks } from "@/lib/teks";

type HasilMenu = { item: NavItem; grup: string };

function CariMenu({ groups }: { groups: NavGroup[] }) {
  const router = useRouter();
  const [kata, setKata] = useState("");
  const kunci = normalTeks(kata.trim());
  const hasil: HasilMenu[] = groups
    .flatMap((group) => group.items.map((item) => ({ item, grup: group.title })))
    .filter(({ item, grup }) => !kunci || normalTeks(`${item.label} ${item.deskripsi} ${item.kataKunci ?? ""} ${grup}`).includes(kunci));

  return (
    <KotakCari
      id="hasil-cari-menu"
      label="Cari menu"
      placeholder="Cari menu…"
      kata={kata}
      onKata={setKata}
      hasil={hasil}
      kunci={({ item }) => item.href}
      pesan={hasil.length ? undefined : `Tidak ada menu yang cocok dengan “${kata}”.`}
      onPilih={({ item }) => {
        setKata("");
        router.push(item.href);
      }}
      isi={({ item, grup }) => (
        <>
          <item.icon className="mt-0.5 size-[18px] shrink-0 text-[#003421]" />
          <span className="min-w-0">
            <span className="block font-inter text-sm font-semibold text-[#191c1d]">
              {item.label} <span className="font-normal text-gray-400">· {grup}</span>
            </span>
            <span className="block truncate font-inter text-xs text-gray-500">{item.deskripsi}</span>
          </span>
        </>
      )}
    />
  );
}

const inisialNama = (nama: string) =>
  nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((kata) => kata[0].toUpperCase())
    .join("");

function MenuAkun({ nama, peranLabel, superadmin }: { nama: string; peranLabel: string; superadmin: boolean }) {
  const [buka, setBuka] = useState(false);
  const wadah = useRef<HTMLDivElement>(null);
  const { bukaBantuan } = useBantuan();
  const tutup = () => setBuka(false);
  useTutupDiLuar(wadah, buka, tutup);

  const kelasItem = "flex w-full items-center gap-3 rounded-lg px-3 py-2 font-inter text-sm text-[#191c1d] hover:bg-gray-50";

  return (
    <div ref={wadah} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={buka}
        onClick={() => setBuka((nilai) => !nilai)}
        className="flex items-center gap-2 rounded-full border border-[#f1f5f9] py-1 pl-1 pr-2 hover:bg-gray-50"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-emerald-50 font-inter text-xs font-bold text-[#003421]">
          {inisialNama(nama) || "?"}
        </span>
        <span className="hidden text-left md:block">
          <span className="block max-w-[160px] truncate font-inter text-sm font-semibold leading-4 text-[#191c1d]">{nama}</span>
          <span className="block font-inter text-xs leading-4 text-gray-500">{peranLabel}</span>
        </span>
        <ChevronDownIcon className="size-4 text-gray-500" />
      </button>

      {buka ? (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl border border-[#eceeef] bg-white p-1.5 shadow-lg">
          <div className="border-b border-[#eceeef] px-3 pb-2.5 pt-1.5">
            <p className="truncate font-inter text-sm font-semibold text-[#191c1d]">{nama}</p>
            <p className="font-inter text-xs text-gray-500">{peranLabel}</p>
          </div>
          <div className="py-1">
            {superadmin ? (
              <Link href="/superadmin/pengaturan" role="menuitem" onClick={tutup} className={kelasItem}>
                <SettingsIcon className="size-4 text-gray-500" /> Pengaturan
              </Link>
            ) : null}
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                tutup();
                bukaBantuan();
              }}
              className={kelasItem}
            >
              <HelpIcon className="size-4 text-gray-500" /> Bantuan
            </button>
            <a href="/" target="_blank" rel="noreferrer" role="menuitem" className={kelasItem}>
              <EyeIcon className="size-4 text-gray-500" /> Lihat Situs Publik ↗
            </a>
          </div>
          <form action={logout} className="border-t border-[#eceeef] pt-1">
            <button type="submit" role="menuitem" className={`${kelasItem} text-red-700 hover:bg-red-50`}>
              <LogOutIcon className="size-4" /> Keluar
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}

export function AdminTopbar({
  groups,
  nama,
  peranLabel,
  superadmin,
  onBukaMenu,
}: {
  groups: NavGroup[];
  nama: string;
  peranLabel: string;
  superadmin: boolean;
  onBukaMenu: () => void;
}) {
  const pathname = usePathname();
  const { bukaBantuan } = useBantuan();
  const aktif = menuAktif(groups, pathname);
  const subHalaman = aktif && pathname !== aktif.item.href;

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-[#f1f5f9] bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBukaMenu}
        aria-label="Buka menu"
        aria-controls="menu-admin"
        className="rounded-lg p-2 text-[#191c1d] hover:bg-gray-100 lg:hidden"
      >
        <MenuIcon className="size-5" />
      </button>

      {aktif ? (
        <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 font-inter text-sm md:flex">
          <span className="shrink-0 text-gray-500">{aktif.group.title}</span>
          <ChevronRightIcon className="size-4 shrink-0 text-gray-400" />
          {subHalaman ? (
            <>
              <Link href={aktif.item.href} className="shrink-0 text-gray-500 hover:text-[#003421] hover:underline">
                {aktif.item.label}
              </Link>
              <ChevronRightIcon className="size-4 shrink-0 text-gray-400" />
              <span className="truncate font-semibold text-[#191c1d]">Detail</span>
            </>
          ) : (
            <span className="truncate font-semibold text-[#191c1d]">{aktif.item.label}</span>
          )}
        </nav>
      ) : null}

      <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-3">
        <CariMenu groups={groups} />
        <button
          type="button"
          onClick={() => bukaBantuan()}
          title={`Bantuan untuk menu ${aktif?.item.label ?? "ini"} (tekan ?)`}
          className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#bbf7d0] bg-[#f0fdf4] px-3 py-2 font-inter text-sm font-semibold text-[#003421] hover:bg-[#dcfce7]"
        >
          <HelpIcon className="size-4" />
          <span className="hidden sm:inline">Bantuan</span>
        </button>
        <MenuAkun nama={nama} peranLabel={peranLabel} superadmin={superadmin} />
      </div>
    </header>
  );
}
