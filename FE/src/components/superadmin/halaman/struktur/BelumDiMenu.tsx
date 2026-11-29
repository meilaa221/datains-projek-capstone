"use client";

import { useState } from "react";
import { DocumentIcon, PlusCircleIcon } from "@/components/shared/LineIcons";
import type { MenuNode } from "@/lib/menu-shared";
import { AksiHalaman } from "./AksiHalaman";
import type { InfoHalaman as Halaman } from "./GrupMenu";

const kelasPilihan =
  "w-auto rounded-lg border border-[#d1d5db] bg-white px-3 py-1.5 font-inter text-xs text-[#191c1d] focus:border-[#005032] focus:outline-none focus:ring-2 focus:ring-[#005032]/15";

/** Urutan alami: "iku-2" sebelum "iku-10". */
const urutAlami = (a: Halaman, b: Halaman) => a.path.localeCompare(b.path, "id", { numeric: true });

/** "/indikator-kinerja-utama/iku-1" → "/indikator-kinerja-utama". */
const alamatInduk = (path: string) => path.slice(0, path.lastIndexOf("/")) || "/";

/**
 * Halaman detail: alamatnya berada di bawah halaman lain yang ada, mis. /indikator-kinerja-utama/iku-1 di bawah
 * /indikator-kinerja-utama. Halaman seperti ini dibuka dari tombol "Detail" di halaman induknya, jadi tidak perlu
 * masuk sidebar (bila dimasukkan, sidebar jadi sangat panjang).
 */
export const halamanDetail = (path: string, semuaAlamat: Set<string>) => {
  const induk = alamatInduk(path);
  return induk !== "/" && semuaAlamat.has(induk);
};

/**
 * Saran letak dari alamat halaman: di dalam menu utama yang alamatnya (atau alamat halaman di dalamnya)
 * diawali bagian pertama yang sama, mis. /mahasiswa/beasiswa → di dalam "Mahasiswa". Bila tidak ada yang cocok,
 * disarankan menjadi menu utama.
 */
export function saranInduk(page: Halaman, menu: MenuNode[]): string {
  const bagian = page.path.split("/")[1];
  if (!bagian) return "";
  const awalan = `/${bagian}`;
  const cocok = (path: string | null) => !!path && (path === awalan || path.startsWith(`${awalan}/`));
  return menu.find((item) => cocok(item.path) || item.children.some((child) => cocok(child.path)))?.id ?? "";
}

function BarisHalaman({
  page,
  menu,
  nilai,
  onPilih,
  pending,
  onPasang,
  onUbah,
  onHapus,
}: {
  page: Halaman;
  menu: MenuNode[];
  nilai: string;
  onPilih: (nilai: string) => void;
  pending: boolean;
  onPasang: () => void;
  onUbah: () => void;
  onHapus: () => void;
}) {
  const saran = nilai !== "" && nilai === saranInduk(page, menu);
  return (
    <li className="flex flex-wrap items-center gap-3 px-5 py-3">
      <DocumentIcon className="size-4 shrink-0 text-[#6b7280]" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-inter text-sm font-semibold text-[#191c1d]">{page.judul}</p>
        <p className="truncate font-mono text-xs text-[#6b7280]">{page.path}</p>
      </div>
      <select aria-label={`Letak ${page.judul} di sidebar`} value={nilai} onChange={(event) => onPilih(event.target.value)} className={kelasPilihan}>
        <option value="">Jadi menu utama</option>
        {menu.map((item) => (
          <option key={item.id} value={item.id}>
            Di dalam “{item.label}”
          </option>
        ))}
      </select>
      {saran ? <span className="rounded-full bg-[#e3f5ec] px-2 py-0.5 font-inter text-[10px] font-bold uppercase text-[#005032]">Saran</span> : null}
      <button
        type="button"
        disabled={pending}
        onClick={onPasang}
        className="flex items-center gap-1.5 rounded-lg border border-[#003421] px-3 py-1.5 font-inter text-xs font-semibold text-[#003421] hover:bg-[#f0fdf4] disabled:opacity-50"
      >
        <PlusCircleIcon className="size-3.5" />
        Pasang
      </button>
      <AksiHalaman judul={page.judul} disabled={pending} onUbah={onUbah} onHapus={onHapus} />
    </li>
  );
}

/**
 * Halaman yang belum ada di sidebar. Halaman biasa ditampilkan sebagai peringatan dengan saran letak;
 * halaman detail dikumpulkan terpisah (terlipat) karena memang cukup dibuka dari halaman induknya.
 */
export function BelumDiMenu({
  halaman,
  semuaAlamat,
  menu,
  pending,
  onTambah,
  onTambahSemua,
  onUbah,
  onHapus,
}: {
  halaman: Halaman[];
  /** Alamat semua halaman, untuk mengenali halaman detail. */
  semuaAlamat: Set<string>;
  menu: MenuNode[];
  pending: boolean;
  onTambah: (page: Halaman, parentId: string | null) => void;
  /** Memasang banyak halaman sekaligus, berurutan. */
  onTambahSemua: (daftar: { page: Halaman; parentId: string | null }[]) => void;
  onUbah: (page: Halaman) => void;
  onHapus: (page: Halaman) => void;
}) {
  const [pilihan, setPilihan] = useState<Record<string, string>>({});
  const urut = [...halaman].sort(urutAlami);
  const biasa = urut.filter((page) => !halamanDetail(page.path, semuaAlamat));
  const detail = urut.filter((page) => halamanDetail(page.path, semuaAlamat));
  const letak = (page: Halaman) => pilihan[page.path] ?? saranInduk(page, menu);
  const baris = (page: Halaman) => (
    <BarisHalaman
      key={page.path}
      page={page}
      menu={menu}
      nilai={letak(page)}
      onPilih={(nilai) => setPilihan((lama) => ({ ...lama, [page.path]: nilai }))}
      pending={pending}
      onPasang={() => onTambah(page, letak(page) || null)}
      onUbah={() => onUbah(page)}
      onHapus={() => onHapus(page)}
    />
  );

  return (
    <>
      {biasa.length ? (
        <section className="overflow-hidden rounded-xl border border-[#fcd34d] bg-white">
          <div className="flex flex-wrap items-start gap-3 border-b border-[#fde68a] bg-[#fffbeb] px-5 py-3">
            <div className="min-w-0 flex-1">
              <h2 className="font-inter text-sm font-bold text-[#92400e]">{biasa.length} halaman belum ada di sidebar</h2>
              <p className="font-inter text-xs leading-5 text-[#a16207]">
                Pengunjung belum bisa membuka halaman ini dari sidebar. Letaknya sudah disarankan dari alamat halaman; ubah bila perlu, lalu klik Pasang.
              </p>
            </div>
            <button
              type="button"
              disabled={pending}
              onClick={() => onTambahSemua(biasa.map((page) => ({ page, parentId: letak(page) || null })))}
              className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#003421] px-3 py-2 font-inter text-xs font-semibold text-white hover:bg-[#004d33] disabled:opacity-50"
            >
              <PlusCircleIcon className="size-3.5" />
              Pasang {biasa.length} halaman sesuai saran
            </button>
          </div>
          <ul className="divide-y divide-[#eceeef]">{biasa.map(baris)}</ul>
        </section>
      ) : null}

      {detail.length ? (
        <details className="rounded-xl border border-[#e5e7eb] bg-white">
          <summary className="cursor-pointer px-5 py-3 font-inter text-sm text-[#404943]">
            <b>{detail.length} halaman detail</b> tidak dipasang di sidebar (mis. {detail[0].judul}). Halaman ini dibuka dari tombol Detail di halaman induknya.
          </summary>
          <p className="border-t border-[#eceeef] px-5 py-2 font-inter text-xs text-[#6b7280]">
            Tidak perlu dipasang: bila semuanya masuk sidebar, sidebar menjadi sangat panjang dan menu lain tertutup. Pasang hanya bila memang perlu.
          </p>
          <ul className="divide-y divide-[#eceeef] border-t border-[#eceeef]">{detail.map(baris)}</ul>
        </details>
      ) : null}
    </>
  );
}
