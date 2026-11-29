"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertIcon, PencilIcon, PlusCircleIcon } from "@/components/shared/LineIcons";
import type { MenuNode } from "@/lib/menu-shared";
import { AksiHalaman } from "./AksiHalaman";
import { PilihIkon } from "./ikon-menu";
import { PilihLetak } from "./PilihLetak";

export type InfoHalaman = { id: string; judul: string; path: string; jumlahBlok: number };

export interface AksiMenu {
  pending: boolean;
  /** Halaman per alamat, untuk menampilkan tombol Edit isi. */
  halaman: Map<string, InfoHalaman>;
  pilihanInduk: { id: string; label: string }[];
  ubah: (id: string, label: string, ikon: string, path: string) => void;
  geser: (id: string, arah: "up" | "down") => void;
  pindahInduk: (id: string, label: string, parentId: string | null) => void;
  lepas: (id: string, label: string, grup: boolean) => void;
  tambahHalaman: (parentId: string) => void;
  ubahHalaman: (halaman: InfoHalaman) => void;
  hapusHalaman: (halaman: InfoHalaman) => void;
}

const tombolKecil = "rounded px-2 py-1.5 text-[#404943] hover:bg-[#f2f4f5] disabled:text-[#d1d5db]";

/** Nama menu yang bisa langsung diketik; tersimpan saat kursor keluar dari kotak atau menekan Enter. */
function NamaMenu({ nilai, onSimpan, tebal }: { nilai: string; onSimpan: (label: string) => void; tebal?: boolean }) {
  const [teks, setTeks] = useState(nilai);
  const simpan = () => {
    const bersih = teks.trim();
    if (bersih && bersih !== nilai) onSimpan(bersih);
    else setTeks(nilai);
  };
  return (
    <input
      value={teks}
      maxLength={60}
      aria-label="Nama di sidebar"
      title="Klik untuk mengganti nama yang tampil di sidebar"
      onChange={(event) => setTeks(event.target.value)}
      onBlur={simpan}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
        if (event.key === "Escape") setTeks(nilai);
      }}
      className={`min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 py-1 font-inter text-sm text-[#191c1d] hover:border-[#d1d5db] focus:border-[#005032] focus:bg-white focus:outline-none ${tebal ? "font-semibold" : ""}`}
    />
  );
}

/** Alamat, tombol Edit isi, dan Lihat untuk halaman yang dibuka sebuah menu. */
function InfoTujuan({ path, aksi }: { path: string | null; aksi: AksiMenu }) {
  if (!path)
    return <span className="rounded-full bg-[#eef2ff] px-2.5 py-1 font-inter text-[11px] font-semibold text-[#3730a3]">Grup (membuka submenu pertama)</span>;
  const halaman = aksi.halaman.get(path);
  if (!halaman)
    return (
      <span className="flex items-center gap-1 rounded-full bg-[#fee2e2] px-2.5 py-1 font-inter text-[11px] font-semibold text-[#b91c1c]">
        <AlertIcon className="size-3.5" /> Halaman {path} sudah tidak ada
      </span>
    );
  return (
    <span className="flex items-center gap-2">
      <span className="hidden font-mono text-xs text-[#6b7280] md:inline">{path}</span>
      <Link
        href={`/superadmin/halaman/${halaman.id}`}
        className="flex items-center gap-1 rounded-lg border border-[#d1d5db] px-2.5 py-1 font-inter text-xs font-semibold text-[#003421] hover:bg-[#f9fafb]"
      >
        <PencilIcon className="size-3.5" /> Edit isi
      </Link>
      <a href={path} target="_blank" rel="noreferrer" className="font-inter text-xs text-[#404943] hover:underline">
        Lihat ↗
      </a>
      <AksiHalaman judul={halaman.judul} disabled={aksi.pending} onUbah={() => aksi.ubahHalaman(halaman)} onHapus={() => aksi.hapusHalaman(halaman)} />
    </span>
  );
}

/** Satu menu utama di sidebar beserta submenunya. */
export function GrupMenu({ item, pertama, terakhir, aksi }: { item: MenuNode; pertama: boolean; terakhir: boolean; aksi: AksiMenu }) {
  const { pending } = aksi;
  return (
    <section className="rounded-xl border border-[#bfc9c1] bg-white">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2.5">
        <PilihIkon value={item.ikon} disabled={pending} onChange={(ikon) => aksi.ubah(item.id, item.label, ikon, item.path ?? "")} />
        <NamaMenu key={item.label} nilai={item.label} tebal onSimpan={(label) => aksi.ubah(item.id, label, item.ikon, item.path ?? "")} />
        <InfoTujuan path={item.path} aksi={aksi} />
        <PilihLetak
          label={item.label}
          indukSekarang={null}
          pilihanInduk={aksi.pilihanInduk.filter((induk) => induk.id !== item.id)}
          punyaSubmenu={item.children.length > 0}
          pending={pending}
          onPindah={(parentId) => aksi.pindahInduk(item.id, item.label, parentId)}
        />
        <button
          type="button"
          title="Naikkan"
          aria-label={`Naikkan ${item.label}`}
          disabled={pertama || pending}
          onClick={() => aksi.geser(item.id, "up")}
          className={tombolKecil}
        >
          ↑
        </button>
        <button
          type="button"
          title="Turunkan"
          aria-label={`Turunkan ${item.label}`}
          disabled={terakhir || pending}
          onClick={() => aksi.geser(item.id, "down")}
          className={tombolKecil}
        >
          ↓
        </button>
        <button
          type="button"
          title="Lepas dari sidebar (halamannya tetap ada)"
          aria-label={`Lepas ${item.label} dari sidebar`}
          disabled={pending}
          onClick={() => aksi.lepas(item.id, item.label, true)}
          className="rounded px-2 py-1 font-inter text-xs text-[#6b7280] hover:bg-[#fef2f2] hover:text-[#dc2626]"
        >
          ✕
        </button>
      </div>

      {item.children.length ? (
        <ul className="divide-y divide-[#eceeef] border-t border-[#eceeef] bg-[#f9fafb]">
          {item.children.map((anak, index) => (
            <li key={anak.id} className="flex flex-wrap items-center gap-2 py-2 pl-6 pr-3 sm:pl-12">
              <span className="text-[#9ca3af]" aria-hidden="true">
                ↳
              </span>
              <NamaMenu key={anak.label} nilai={anak.label} onSimpan={(label) => aksi.ubah(anak.id, label, "", anak.path ?? "")} />
              <InfoTujuan path={anak.path} aksi={aksi} />
              <PilihLetak
                label={anak.label}
                indukSekarang={item.id}
                pilihanInduk={aksi.pilihanInduk}
                punyaSubmenu={false}
                pending={pending}
                onPindah={(parentId) => aksi.pindahInduk(anak.id, anak.label, parentId)}
              />
              <button
                type="button"
                aria-label={`Naikkan ${anak.label}`}
                disabled={index === 0 || pending}
                onClick={() => aksi.geser(anak.id, "up")}
                className={tombolKecil}
              >
                ↑
              </button>
              <button
                type="button"
                aria-label={`Turunkan ${anak.label}`}
                disabled={index === item.children.length - 1 || pending}
                onClick={() => aksi.geser(anak.id, "down")}
                className={tombolKecil}
              >
                ↓
              </button>
              <button
                type="button"
                title="Lepas dari sidebar (halamannya tetap ada)"
                aria-label={`Lepas ${anak.label} dari sidebar`}
                disabled={pending}
                onClick={() => aksi.lepas(anak.id, anak.label, false)}
                className="rounded px-2 py-1 font-inter text-xs text-[#6b7280] hover:bg-[#fef2f2] hover:text-[#dc2626]"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="rounded-b-xl border-t border-[#eceeef] px-4 py-2 sm:pl-12">
        <button
          type="button"
          disabled={pending}
          onClick={() => aksi.tambahHalaman(item.id)}
          className="flex items-center gap-1.5 font-inter text-xs font-semibold text-[#006b44] hover:underline disabled:opacity-50"
        >
          <PlusCircleIcon className="size-3.5" />
          Buat halaman baru di “{item.label}”
        </button>
      </div>
    </section>
  );
}
