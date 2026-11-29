import type { CSSProperties, ReactNode } from "react";
import { blockCardClassName } from "@/components/blocks/block-utils";
import type { UkuranBlok } from "@/lib/blocks/types";
import { arahTren, hitungKartu, isiTeksKartu } from "@/lib/charts/kartu";
import type { Penjelasan } from "@/lib/charts/penjelasan";
import { hexAlpha, type TampilanGrafik } from "@/lib/charts/tampilan";
import type { ChartResult } from "@/lib/charts/types";
import { InfoPerhitungan } from "./Penjelasan";

/** Pengali besar angka, ikon, dan jarak dalam kartu per ukuran blok. */
const SKALA_KARTU: Record<UkuranBlok, number> = { kecil: 0.8, sedang: 1, besar: 1.25, "sangat-besar": 1.5 };

/** Desain gelap/berwarna memakai teks putih. */
export const kartuGelap = (gaya: TampilanGrafik["gaya"]) => gaya === "gelap" || gaya === "warna";

/**
 * Latar, garis, dan bayangan kartu dari desain + gaya kotak. Dipakai kartu dan tombol pilihannya di
 * Pembuat Grafik, jadi pratinjau tombol = hasil akhirnya. Desain Putih/Hijau gelap/Biru muda sama
 * dengan Kartu Statistik di Halaman & Menu.
 */
export function gayaKartu(tampilan: Pick<TampilanGrafik, "gaya" | "kotak" | "warna">): { className: string; style: CSSProperties } {
  const { gaya, kotak, warna } = tampilan;
  const gelap = kartuGelap(gaya);
  // Putih + Standar memakai kotak bawaan dashboard, jadi gaya kotak di panel Tampilan halaman tetap berlaku.
  if (gaya === "putih" && kotak === "standar") return { className: blockCardClassName, style: {} };

  const style: CSSProperties = {
    putih: { backgroundColor: "#ffffff", border: "1px solid #bec9c0" },
    biru: { backgroundColor: "#eff4ff", border: "1px solid #bfc9c1" },
    lembut: { backgroundColor: hexAlpha(warna, 0.08), border: `1px solid ${hexAlpha(warna, 0.3)}` },
    warna: { backgroundColor: warna, border: "1px solid transparent" },
    gelap: { backgroundImage: `linear-gradient(135deg, color-mix(in srgb, ${warna} 85%, black), color-mix(in srgb, ${warna} 45%, black))`, border: "1px solid transparent" },
  }[gaya];

  const garis = gelap ? "rgba(255,255,255,0.45)" : warna;
  if (kotak === "garis") style.border = `2px solid ${garis}`;
  if (kotak === "aksen") style.boxShadow = `inset 0 4px 0 ${garis}`;
  if (kotak === "bayangan") {
    style.border = "1px solid transparent";
    style.boxShadow = "0 8px 24px rgba(0, 52, 33, 0.12)";
  }
  if (kotak === "tanpa" && !gelap) {
    style.backgroundColor = "transparent";
    style.border = "1px solid transparent";
  }
  return { className: "", style };
}

/**
 * Kartu angka dari template KPI. Semua isi (label, ikon Bootstrap, warna, desain, badge, keterangan,
 * format) diatur di Pembuat Grafik; angkanya selalu dihitung dari dataset.
 */
export function KartuAngka({
  judul,
  result,
  tampilan,
  pembanding,
  penjelasan,
  ukuran = "sedang",
}: {
  judul: string;
  result: ChartResult;
  tampilan: TampilanGrafik;
  pembanding: number | null;
  penjelasan?: Penjelasan;
  ukuran?: UkuranBlok;
}) {
  const skala = SKALA_KARTU[ukuran];
  const { teks, persen, nilaiKategori } = hitungKartu(result, tampilan, pembanding);
  const teksBadge = isiTeksKartu(tampilan.badge, result, tampilan, pembanding);
  const keterangan = isiTeksKartu(tampilan.keterangan, result, tampilan, pembanding);
  const tren = arahTren(result, tampilan, pembanding);
  const warna = tampilan.warna;
  const gelap = kartuGelap(tampilan.gaya);
  const kotak = gayaKartu(tampilan);
  const tengah = tampilan.tataLetak === "tengah";
  const samping = tampilan.tataLetak === "samping";
  const teksRedup = gelap ? "text-white/85" : "text-[#3f4942]";

  const ikon = tampilan.ikon ? (
    <span
      className="flex shrink-0 items-center justify-center rounded-full"
      style={{
        width: (samping ? 56 : 44) * skala,
        height: (samping ? 56 : 44) * skala,
        fontSize: (samping ? 24 : 20) * skala,
        ...(gelap ? { backgroundColor: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.2)" } : { backgroundColor: hexAlpha(warna, 0.12), color: warna }),
      }}
    >
      <i className={`bi bi-${tampilan.ikon}`} aria-hidden="true" />
    </span>
  ) : null;

  const badge = tampilan.badge ? (
    <span
      className="w-fit rounded-full px-2.5 py-1 font-manrope text-[11px] font-bold uppercase tracking-[0.4px]"
      style={gelap ? { backgroundColor: "rgba(255,255,255,0.14)", color: "#ffffff" } : { backgroundColor: hexAlpha(warna, 0.12), color: warna }}
    >
      {teksBadge}
    </span>
  ) : null;

  const isi: ReactNode = (
    <>
      <div className={`flex items-center gap-1 ${tengah ? "justify-center" : ""}`}>
        <p className={`font-manrope text-sm ${teksRedup}`}>{tampilan.label || judul}</p>
        {penjelasan ? <InfoPerhitungan penjelasan={penjelasan} gelap={gelap} /> : null}
      </div>
      <p
        className="font-manrope font-bold"
        style={{ fontSize: (tengah ? 36 : 32) * skala, lineHeight: 1.25, ...(gelap ? {} : { color: "#003421" }) }}
      >
        {teks}
        {tampilan.satuan && !nilaiKategori ? <span className={`pl-2 text-lg font-normal ${gelap ? "text-white/70" : "text-[#404943]"}`}>{tampilan.satuan}</span> : null}
      </p>
      {tampilan.progres && persen !== null ? (
        <div className={`mt-2 h-1.5 w-full overflow-hidden rounded-full`} style={{ backgroundColor: gelap ? "rgba(255,255,255,0.2)" : hexAlpha(warna, 0.15) }}>
          <div className="h-full rounded-full" style={{ width: `${Math.min(100, Math.max(0, persen))}%`, backgroundColor: gelap ? "#ffffff" : warna }} />
        </div>
      ) : null}
      {keterangan || nilaiKategori ? (
        <p className={`mt-2 flex items-center gap-1.5 font-manrope text-xs leading-4 ${teksRedup} ${tengah ? "justify-center" : ""}`}>
          {tren ? <i className={`bi ${tren === "turun" ? "bi-graph-down-arrow" : "bi-graph-up-arrow"}`} aria-hidden="true" /> : null}
          {/* Format kategori: nilai kategorinya tampil di sini, mis. "D3" di atas lalu "42,28%" di bawah. */}
          {[nilaiKategori, keterangan].filter(Boolean).join(" · ")}
        </p>
      ) : null}
    </>
  );

  return (
    <div style={{ ...kotak.style, padding: 24 * Math.min(skala, 1.25) }} className={`relative flex h-full rounded-xl ${kotak.className} ${gelap ? "text-white" : ""} ${samping ? "flex-row items-center gap-4" : "flex-col gap-3"} ${tengah ? "items-center text-center" : ""}`}>
      {samping ? (
        <>
          {ikon}
          <div className="flex min-w-0 flex-1 flex-col">
            {badge ? <div className="mb-1">{badge}</div> : null}
            {isi}
          </div>
        </>
      ) : (
        <>
          {ikon || badge ? (
            <div className={`flex w-full gap-3 ${tengah ? "flex-col items-center" : "items-start justify-between"}`}>
              {ikon ?? <span />}
              {badge}
            </div>
          ) : null}
          <div className={`flex w-full flex-col ${tengah ? "items-center" : ""}`}>{isi}</div>
        </>
      )}
    </div>
  );
}
