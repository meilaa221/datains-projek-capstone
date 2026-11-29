"use client";

import { tampilanStyle } from "@/components/blocks/block-utils";
import { PencilIcon } from "@/components/shared/LineIcons";
import {
  BLOCK_INFO,
  BLOCK_VARIAN,
  KOTAK,
  KOTAK_INFO,
  LEBAR_BLOK,
  LEBAR_LABEL,
  UKURAN_BLOK,
  UKURAN_LABEL,
  type BlockData,
  type LebarBlok,
  type Tampilan,
} from "@/lib/blocks/types";
import { WarnaPicker } from "./block-preview";
import { labelClassName } from "./FieldEditor";

const LEBAR_PERSEN: Record<LebarBlok, number> = { penuh: 100, tigaperempat: 75, duapertiga: 66, setengah: 50, sepertiga: 33, seperempat: 25 };

export interface BlockPatch {
  lebar?: LebarBlok;
  props?: BlockData["props"];
  tampilan?: Tampilan;
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 border-t border-[#eceeef] pt-4">
      <span className={labelClassName}>{title}</span>
      {children}
      {hint ? <p className="font-inter text-[11px] leading-4 text-[#6b7280]">{hint}</p> : null}
    </div>
  );
}

/** Panel kiri saat blok dipilih: atur lebar, desain, gaya kotak, dan warna; tersimpan langsung. */
export function TampilanPanel({ block, onPatch, onEdit }: { block: BlockData; onPatch: (patch: BlockPatch) => void; onEdit: () => void }) {
  const info = BLOCK_INFO[block.tipe];
  const varian = BLOCK_VARIAN[block.tipe];
  const props = block.props as unknown as Record<string, unknown>;
  const { kotak, warna } = block.tampilan;
  const kartuNonPutih = block.tipe === "kartu" && props.gaya !== "putih";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-inter text-xs font-semibold text-[#006b44]">Blok terpilih</p>
          <p className="font-inter text-base font-bold text-[#191c1d]">{info.label}</p>
        </div>
        <button
          type="button"
          onClick={onEdit}
          className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#003421] px-3 py-2 font-inter text-xs font-semibold text-white hover:bg-[#004d33]"
        >
          <PencilIcon className="size-3.5" />
          Edit isi
        </button>
      </div>

      {info.usang ? <p className="rounded-lg bg-[#fef3c7] px-3 py-2.5 font-inter text-xs leading-5 text-[#92400e]">{info.usang}</p> : null}

      <Section title="Lebar blok" hint="Blok yang tidak penuh akan berjajar ke samping di layar lebar.">
        <div className="grid grid-cols-3 gap-1.5">
          {LEBAR_BLOK.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={block.lebar === value}
              onClick={() => onPatch({ lebar: value })}
              className={`flex flex-col items-center gap-1.5 rounded-lg border px-1.5 py-2 ${
                block.lebar === value ? "border-[#005032] bg-[#e3efe8]" : "border-[#e1e3e4] bg-white hover:border-[#9ca3af]"
              }`}
            >
              <span className="flex h-2 w-full rounded-full bg-[#eceeef]">
                <span className="h-full rounded-full bg-[#005032]" style={{ width: `${LEBAR_PERSEN[value]}%` }} />
              </span>
              <span className="font-inter text-[11px] font-semibold text-[#191c1d]">{LEBAR_LABEL[value]}</span>
            </button>
          ))}
        </div>
      </Section>

      {block.tipe === "grafik" ? (
        <Section title="Ukuran" hint="Tinggi grafik, besar donut, atau besar angka & ikon Kartu Angka. Lebar diatur terpisah di atas.">
          <div className="grid grid-cols-4 gap-1.5">
            {UKURAN_BLOK.map((value, index) => (
              <button
                key={value}
                type="button"
                aria-pressed={block.tampilan.ukuran === value}
                onClick={() => onPatch({ tampilan: { ...block.tampilan, ukuran: value } })}
                className={`flex flex-col items-center justify-end gap-1.5 rounded-lg border px-1 py-2 ${
                  block.tampilan.ukuran === value ? "border-[#005032] bg-[#e3efe8]" : "border-[#e1e3e4] bg-white hover:border-[#9ca3af]"
                }`}
              >
                <span className="flex items-end gap-0.5" aria-hidden="true">
                  {[0.55, 0.85, 0.7].map((tinggi, i) => (
                    <span key={i} className="w-1.5 rounded-t-sm bg-[#005032]" style={{ height: Math.round((8 + index * 5) * tinggi) }} />
                  ))}
                </span>
                <span className="text-center font-inter text-[10px] font-semibold leading-3 text-[#191c1d]">{UKURAN_LABEL[value]}</span>
              </button>
            ))}
          </div>
        </Section>
      ) : null}

      {varian ? (
        <Section title={varian.label}>
          <div className="flex flex-wrap gap-1.5">
            {varian.options.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={props[varian.key] === option.value}
                onClick={() => onPatch({ props: { ...props, [varian.key]: option.value } as unknown as BlockData["props"] })}
                className={`rounded-lg border px-3 py-1.5 font-inter text-xs font-semibold ${
                  props[varian.key] === option.value ? "border-[#005032] bg-[#e3efe8] text-[#003421]" : "border-[#e1e3e4] bg-white text-[#404943] hover:border-[#9ca3af]"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </Section>
      ) : null}

      {info.kotak ? (
        <>
          <Section title="Gaya kotak" hint={kartuNonPutih ? "Gaya kotak berlaku untuk desain kartu Putih." : undefined}>
            <div className="grid grid-cols-3 gap-2">
              {KOTAK.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={kotak === value}
                  onClick={() => onPatch({ tampilan: { ...block.tampilan, kotak: value } })}
                  className={`flex flex-col items-center gap-1.5 rounded-lg p-1.5 ${kotak === value ? "bg-[#e3efe8] ring-2 ring-[#005032]" : "hover:bg-[#f2f4f5]"}`}
                >
                  <span className="flex h-12 w-full flex-col gap-1 bg-white p-2" style={{ borderRadius: 8 }}>
                    <span className="blok-kotak flex size-full flex-col gap-1 p-1.5" style={tampilanStyle({ ...block.tampilan, kotak: value })}>
                      <span className="h-1 w-2/3 rounded-full bg-[#9ca3af]" />
                      <span className="h-1 w-1/2 rounded-full bg-[#d1d5db]" />
                    </span>
                  </span>
                  <span className="text-center font-inter text-[10px] font-semibold leading-3 text-[#404943]">{KOTAK_INFO[value].label}</span>
                </button>
              ))}
            </div>
          </Section>

          <Section title="Warna kotak" hint={KOTAK_INFO[kotak].pakaiWarna ? undefined : "Pilih gaya Garis, Aksen, atau Latar lembut untuk memakai warna."}>
            <WarnaPicker label="Warna kotak" value={warna} disabled={!KOTAK_INFO[kotak].pakaiWarna} onChange={(next) => onPatch({ tampilan: { ...block.tampilan, warna: next } })} />
          </Section>
        </>
      ) : (
        <p className="rounded-lg bg-[#f2f4f5] px-3 py-2.5 font-inter text-xs leading-5 text-[#404943]">
          Blok ini memakai desainnya sendiri{varian ? "; ganti lewat pilihan di atas." : ". Ubah warna dan teks lewat Edit isi."}
        </p>
      )}
    </div>
  );
}
