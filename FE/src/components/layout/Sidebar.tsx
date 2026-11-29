"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LaciSamping } from "@/components/shared/LaciSamping";
import { ChevronRightIcon } from "@/components/shared/LineIcons";
import type { MenuNode } from "@/lib/menu-shared";

export function matchesPath(pathname: string, path: string | null) {
  if (!path) return false;
  return pathname === path || (path !== "/" && pathname.startsWith(`${path}/`));
}

export function Sidebar({
  menu,
  logo,
  namaUniversitas,
  open,
  onClose,
}: {
  menu: MenuNode[];
  logo: string;
  namaUniversitas: string;
  /** Laci menu di layar kecil; di layar besar sidebar selalu tampil. */
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  return (
    <LaciSamping id="menu-dashboard" label="Menu dashboard" open={open} onClose={onClose}>
      <Link href="/" onClick={onClose} className="flex h-[132px] shrink-0 items-center justify-center pt-[25px]" aria-label={`${namaUniversitas} – Beranda`}>
        {logo ? (
          <img src={logo} alt={namaUniversitas} className="size-[110px] object-contain" />
        ) : (
          <Image src="/shared/logo.png" alt="Datains" width={131} height={131} priority />
        )}
      </Link>

      <nav className="flex flex-1 flex-col pb-6" aria-label="Navigasi utama">
        {menu.map((item) => {
          const href = item.path ?? item.children.find((child) => child.path)?.path ?? "#";
          const sectionActive = matchesPath(pathname, item.path) || item.children.some((child) => matchesPath(pathname, child.path));

          return (
            <div key={item.id}>
              <Link
                href={href}
                onClick={onClose}
                aria-current={sectionActive && !item.children.length ? "page" : undefined}
                className={`flex items-center gap-3 border-l-4 px-6 py-3 text-sm tracking-[0.35px] text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white ${
                  sectionActive ? "border-white bg-[#1b5e44] font-bold" : "border-transparent font-normal hover:bg-white/5"
                }`}
              >
                {item.ikon ? <img src={`/shared/nav-${item.ikon}.svg`} alt="" className="h-5 w-[20.65px]" /> : <span className="w-[20.65px]" />}
                <span className="flex-1">{item.label}</span>
                {item.children.length ? <ChevronRightIcon className={`size-4 text-white/60 transition-transform ${sectionActive ? "rotate-90" : ""}`} /> : null}
              </Link>

              {item.children.length && sectionActive ? (
                <div className="flex flex-col bg-[#1b5e44]">
                  {item.children.map((child) => {
                    const childActive = matchesPath(pathname, child.path);
                    return (
                      <Link
                        key={child.id}
                        href={child.path ?? "#"}
                        onClick={onClose}
                        aria-current={childActive ? "page" : undefined}
                        className={`px-[52px] py-3 text-sm tracking-[0.35px] text-white ${childActive ? "border-b border-white font-bold" : "font-normal text-white/80 hover:text-white"}`}
                      >
                        {child.label}
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>
    </LaciSamping>
  );
}
