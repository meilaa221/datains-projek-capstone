"use client";

import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import type { Adegan, ElemenAdegan } from "@/lib/bantuan/adegan-tipe";

// Layar tiruan panel admin untuk video tutorial: sidebar, bilah atas, elemen halaman, modal, dan kursor.
// Ukuran tetap LEBAR × TINGGI lalu diskalakan oleh pemutar, sehingga posisi kursor selalu tepat.

export const LEBAR = 720;
export const TINGGI = 405;
export const T_GERAK = 600;
export const MS_PER_HURUF = 65;

const MENU_SIDEBAR = [
  "Beranda",
  "Sumber Data",
  "Dataset",
  "Pembuat Grafik",
  "Asisten Datains",
  "Halaman & Menu",
  "Pengguna",
  "Pengaturan",
  "Log Aktivitas",
];

export type Fase = { sorot: string | undefined; gerak: boolean; tiba: boolean; klik: boolean; hasil: boolean; huruf: number; ketik: string | undefined };

function Sorotan({ id, fase, children, className = "" }: { id?: string; fase: Fase; children: ReactNode; className?: string }) {
  const aktif = id !== undefined && id === fase.sorot;
  return (
    <div
      data-id={id}
      className={`${className} transition-all duration-300 ${aktif && fase.tiba ? "relative z-[1] ring-2 ring-[#f59e0b] ring-offset-1" : ""} ${aktif && fase.klik ? "scale-[0.97]" : ""}`}
    >
      {children}
    </div>
  );
}

const garis = (lebar: string, warna = "bg-[#e5e7eb]") => <span className={`block h-1.5 rounded-full ${warna}`} style={{ width: lebar }} />;

function Tombol({ teks, gaya = "utama" }: { teks: string; gaya?: "utama" | "garis" | "bahaya" | "ikon" }) {
  if (gaya === "ikon")
    return (
      <span className="inline-flex size-[22px] items-center justify-center rounded-md border border-[#d1d5db] bg-white text-[10px] text-[#404943]">{teks}</span>
    );
  const kelas =
    gaya === "utama" ? "bg-[#003421] text-white" : gaya === "bahaya" ? "bg-[#dc2626] text-white" : "border border-[#003421] bg-white text-[#003421]";
  return <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-[10px] font-semibold ${kelas}`}>{teks}</span>;
}

function Grafik({ bentuk }: { bentuk: "batang" | "donut" | "garis" | "angka" }) {
  if (bentuk === "angka")
    return (
      <div className="flex flex-col gap-0.5">
        <span className="text-[20px] font-bold leading-6 text-[#003421]">12.480</span>
        <span className="text-[9px] text-[#16a34a]">▲ 4,2% dari tahun lalu</span>
      </div>
    );
  if (bentuk === "donut")
    return (
      <svg viewBox="0 0 42 42" className="mx-auto h-[86px] w-[86px]">
        <circle cx="21" cy="21" r="15.9" fill="none" stroke="#e5e7eb" strokeWidth="6" />
        <circle cx="21" cy="21" r="15.9" fill="none" stroke="#003421" strokeWidth="6" strokeDasharray="45 55" strokeDashoffset="25" />
        <circle cx="21" cy="21" r="15.9" fill="none" stroke="#16a34a" strokeWidth="6" strokeDasharray="30 70" strokeDashoffset="80" />
        <circle cx="21" cy="21" r="15.9" fill="none" stroke="#86efac" strokeWidth="6" strokeDasharray="25 75" strokeDashoffset="50" />
      </svg>
    );
  if (bentuk === "garis")
    return (
      <svg viewBox="0 0 120 50" className="h-[86px] w-full">
        <polyline points="0,40 20,34 40,36 60,22 80,26 100,12 120,8" fill="none" stroke="#003421" strokeWidth="2" />
        <polyline points="0,45 20,42 40,40 60,36 80,33 100,30 120,24" fill="none" stroke="#86efac" strokeWidth="2" />
      </svg>
    );
  return (
    <div className="flex h-[86px] items-end gap-1.5">
      {[55, 80, 40, 95, 65, 72].map((tinggi, index) => (
        <span key={index} className="flex-1 rounded-t bg-[#003421]" style={{ height: `${tinggi}%`, opacity: 0.55 + index * 0.08 }} />
      ))}
    </div>
  );
}

function Elemen({ el, fase }: { el: ElemenAdegan; fase: Fase }) {
  switch (el.jenis) {
    case "judul":
      return (
        <div className="flex flex-col gap-1 rounded-lg border border-[#e5e7eb] bg-white px-3 py-2">
          <span className="text-[13px] font-bold text-[#191c1d]">{el.teks}</span>
          {el.sub ? <span className="text-[9px] text-[#6b7280]">{el.sub}</span> : garis("55%")}
        </div>
      );
    case "kartu":
      return (
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${el.isi.length}, minmax(0, 1fr))` }}>
          {el.isi.map((label, index) => (
            <Sorotan key={label} id={el.id ? `${el.id}.${index}` : undefined} fase={fase} className="rounded-lg border border-[#e5e7eb] bg-white px-2.5 py-2">
              <span className="block truncate text-[8.5px] text-[#6b7280]">{label}</span>
              <span className="block text-[15px] font-bold text-[#003421]">{[12, 48, 7, 9][index % 4]}</span>
            </Sorotan>
          ))}
        </div>
      );
    case "tombol":
      return (
        <div className={`flex gap-2 ${el.kanan ? "justify-end" : ""}`}>
          {el.tombol.map((tombol) => (
            <Sorotan key={tombol.teks} id={tombol.id} fase={fase} className="rounded-md">
              <Tombol teks={tombol.teks} gaya={tombol.gaya} />
            </Sorotan>
          ))}
        </div>
      );
    case "tabel":
      return (
        <div className="rounded-lg border border-[#e5e7eb] bg-white">
          <Sorotan id={el.id ? `${el.id}.kepala` : undefined} fase={fase} className="rounded-t-lg">
            <div
              className="grid gap-2 border-b border-[#e5e7eb] bg-[#f8f9fa] px-2.5 py-1.5"
              style={{ gridTemplateColumns: `repeat(${el.kolom.length}, minmax(0,1fr))${el.aksi ? " 46px" : ""}` }}
            >
              {el.kolom.map((kolom) => (
                <span key={kolom} className="truncate text-[8.5px] font-bold uppercase text-[#404943]">
                  {kolom}
                </span>
              ))}
              {el.aksi ? <span /> : null}
            </div>
          </Sorotan>
          {Array.from({ length: el.baris }, (_, baris) => (
            <Sorotan key={baris} id={el.id ? `${el.id}.${baris}` : undefined} fase={fase}>
              <div
                className="grid items-center gap-2 border-b border-[#f1f5f9] px-2.5 py-[7px] last:border-0"
                style={{ gridTemplateColumns: `repeat(${el.kolom.length}, minmax(0,1fr))${el.aksi ? " 46px" : ""}` }}
              >
                {el.kolom.map((kolom, kolomKe) =>
                  el.isi?.[baris]?.[kolomKe] ? (
                    <span key={kolom} className={`truncate text-[9px] ${kolomKe === 0 ? "font-semibold text-[#191c1d]" : "text-[#404943]"}`}>
                      {el.isi[baris][kolomKe]}
                    </span>
                  ) : (
                    <span key={kolom}>{garis(`${45 + ((baris * 17 + kolomKe * 23) % 45)}%`, kolomKe === 0 ? "bg-[#cbd5e1]" : "bg-[#e5e7eb]")}</span>
                  ),
                )}
                {el.aksi ? (
                  <span className="flex justify-end gap-1">
                    <Sorotan id={el.id ? `${el.id}.${baris}.aksi` : undefined} fase={fase} className="rounded">
                      <span className="block size-3.5 rounded bg-[#d1fae5]" />
                    </Sorotan>
                    <span className="block size-3.5 rounded bg-[#e5e7eb]" />
                  </span>
                ) : null}
              </div>
            </Sorotan>
          ))}
        </div>
      );
    case "isian": {
      const aktif = el.id !== undefined && el.id === fase.sorot && fase.ketik !== undefined;
      const teks = aktif ? fase.ketik!.slice(0, fase.huruf) : (el.nilai ?? "");
      return (
        <div className="flex flex-col gap-1">
          <span className="text-[9px] font-semibold text-[#404943]">{el.label}</span>
          <Sorotan id={el.id} fase={fase} className="rounded-md">
            <div
              className={`flex h-[24px] items-center rounded-md border bg-white px-2 text-[10px] ${aktif && fase.klik ? "border-[#005032]" : "border-[#d1d5db]"}`}
            >
              <span className={el.pilihan ? "flex-1 truncate" : "truncate"}>{teks || <span className="text-[#9ca3af]">{el.contoh ?? ""}</span>}</span>
              {aktif && fase.tiba && !el.pilihan ? <span className="ml-px h-3 w-px animate-pulse bg-[#191c1d]" /> : null}
              {el.pilihan ? <span className="text-[8px] text-[#6b7280]">▼</span> : null}
            </div>
          </Sorotan>
        </div>
      );
    }
    case "pilihan":
      return (
        <div className="flex flex-col gap-1">
          {el.label ? <span className="text-[9px] font-semibold text-[#404943]">{el.label}</span> : null}
          <div className="flex flex-wrap gap-1.5">
            {el.opsi.map((opsi, index) => {
              const id = el.id ? `${el.id}.${index}` : undefined;
              const dipilih = index === el.pilih || (id === fase.sorot && fase.hasil);
              return (
                <Sorotan key={opsi} id={id} fase={fase} className="rounded-md">
                  <span
                    className={`inline-block rounded-md border px-2 py-1 text-[9px] ${dipilih ? "border-[#16a34a] bg-[#f0fdf4] font-semibold text-[#003421]" : "border-[#e5e7eb] bg-white text-[#404943]"}`}
                  >
                    {opsi}
                  </span>
                </Sorotan>
              );
            })}
          </div>
        </div>
      );
    case "grafik":
      return (
        <Sorotan id={el.id} fase={fase} className="rounded-lg border border-[#e5e7eb] bg-white p-2.5">
          {el.judul ? <span className="mb-1.5 block text-[9.5px] font-bold text-[#191c1d]">{el.judul}</span> : null}
          <Grafik bentuk={el.bentuk} />
        </Sorotan>
      );
    case "chat":
      return (
        <Sorotan id={el.id} fase={fase} className="flex flex-col gap-2 rounded-lg border border-[#e5e7eb] bg-white p-2.5">
          <span className="self-end rounded-xl rounded-br-sm bg-[#003421] px-2.5 py-1.5 text-[9.5px] text-white">{el.tanya}</span>
          {fase.hasil || !el.idKirim ? (
            <div className="flex max-w-[80%] flex-col gap-1.5 rounded-xl rounded-bl-sm bg-[#f0fdf4] px-2.5 py-2">
              <span className="text-[9.5px] text-[#14532d]">{el.jawab}</span>
              <div className="rounded-md bg-white p-1.5">
                <Grafik bentuk={el.bentuk ?? "batang"} />
              </div>
            </div>
          ) : (
            <span className="flex gap-1 px-1">
              <span className="size-1.5 animate-bounce rounded-full bg-[#9ca3af]" />
              <span className="size-1.5 animate-bounce rounded-full bg-[#9ca3af] [animation-delay:150ms]" />
              <span className="size-1.5 animate-bounce rounded-full bg-[#9ca3af] [animation-delay:300ms]" />
            </span>
          )}
        </Sorotan>
      );
    case "teks":
      return (
        <Sorotan id={el.id} fase={fase} className="rounded-lg bg-[#f8f9fa] px-2.5 py-1.5">
          <span className="text-[9.5px] text-[#404943]">{el.teks}</span>
        </Sorotan>
      );
    case "editor-halaman":
      return (
        <div className="grid grid-cols-[110px_1fr] gap-2">
          <div className="flex flex-col gap-1 rounded-lg border border-[#e5e7eb] bg-white p-1.5">
            <span className="px-1 text-[8px] font-bold uppercase text-[#6b7280]">Galeri blok</span>
            {el.galeri.map((nama, index) => (
              <Sorotan key={nama} id={`galeri.${index}`} fase={fase} className="rounded">
                <span className="block rounded border border-[#e5e7eb] px-1.5 py-1 text-[9px] text-[#404943]">{nama}</span>
              </Sorotan>
            ))}
          </div>
          <div className="grid grid-cols-2 content-start gap-1.5 rounded-lg border-2 border-dashed border-[#d1d5db] bg-[#f8f9fa] p-1.5">
            {el.kanvas.map((nama, index) => (
              <Sorotan
                key={`${nama}-${index}`}
                id={`kanvas.${index}`}
                fase={fase}
                className={`rounded-md bg-white p-1.5 ${nama.startsWith("Judul") ? "col-span-2" : ""}`}
              >
                <span className="block text-[8.5px] font-semibold text-[#191c1d]">{nama}</span>
                {nama.startsWith("Grafik") ? <Grafik bentuk="batang" /> : nama.startsWith("Kartu") ? <Grafik bentuk="angka" /> : garis("70%")}
              </Sorotan>
            ))}
            {el.tambahSetelahKlik && fase.hasil ? (
              <div className="animate-[muncul_400ms_ease-out] rounded-md bg-white p-1.5 ring-2 ring-[#16a34a]">
                <span className="block text-[8.5px] font-semibold text-[#191c1d]">{el.tambahSetelahKlik}</span>
                <Grafik bentuk="batang" />
              </div>
            ) : null}
          </div>
        </div>
      );
    case "menu":
      return (
        <div className="flex flex-col gap-1.5">
          {el.item.map((item, index) => (
            <Sorotan key={item.teks} id={`menu.${index}`} fase={fase} className="rounded-lg border border-[#e5e7eb] bg-white">
              <div className="flex items-center gap-2 px-2 py-1.5">
                <span className="size-4 rounded bg-[#064e3b]" />
                <span className="flex-1 text-[10px] font-semibold">{item.teks}</span>
                <span className="w-[40%] rounded border border-[#e5e7eb] px-1.5 py-0.5 text-[8.5px] text-[#6b7280]">{item.halaman ?? "Pilih halaman…"}</span>
                <span className="text-[9px] text-[#9ca3af]">↑ ↓</span>
              </div>
              {item.sub?.map((sub) => (
                <div key={sub} className="flex items-center gap-2 border-t border-[#f1f5f9] bg-[#f9fafb] py-1 pl-8 pr-2 text-[9px] text-[#404943]">
                  ↳ {sub}
                </div>
              ))}
            </Sorotan>
          ))}
        </div>
      );
    case "peringatan":
      return (
        <Sorotan id={el.id} fase={fase} className="flex items-center gap-2 rounded-lg border border-[#fcd34d] bg-[#fffbeb] px-2.5 py-1.5">
          <span className="flex-1 text-[9.5px] text-[#92400e]">{el.teks}</span>
          {el.tombol ? <Tombol teks={el.tombol} gaya="garis" /> : null}
        </Sorotan>
      );
    case "kolom":
      return (
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-2">
            {el.kiri.map((anak, index) => (
              <Elemen key={index} el={anak} fase={fase} />
            ))}
          </div>
          <div className="flex flex-col gap-2">
            {el.kanan.map((anak, index) => (
              <Elemen key={index} el={anak} fase={fase} />
            ))}
          </div>
        </div>
      );
  }
}

/** Jumlahkan offsetLeft/Top sampai wadah layar (tidak terpengaruh transform skala). */
function posisiDi(el: HTMLElement, wadah: HTMLElement) {
  let x = el.offsetWidth / 2;
  let y = el.offsetHeight / 2;
  let node: HTMLElement | null = el;
  while (node && node !== wadah) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

export function Layar({ adegan, fase }: { adegan: Adegan; fase: Fase }) {
  const wadah = useRef<HTMLDivElement>(null);
  const [kursor, setKursor] = useState({ x: LEBAR * 0.62, y: TINGGI * 0.92 });

  useLayoutEffect(() => {
    if (!fase.gerak || !wadah.current || !adegan.sorot) return;
    const target = wadah.current.querySelector<HTMLElement>(`[data-id="${CSS.escape(adegan.sorot)}"]`);
    if (target) setKursor(posisiDi(target, wadah.current));
  }, [adegan, adegan.sorot, fase.gerak]);

  const tampilModal = adegan.modal && (!adegan.modal.setelahKlik || fase.hasil);

  return (
    <div ref={wadah} className="relative flex h-full w-full overflow-hidden bg-[#f3f4f6] font-inter text-[#191c1d]">
      <div className="flex w-[128px] shrink-0 flex-col gap-0.5 bg-[#003421] px-1.5 py-2.5">
        <span className="mb-2 px-1.5 text-[10px] font-bold text-white">Panel Admin</span>
        {(adegan.sidebar ?? MENU_SIDEBAR).map((menu) => (
          <Sorotan key={menu} id={`sidebar.${menu}`} fase={fase} className="rounded">
            <span
              className={`block truncate rounded border-l-2 px-1.5 py-[5px] text-[9px] ${
                menu === adegan.menu ? "border-[#5fe3a1] bg-white/15 font-semibold text-white" : "border-transparent text-white/65"
              }`}
            >
              {menu}
            </span>
          </Sorotan>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-[30px] shrink-0 items-center gap-2 border-b border-[#e5e7eb] bg-white px-3">
          <span className="text-[9px] text-[#6b7280]">{adegan.menu}</span>
          <span className="ml-auto h-[16px] w-[120px] rounded-full bg-[#f3f4f6]" />
          <span className="rounded-full bg-[#f0fdf4] px-2 py-0.5 text-[8.5px] font-semibold text-[#003421]">? Bantuan</span>
        </div>
        <div className="flex flex-1 flex-col gap-2 overflow-hidden p-3">
          {adegan.isi.map((el, index) => (
            <Elemen key={index} el={el} fase={fase} />
          ))}
        </div>
      </div>

      {tampilModal && adegan.modal ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black/35 animate-[muncul_300ms_ease-out]">
          <div className="flex w-[330px] flex-col gap-2 rounded-xl bg-white p-3.5 shadow-xl">
            <span className="text-[12px] font-bold">{adegan.modal.judul}</span>
            {adegan.modal.isi.map((el, index) => (
              <Elemen key={index} el={el} fase={fase} />
            ))}
          </div>
        </div>
      ) : null}

      {adegan.sorot ? (
        <div
          className="pointer-events-none absolute z-10 transition-[left,top] duration-[900ms] ease-in-out motion-reduce:transition-none"
          style={{ left: kursor.x, top: kursor.y }}
        >
          {fase.klik ? <span className="absolute -left-3 -top-3 size-6 animate-ping rounded-full bg-[#f59e0b]/60" /> : null}
          <svg viewBox="0 0 24 24" className={`size-[22px] drop-shadow transition-transform ${fase.klik ? "scale-90" : ""}`}>
            <path d="M4 2l15 11-6.5 1.2L16 21l-3 1.3-3.5-6.8L4 19z" fill="#111827" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </div>
      ) : null}
    </div>
  );
}
