import type { ReactNode } from "react";
import { CloseIcon } from "@/components/shared/LineIcons";

/**
 * Sidebar hijau di kiri. Di layar besar selalu tampil; di layar kecil menjadi laci yang dibuka tombol ☰,
 * dengan latar gelap dan tombol tutup. Dipakai sidebar dashboard publik dan sidebar panel admin.
 */
export function LaciSamping({ id, label, open, onClose, children }: { id: string; label: string; open: boolean; onClose: () => void; children: ReactNode }) {
  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-black/40 transition-opacity lg:hidden print:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        id={id}
        aria-label={label}
        className={`fixed inset-y-0 left-0 z-40 flex w-[252px] flex-col overflow-y-auto transition-transform duration-200 lg:z-20 lg:translate-x-0 print:hidden ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="absolute inset-0 -z-10">
          <img src="/shared/sidebar-bg.svg" alt="" className="h-full w-full object-cover" />
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup menu"
          className="absolute right-3 top-3 rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <CloseIcon className="size-5" />
        </button>
        {children}
      </aside>
    </>
  );
}
