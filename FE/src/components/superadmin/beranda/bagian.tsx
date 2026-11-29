import Link from "next/link";
import type { ReactNode } from "react";
import { CheckCircleIcon, ChevronRightIcon } from "@/components/shared/LineIcons";
import { TautanBantuan } from "@/components/superadmin/bantuan/TautanBantuan";
import type { AktivitasRingkas } from "./data";

// Bagian-bagian Beranda panel admin yang dipakai Superadmin & Editor.

export function StatCard({
  icon,
  badge,
  label,
  value,
  unit,
  footer,
  bgClassName,
  watermark,
}: {
  icon: ReactNode;
  badge?: ReactNode;
  label: string;
  value: string;
  unit: string;
  footer: string;
  bgClassName: string;
  watermark: ReactNode;
}) {
  return (
    <div className={`relative flex flex-col overflow-hidden rounded-2xl p-4 text-white ${bgClassName}`}>
      <div className="pointer-events-none absolute -bottom-6 -right-6 text-white/[0.07]">{watermark}</div>
      <div className="relative flex items-start justify-between">
        <span className="flex size-12 items-center justify-center rounded-lg border border-white/20 bg-white/10">{icon}</span>
        {badge}
      </div>
      <p className="relative pt-9 font-inter text-sm leading-5 text-white/85">{label}</p>
      <p className="relative font-inter text-[40px] font-bold leading-[48px]">
        {value}
        <span className="pl-3 text-lg font-normal text-white/60">{unit}</span>
      </p>
      <p className="relative flex items-start gap-2 pt-3 font-inter text-xs leading-[18px] text-white/85">
        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#6ee7b7]" />
        {footer}
      </p>
    </div>
  );
}

/** Checklist langkah awal untuk kampus yang baru memasang Datains (pengganti wizard setup). */
export function PanduanMemulai({ langkah }: { langkah: { judul: string; keterangan: string; href: string; selesai: boolean }[] }) {
  const selesai = langkah.filter((item) => item.selesai).length;
  if (selesai === langkah.length) return null;
  return (
    <section className="rounded-2xl border border-[#bbf7d0] bg-[#f0fdf4] px-8 py-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-inter text-lg font-bold text-[#003421]">Panduan Memulai</h2>
          <p className="font-inter text-sm text-[#404943]">
            Selesaikan langkah berikut agar dashboard kampus siap dipakai pimpinan. <TautanBantuan topik="langkah-awal" label="Panduan lengkap" />
          </p>
        </div>
        <p className="font-inter text-sm font-semibold text-[#006b44]">
          {selesai} dari {langkah.length} langkah selesai
        </p>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
        <div className="h-full rounded-full bg-[#16a34a]" style={{ width: `${(selesai / langkah.length) * 100}%` }} />
      </div>
      <ol className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {langkah.map((item, index) => (
          <li key={item.judul}>
            <Link
              href={item.href}
              className={`flex h-full items-start gap-3 rounded-xl border bg-white px-4 py-3 hover:border-[#16a34a] ${
                item.selesai ? "border-[#bbf7d0]" : "border-[#d1d5db]"
              }`}
            >
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-full font-inter text-xs font-bold ${
                  item.selesai ? "bg-[#16a34a] text-white" : "bg-[#eceeef] text-[#404943]"
                }`}
              >
                {item.selesai ? <CheckCircleIcon className="size-4" /> : index + 1}
              </span>
              <span className="flex-1">
                <span className={`block font-inter text-sm font-semibold ${item.selesai ? "text-[#6b7280] line-through" : "text-[#191c1d]"}`}>
                  {item.judul}
                </span>
                <span className="block font-inter text-xs leading-5 text-[#6b7280]">{item.keterangan}</span>
              </span>
              <ChevronRightIcon className="mt-1 size-4 shrink-0 text-[#9ca3af]" />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

export type Pintasan = { judul: string; keterangan: string; href: string; ikon: ReactNode; luar?: boolean };

/** Pekerjaan yang paling sering dilakukan, sesuai hak akses peran. */
export function PintasanCepat({ daftar }: { daftar: Pintasan[] }) {
  return (
    <section aria-labelledby="judul-pintasan" className="flex flex-col gap-3">
      <h2 id="judul-pintasan" className="font-inter text-sm font-bold uppercase tracking-[0.6px] text-[#446464]">
        Pintasan Cepat
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {daftar.map((item) => {
          const isi = (
            <>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#e3f5ec] text-[#005032]">{item.ikon}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-inter text-sm font-semibold text-[#191c1d]">{item.judul}</span>
                <span className="block font-inter text-xs leading-5 text-[#6b7280]">{item.keterangan}</span>
              </span>
              <ChevronRightIcon className="size-4 shrink-0 text-[#9ca3af] transition-transform group-hover:translate-x-0.5" />
            </>
          );
          const kelas =
            "group flex items-center gap-3 rounded-xl border border-[#d1d5db] bg-white px-4 py-3 transition-colors hover:border-[#16a34a] hover:bg-[#f9fefb]";
          return item.luar ? (
            <a key={item.href} href={item.href} target="_blank" rel="noreferrer" className={kelas}>
              {isi}
            </a>
          ) : (
            <Link key={item.href} href={item.href} className={kelas}>
              {isi}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

const waktuLog = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function AktivitasTerbaru({ daftar }: { daftar: AktivitasRingkas[] }) {
  return (
    <section className="rounded-2xl border border-[#bfc9c1] bg-white">
      <div className="flex items-center justify-between gap-4 px-8 pb-3 pt-6">
        <div>
          <h2 className="font-inter text-lg font-medium leading-7 text-[#191c1d]">Aktivitas Terbaru</h2>
          <p className="font-inter text-sm text-[#404943]">Perubahan dan login terakhir di panel admin.</p>
        </div>
        <Link href="/superadmin/log-aktifitas" className="flex shrink-0 items-center gap-1 font-inter text-sm font-bold text-[#006b44] hover:underline">
          Semua log
          <ChevronRightIcon className="size-4" />
        </Link>
      </div>
      {daftar.length ? (
        <ul className="divide-y divide-[#eceeef] px-8 pb-4">
          {daftar.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
              <span
                className={`size-2 shrink-0 rounded-full ${item.berhasil ? "bg-[#16a34a]" : "bg-[#dc2626]"}`}
                aria-label={item.berhasil ? "Berhasil" : "Gagal"}
              />
              <span className="min-w-0 flex-1 font-inter text-sm text-[#191c1d]">
                <strong className="font-semibold">{item.nama || item.email || "Tamu"}</strong>{" "}
                {item.aktivitas.charAt(0).toLowerCase() + item.aktivitas.slice(1)}
                {item.objek ? <span className="text-[#404943]"> · {item.objek}</span> : null}
              </span>
              <time dateTime={item.waktu} className="font-inter text-xs text-[#6b7280]" suppressHydrationWarning>
                {waktuLog.format(new Date(item.waktu))}
              </time>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-8 pb-8 font-inter text-sm text-[#6b7280]">Belum ada aktivitas tercatat.</p>
      )}
    </section>
  );
}
