import Link from "next/link";
import { AlertIcon, CheckCircleIcon, ChevronLeftIcon, ChevronRightIcon, InfoIcon, ShieldCheckIcon, TrendUpIcon } from "@/components/shared/LineIcons";
import type { BlockPropsMap } from "@/lib/blocks/types";
import { BlockIcon, blockCardClassName, clampPercent, hex, tint } from "./block-utils";

// Sama dengan PageHero, tetapi kotaknya mengikuti tampilan blok.
export function HeroBlock({ props }: { props: BlockPropsMap["hero"] }) {
  return (
    <section className={`${blockCardClassName} flex h-full flex-col gap-2 p-10 drop-shadow-[0px_4px_10px_rgba(0,0,0,0.05)]`}>
      <p className="font-manrope text-sm font-semibold uppercase tracking-[1.4px] text-[#446464]">{props.eyebrow}</p>
      <h1 className="font-noto-serif text-[28px] font-bold leading-[36.4px] text-[#191c1d]">{props.judul}</h1>
      <p className="max-w-3xl pt-2 font-work-sans text-lg leading-[29.25px] text-[#404944]">{props.deskripsi}</p>
    </section>
  );
}

const KOLOM_CLASS: Record<number, string> = { 1: "", 2: "sm:grid-cols-2", 3: "md:grid-cols-3", 4: "sm:grid-cols-2 xl:grid-cols-4" };
const GELAP_GRADASI = [
  "linear-gradient(135deg, #014a31, #01291b)",
  "linear-gradient(135deg, #02593c, #014a31)",
  "linear-gradient(135deg, #04774f, #03643f)",
  "linear-gradient(135deg, #062c1e, #021a11)",
];

export function KartuBlock({ props }: { props: BlockPropsMap["kartu"] }) {
  const gelap = props.gaya === "gelap";
  // Kolom tidak lebih banyak dari jumlah kartu, agar satu kartu tetap memenuhi lebar bloknya;
  // h-full + auto-rows-fr membuat kartu setinggi blok lain di baris yang sama.
  const kolom = Math.max(1, Math.min(Number(props.kolom) || 4, props.items.length));
  return (
    <div className={`grid h-full auto-rows-fr grid-cols-1 gap-5 ${KOLOM_CLASS[kolom]}`}>
      {props.items.map((item, index) => {
        const progres = item.progres === "" ? null : clampPercent(item.progres);
        return (
          <div
            key={`${item.label}-${index}`}
            className={`flex flex-col gap-3 rounded-xl p-6 ${
              gelap ? "text-white" : props.gaya === "biru" ? "border border-[#bfc9c1] bg-[#eff4ff]" : blockCardClassName
            }`}
            style={gelap ? { backgroundImage: GELAP_GRADASI[index % GELAP_GRADASI.length] } : undefined}
          >
            <div className="flex items-start justify-between gap-3">
              {item.ikon ? (
                <span
                  className={`flex size-11 shrink-0 items-center justify-center rounded-full ${gelap ? "border border-white/20 bg-white/10" : ""}`}
                  style={gelap ? undefined : { backgroundColor: tint(item.warna), color: hex(item.warna) }}
                >
                  <BlockIcon ikon={item.ikon} className="size-5" />
                </span>
              ) : (
                <span />
              )}
              {item.badge ? (
                <span
                  className="rounded-full px-2.5 py-1 font-manrope text-[11px] font-bold uppercase tracking-[0.4px]"
                  style={gelap ? { backgroundColor: "rgba(255,255,255,0.12)", color: "#86efac" } : { backgroundColor: tint(item.warna), color: hex(item.warna) }}
                >
                  {item.badge}
                </span>
              ) : null}
            </div>
            <div>
              <p className={`font-manrope text-sm ${gelap ? "text-white/85" : "text-[#3f4942]"}`}>{item.label}</p>
              <p className={`font-manrope text-[32px] font-bold leading-10 ${gelap ? "text-white" : ""}`} style={gelap ? undefined : { color: "#003421" }}>
                {item.nilai}
                {item.satuan ? <span className={`pl-2 text-lg font-normal ${gelap ? "text-white/60" : "text-[#404943]"}`}>{item.satuan}</span> : null}
              </p>
            </div>
            {progres !== null ? (
              <div className={`h-1.5 w-full overflow-hidden rounded-full ${gelap ? "bg-white/15" : "bg-[#eceeef]"}`}>
                <div className="h-full rounded-full" style={{ width: `${progres}%`, backgroundColor: gelap ? "#6ee7b7" : hex(item.warna) }} />
              </div>
            ) : null}
            {item.keterangan ? (
              <p className={`flex items-center gap-1.5 font-manrope text-xs leading-4 ${gelap ? "text-white/85" : "text-[#3f4942]"}`}>
                {item.tren ? (
                  <TrendUpIcon
                    className={`size-3.5 shrink-0 ${item.tren === "turun" ? "-scale-y-100" : ""}`}
                  />
                ) : null}
                {item.keterangan}
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

/** Blok lama yang datanya diketik manual; penggantinya template Daftar Progres di Pembuat Grafik. */
export function DaftarProgresBlock({ props }: { props: BlockPropsMap["daftar-progres"] }) {
  const items = props.items;
  const total = items.reduce((sum, item) => sum + (clampPercent(item.persen) ?? 0), 0);
  return (
    <div className={`${blockCardClassName} flex h-full flex-col gap-6 p-6`}>
      <div>
        <h3 className="font-manrope text-lg font-bold text-[#191c1d]">{props.judul}</h3>
        {props.deskripsi ? <p className="font-manrope text-sm text-[#3f4942]">{props.deskripsi}</p> : null}
      </div>

      {props.gaya === "tumpuk" ? (
        <div className="flex flex-col gap-4">
          <div className="flex h-8 w-full overflow-hidden rounded-full bg-[#f2f4f5]">
            {items.map((item) => (
              <div
                key={item.label}
                className="flex h-full items-center justify-center font-manrope text-[11px] font-bold text-white"
                style={{ width: `${total ? ((clampPercent(item.persen) ?? 0) / total) * 100 : 0}%`, backgroundColor: hex(item.warna) }}
              >
                {item.nilai}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-4">
            {items.map((item) => (
              <span key={item.label} className="flex items-center gap-2 font-manrope text-sm text-[#191c1d]">
                <span className="size-3 rounded-full" style={{ backgroundColor: hex(item.warna) }} />
                {item.label}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {items.map((item) => (
            <li key={item.label} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-3 font-manrope text-sm">
                <span className="font-semibold text-[#191c1d]">{item.label}</span>
                <span className="font-bold" style={{ color: hex(item.warna) }}>
                  {item.nilai}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#eceeef]">
                <div className="h-full rounded-full" style={{ width: `${clampPercent(item.persen) ?? 0}%`, backgroundColor: hex(item.warna) }} />
              </div>
            </li>
          ))}
        </ul>
      )}

      {props.catatan ? (
        <p className="flex gap-3 rounded-lg bg-[#f2f4f5] px-4 py-3 font-manrope text-xs leading-5 text-[#3f4942]">
          <InfoIcon className="mt-0.5 size-4 shrink-0 text-[#005032]" />
          {props.catatan}
        </p>
      ) : null}
    </div>
  );
}

const NADA = {
  info: { bg: "#dce9ff", border: "#a9c0ec", color: "#003421", Icon: InfoIcon },
  sukses: { bg: "#e3efe8", border: "#bbf7d0", color: "#005032", Icon: CheckCircleIcon },
  peringatan: { bg: "#fef3c7", border: "#fde68a", color: "#92400e", Icon: AlertIcon },
};

export function CatatanBlock({ props }: { props: BlockPropsMap["catatan"] }) {
  const nada = NADA[props.nada] ?? NADA.info;
  return (
    <div className="flex h-full items-start gap-4 rounded-lg border px-6 py-5" style={{ backgroundColor: nada.bg, borderColor: nada.border }}>
      <nada.Icon className="mt-0.5 size-5 shrink-0" />
      <div className="font-manrope text-sm leading-6" style={{ color: nada.color }}>
        {props.judul ? <p className="font-bold">{props.judul}</p> : null}
        <p className={props.judul ? "" : "font-semibold"}>{props.teks}</p>
      </div>
    </div>
  );
}

const STATUS = {
  baik: { dot: "#006b44", Icon: CheckCircleIcon, color: "#006b44" },
  peringatan: { dot: "#f59e0b", Icon: AlertIcon, color: "#d97706" },
  bahaya: { dot: "#ba1a1a", Icon: AlertIcon, color: "#ba1a1a" },
};

export function DaftarStatusBlock({ props }: { props: BlockPropsMap["daftar-status"] }) {
  return (
    <div className={`${blockCardClassName} flex h-full flex-col gap-5 p-6`}>
      <h3 className="font-manrope text-lg font-bold text-[#191c1d]">{props.judul}</h3>
      <ul className="flex flex-col gap-3">
        {props.items.map((item) => {
          const status = STATUS[item.status] ?? STATUS.baik;
          return (
            <li key={item.judul} className="flex items-center gap-4 rounded-lg bg-[#f2f4f5] px-5 py-4">
              <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: status.dot }} />
              <div className="flex-1">
                <p className="font-manrope text-base font-semibold text-[#0b1c30]">{item.judul}</p>
                <p className="font-manrope text-sm text-[#404943]">{item.keterangan}</p>
              </div>
              <span style={{ color: status.color }}>
                <status.Icon className="size-5 shrink-0" />
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function NavigasiBlock({ props }: { props: BlockPropsMap["navigasi"] }) {
  return (
    <div className="flex flex-wrap justify-end gap-4">
      {props.kembaliHref ? (
        <Link
          href={props.kembaliHref}
          className="flex items-center gap-2 rounded-lg border border-[#003421] bg-white px-6 py-2.5 font-manrope text-sm font-bold text-[#003421] hover:bg-[#f2f4f5]"
        >
          <ChevronLeftIcon className="size-4" />
          {props.kembaliLabel || "Kembali"}
        </Link>
      ) : null}
      {props.berikutnyaHref ? (
        <Link
          href={props.berikutnyaHref}
          className="flex items-center gap-2 rounded-lg bg-[#003421] px-6 py-2.5 font-manrope text-sm font-bold text-white hover:bg-[#004d33]"
        >
          {props.berikutnyaLabel || "Berikutnya"}
          <ChevronRightIcon className="size-4" />
        </Link>
      ) : null}
    </div>
  );
}

export function SorotanBlock({ props }: { props: BlockPropsMap["sorotan"] }) {
  return (
    <div className={`grid h-full auto-rows-fr grid-cols-1 gap-6 ${props.items.length > 1 ? "md:grid-cols-2" : ""}`}>
      {props.items.map((item) =>
        item.gaya === "gambar" ? (
          <div key={item.judul} className="relative min-h-[240px] overflow-hidden rounded-xl bg-[#0b1c30]">
            {item.gambar ? <img src={item.gambar} alt="" className="absolute inset-0 size-full object-cover" /> : null}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute inset-x-6 bottom-6 text-white">
              <p className="font-manrope text-base font-bold">{item.judul}</p>
              <p className="font-manrope text-sm leading-6 text-white/90">{item.teks}</p>
            </div>
          </div>
        ) : (
          <div
            key={item.judul}
            className={`flex flex-col items-center justify-center gap-3 rounded-xl px-8 py-8 text-center ${
              item.gaya === "gelap" ? "bg-gradient-to-br from-[#064e3b] to-[#065f46]" : "border border-[#003421] bg-[#006b44]"
            }`}
          >
            <ShieldCheckIcon className="size-10 text-[#9df5c3]" />
            <h3 className="font-noto-serif text-[26px] font-bold leading-9 text-[#9df5c3]">{item.judul}</h3>
            <p className="max-w-[440px] font-manrope text-sm leading-6 text-white/90">{item.teks}</p>
          </div>
        ),
      )}
    </div>
  );
}

export function JudulBagianBlock({ props }: { props: BlockPropsMap["judul-bagian"] }) {
  if (props.gaya === "pita") {
    return (
      <div className="rounded-md bg-emerald-100 px-4 py-2.5">
        <h3 className="font-manrope text-sm font-extrabold text-emerald-900">{props.judul}</h3>
        {props.deskripsi ? <p className="font-manrope text-xs text-emerald-800">{props.deskripsi}</p> : null}
      </div>
    );
  }
  return (
    <div>
      <h2 className="font-noto-serif text-xl font-bold text-[#191c1d]">{props.judul}</h2>
      {props.deskripsi ? <p className="font-manrope text-sm text-[#3f4942]">{props.deskripsi}</p> : null}
    </div>
  );
}

// Cincin dekoratif: 12 segmen garis radial, segmen tertentu abu-abu sebagai jeda.
const RING_GRAY = new Set([2, 7, 11]);

export function PredikatBlock({ props }: { props: BlockPropsMap["predikat"] }) {
  const ticks: { angle: number; gray: boolean }[] = [];
  for (let segment = 0; segment < 12; segment++) {
    for (let tick = 0; tick < 9; tick++) ticks.push({ angle: segment * 30 + 3 + tick * 3, gray: RING_GRAY.has(segment) });
  }
  return (
    <div className={`${blockCardClassName} flex h-full flex-col gap-6 p-8`}>
      <div className="flex items-center justify-between">
        <h3 className="font-noto-serif text-lg font-bold tracking-[0.9px] text-[#191c1d]">{props.judul}</h3>
        {props.badge ? (
          <span className="rounded-full bg-[#e3efe8] px-3 py-1 font-manrope text-xs font-bold text-[#003421]">{props.badge}</span>
        ) : null}
      </div>
      <div className="relative mx-auto size-56">
        <svg viewBox="0 0 200 200" className="size-full" aria-hidden="true">
          {ticks.map(({ angle, gray }) => (
            <line
              key={angle}
              x1="100"
              y1="12"
              x2="100"
              y2="30"
              stroke={gray ? "#e1e3e4" : "#1b6e4c"}
              strokeWidth="1.6"
              strokeLinecap="round"
              transform={`rotate(${angle} 100 100)`}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-noto-serif text-6xl font-bold leading-none text-[#003421]">{props.huruf}</span>
          <span className="pt-2 font-manrope text-sm font-bold text-[#003421]">{props.skor}</span>
        </div>
      </div>
      <div className="flex justify-between px-4">
        {props.skala.map((item) => (
          <div key={item.label} className="flex flex-col items-center gap-2">
            <span className="size-3 rounded-full" style={{ backgroundColor: hex(item.warna) }} />
            <span className={`font-manrope text-xs ${item.label === props.aktif ? "font-bold text-[#191c1d]" : "text-[#3f4942]"}`}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
      {props.kutipan ? (
        <blockquote className="rounded-md border-l-4 border-[#005032] bg-[#f2f4f5] px-5 py-4 font-manrope text-base leading-6 text-[#3f4942]">
          &ldquo;{props.kutipan}&rdquo;
        </blockquote>
      ) : null}
    </div>
  );
}

export function GambarBlock({ props }: { props: BlockPropsMap["gambar"] }) {
  return (
    <div className={`${blockCardClassName} flex h-full flex-col gap-6 p-8`}>
      {props.judul ? (
        <div>
          <h3 className="font-inter text-2xl font-semibold text-[#003421]">{props.judul}</h3>
          {props.deskripsi ? <p className="font-inter text-base text-[#404943]">{props.deskripsi}</p> : null}
        </div>
      ) : null}
      {props.src ? (
        <img src={props.src} alt={props.alt} className="w-full rounded-xl object-contain" />
      ) : (
        <p className="rounded-lg border border-dashed border-[#d1d5db] py-10 text-center font-manrope text-sm text-[#6b7280]">
          Belum ada gambar.
        </p>
      )}
    </div>
  );
}
