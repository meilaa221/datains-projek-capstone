"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/superadmin/actions";
import { LaciSamping } from "@/components/shared/LaciSamping";
import { EyeIcon, LogOutIcon } from "@/components/shared/LineIcons";
import { menuAktif, type NavGroup } from "@/components/superadmin/navigasi";

export function SuperadminSidebar({
  groups,
  nama,
  peranLabel,
  subjudul,
  namaSingkat,
  logo,
  open,
  onClose,
}: {
  groups: NavGroup[];
  nama: string;
  peranLabel: string;
  /** Mis. "Panel Admin" atau "Panel Pimpinan". */
  subjudul: string;
  namaSingkat: string;
  /** Data URL logo dari Pengaturan; kosong = logo bawaan. */
  logo: string;
  /** Laci menu di layar kecil; di layar besar sidebar selalu tampil. */
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const aktif = menuAktif(groups, pathname)?.item.href;

  return (
    <LaciSamping id="menu-admin" label="Menu panel admin" open={open} onClose={onClose}>
      <Link href="/superadmin/beranda" onClick={onClose} className="flex items-center gap-2 px-4 pt-8">
        {logo ? (
          <img src={logo} alt={namaSingkat} className="size-[64px] shrink-0 object-contain" />
        ) : (
          <Image src="/shared/logo.png" alt="Datains" width={64} height={64} priority />
        )}
        <p className="font-inter text-sm font-bold leading-5 text-white">
          {namaSingkat}
          <br />
          <span className="font-normal text-white/70">{subjudul}</span>
        </p>
      </Link>

      <div className="mx-5 mt-5 flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 font-inter text-xs text-white">
        <span className="size-2 shrink-0 rounded-full bg-[#5fe3a1]" />
        <span className="truncate" title={nama}>
          {peranLabel} · {nama}
        </span>
      </div>

      <nav className="flex flex-1 flex-col pt-5">
        {groups.map((group) => (
          <div key={group.title} className="flex flex-col gap-0.5 pb-3">
            <p className="px-7 pb-1.5 font-inter text-[10px] font-bold uppercase tracking-[0.8px] text-white/55">{group.title}</p>
            {group.items.map((item) => {
              const active = item.href === aktif;
              const ItemIcon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.deskripsi}
                  aria-current={active ? "page" : undefined}
                  onClick={onClose}
                  className={`mx-3 flex items-center gap-3 rounded-lg border-l-4 px-4 py-2.5 font-inter text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5fe3a1] ${
                    active ? "border-[#5fe3a1] bg-white/10 font-semibold text-white" : "border-transparent text-white/85 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <ItemIcon className="size-[18px] shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}

        <div className="mt-auto border-t border-white/10 pt-3">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="mx-3 flex items-center gap-3 rounded-lg px-5 py-2.5 font-inter text-sm text-white hover:bg-white/5"
          >
            <EyeIcon className="size-[18px]" />
            Lihat Situs Publik ↗
          </a>
          <form action={logout} className="px-3 pb-6">
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-lg px-5 py-2.5 font-inter text-sm text-white/60 hover:bg-white/5 hover:text-white"
            >
              <LogOutIcon className="size-[18px]" />
              Keluar
            </button>
          </form>
        </div>
      </nav>
    </LaciSamping>
  );
}
