"use client";

import Link from "next/link";
import { ChevronDownIcon, ChevronRightIcon } from "@/components/shared/LineIcons";
import { KATEGORI_BANTUAN, TOPIK_BANTUAN, type Peran, type TopikBantuan } from "@/lib/bantuan/topik";
import { normalTeks } from "@/lib/teks";
import { Bagian, KolomCari, PesanKosong } from "./bagian";

function cocok(topik: TopikBantuan, kata: string[]) {
  const teks = normalTeks([topik.judul, topik.ringkas, ...(topik.isi ?? []), ...(topik.langkah ?? []), topik.tips ?? "", topik.kategori].join(" "));
  return kata.every((bagian) => teks.includes(bagian));
}

/** Satu topik tanya-jawab yang bisa dibuka-tutup. */
export function Topik({
  topik,
  peran,
  terbuka,
  onToggle,
  onTautan,
}: {
  topik: TopikBantuan;
  peran: Peran;
  terbuka: boolean;
  onToggle: () => void;
  onTautan: () => void;
}) {
  const boleh = !topik.peran || topik.peran.includes(peran);
  return (
    <li id={`bantuan-${topik.id}`} className="scroll-mt-4 border-t border-[#eceeef] first:border-t-0">
      <button type="button" onClick={onToggle} aria-expanded={terbuka} className="flex w-full items-start gap-2.5 px-4 py-3 text-left hover:bg-[#f8f9fa]">
        <ChevronDownIcon className={`mt-0.5 size-4 shrink-0 text-[#404943] transition-transform ${terbuka ? "" : "-rotate-90"}`} />
        <span className="flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-inter text-sm font-semibold text-[#191c1d]">{topik.judul}</span>
            {boleh ? null : (
              <span className="rounded-full bg-[#dbe5fb] px-2 py-0.5 font-inter text-[10px] font-bold uppercase text-[#1e3a8a]">
                Khusus {topik.peran?.includes("EDITOR") ? "Superadmin & Editor" : "Superadmin"}
              </span>
            )}
          </span>
          <span className="block pt-0.5 font-inter text-xs leading-5 text-[#6b7280]">{topik.ringkas}</span>
        </span>
      </button>
      {terbuka ? (
        <div className="flex flex-col gap-2.5 pb-4 pl-11 pr-4 font-inter text-sm leading-6 text-[#404943]">
          {topik.langkah ? (
            <ol className="flex list-decimal flex-col gap-1.5 pl-5">
              {topik.langkah.map((langkah) => (
                <li key={langkah}>{langkah}</li>
              ))}
            </ol>
          ) : null}
          {topik.isi?.map((paragraf) => (
            <p key={paragraf}>{paragraf}</p>
          ))}
          {topik.tips ? <p className="rounded-lg bg-[#f0fdf4] px-3 py-2 text-[#166534]">Tips: {topik.tips}</p> : null}
          {boleh ? null : <p className="text-xs text-[#6b7280]">Hal ini dilakukan oleh Superadmin kampus. Hubungi mereka bila Anda membutuhkannya.</p>}
          {topik.tautan && boleh ? (
            <Link href={topik.tautan.href} onClick={onTautan} className="flex w-fit items-center gap-1 font-semibold text-[#005032] hover:underline">
              {topik.tautan.label}
              <ChevronRightIcon className="size-4" />
            </Link>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

export function TabTanyaJawab({
  kata,
  onKata,
  peran,
  terbuka,
  onToggle,
  onTautan,
}: {
  kata: string;
  onKata: (kata: string) => void;
  peran: Peran;
  terbuka: Set<string>;
  onToggle: (id: string) => void;
  onTautan: () => void;
}) {
  const kunci = normalTeks(kata).split(/\s+/).filter(Boolean);
  const hasil = TOPIK_BANTUAN.filter((topik) => cocok(topik, kunci));
  const perKategori = KATEGORI_BANTUAN.map((nama) => ({ nama, topik: hasil.filter((topik) => topik.kategori === nama) })).filter((grup) => grup.topik.length);

  return (
    <div className="flex flex-col gap-4">
      <KolomCari nilai={kata} onNilai={onKata} placeholder="Cari, mis. feeder, excel, kata sandi…" label="Cari panduan" />
      {perKategori.map((grup) => (
        <Bagian key={grup.nama} judul={grup.nama}>
          <ul className="overflow-hidden rounded-xl border border-[#e5e7eb]">
            {grup.topik.map((topik) => (
              <Topik
                key={topik.id}
                topik={topik}
                peran={peran}
                terbuka={terbuka.has(topik.id) || kunci.length > 0}
                onToggle={() => onToggle(topik.id)}
                onTautan={onTautan}
              />
            ))}
          </ul>
        </Bagian>
      ))}
      {hasil.length ? null : <PesanKosong>Tidak ada panduan yang cocok dengan &quot;{kata}&quot;.</PesanKosong>}
    </div>
  );
}
