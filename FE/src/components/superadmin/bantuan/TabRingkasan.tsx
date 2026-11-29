import type { ReactNode } from "react";
import type { Istilah } from "@/lib/bantuan/rincian";
import { sematanVideo, type PanduanMenu } from "@/lib/bantuan/panduan";
import { Bagian } from "./bagian";

function Video({ video }: { video: NonNullable<PanduanMenu["video"]> }) {
  const sematan = sematanVideo(video.url);
  return (
    <div className="overflow-hidden rounded-xl border border-[#e5e7eb] bg-black">
      {sematan.jenis === "youtube" ? (
        <iframe
          src={sematan.src}
          title={video.judul}
          className="aspect-video w-full"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <video src={sematan.src} controls preload="metadata" className="aspect-video w-full" aria-label={video.judul} />
      )}
    </div>
  );
}

/** Sampul video tutorial: miniatur layar dengan tombol putar. */
function SampulVideo({ keterangan, onPutar }: { keterangan: string; onPutar: () => void }) {
  return (
    <button
      type="button"
      onClick={onPutar}
      className="group relative flex aspect-video w-full flex-col overflow-hidden rounded-xl border border-[#e5e7eb] bg-[#f3f4f6] text-left"
    >
      <span className="absolute inset-y-0 left-0 w-[22%] bg-[#003421]">
        {Array.from({ length: 7 }, (_, index) => (
          <span key={index} className={`mx-2 mt-2.5 block h-1.5 rounded-full ${index === 2 ? "bg-[#5fe3a1]" : "bg-white/25"}`} />
        ))}
      </span>
      <span className="absolute left-[26%] right-4 top-4 flex flex-col gap-2">
        <span className="block h-6 rounded-md bg-white" />
        <span className="grid grid-cols-3 gap-2">
          <span className="block h-10 rounded-md bg-white" />
          <span className="block h-10 rounded-md bg-white" />
          <span className="block h-10 rounded-md bg-white" />
        </span>
        <span className="block h-16 rounded-md bg-white" />
      </span>
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#003421]/45 transition-colors group-hover:bg-[#003421]/55">
        <span className="flex size-14 items-center justify-center rounded-full bg-white text-2xl text-[#003421] shadow-lg transition-transform group-hover:scale-110">
          ▶
        </span>
        <span className="rounded-full bg-black/40 px-3 py-1 font-inter text-xs font-semibold text-white">{keterangan}</span>
      </span>
    </button>
  );
}

const tautan = "w-fit font-inter text-xs font-semibold text-[#005032] hover:underline";

export function TabRingkasan({
  panduan,
  istilah,
  keteranganVideo,
  onPutar,
  onLihatFitur,
  tambahan,
}: {
  panduan: PanduanMenu;
  istilah?: Istilah[];
  keteranganVideo: string;
  onPutar: () => void;
  onLihatFitur?: () => void;
  /** Mis. daftar "Pertanyaan terkait" di paling bawah. */
  tambahan?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5">
      <SampulVideo keterangan={keteranganVideo} onPutar={onPutar} />

      {panduan.video ? (
        <Bagian judul="Video panduan">
          <Video video={panduan.video} />
        </Bagian>
      ) : null}

      <Bagian judul="Apa itu">
        <p className="font-inter text-sm leading-6 text-[#191c1d]">{panduan.pengertian}</p>
      </Bagian>

      <Bagian judul="Tujuan">
        <p className="font-inter text-sm leading-6 text-[#404943]">{panduan.tujuan}</p>
      </Bagian>

      {istilah?.length ? (
        <Bagian judul="Istilah penting">
          <dl className="grid gap-1.5 rounded-xl bg-[#f8f9fa] px-4 py-3">
            {istilah.map((item) => (
              <div key={item.kata} className="font-inter text-[13px] leading-5">
                <dt className="inline font-semibold text-[#191c1d]">{item.kata}</dt>
                <dd className="inline text-[#404943]"> — {item.arti}</dd>
              </div>
            ))}
          </dl>
        </Bagian>
      ) : null}

      <Bagian judul="Kapan dipakai">
        <ul className="flex flex-col gap-1.5">
          {panduan.kapan.map((teks) => (
            <li key={teks} className="flex gap-2 font-inter text-sm leading-6 text-[#404943]">
              <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#16a34a]" />
              {teks}
            </li>
          ))}
        </ul>
      </Bagian>

      <Bagian judul="Isi halaman ini">
        <dl className="flex flex-col divide-y divide-[#eceeef] rounded-xl border border-[#e5e7eb]">
          {panduan.isi.map((bagian) => (
            <div key={bagian.nama} className="px-4 py-2.5">
              <dt className="font-inter text-sm font-semibold text-[#191c1d]">{bagian.nama}</dt>
              <dd className="font-inter text-xs leading-5 text-[#6b7280]">{bagian.teks}</dd>
            </div>
          ))}
        </dl>
        {onLihatFitur ? (
          <button type="button" onClick={onLihatFitur} className={tautan}>
            Lihat penjelasan setiap fitur →
          </button>
        ) : null}
      </Bagian>

      <Bagian judul="Cara memakai">
        <button type="button" onClick={onPutar} className={`${tautan} -mt-1 mb-1`}>
          ▶ Lihat langkah ini dalam video tutorial
        </button>
        <ol className="flex flex-col gap-2.5">
          {panduan.langkah.map((langkah, index) => (
            <li key={langkah} className="flex gap-3 font-inter text-sm leading-6 text-[#404943]">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#003421] font-inter text-xs font-bold text-white">
                {index + 1}
              </span>
              <span className="pt-px">{langkah}</span>
            </li>
          ))}
        </ol>
      </Bagian>

      {panduan.tips?.length ? (
        <div className="flex flex-col gap-1.5 rounded-xl bg-[#f0fdf4] px-4 py-3">
          {panduan.tips.map((tip) => (
            <p key={tip} className="font-inter text-sm leading-6 text-[#166534]">
              <strong>Tips:</strong> {tip}
            </p>
          ))}
        </div>
      ) : null}

      {tambahan}
    </div>
  );
}
