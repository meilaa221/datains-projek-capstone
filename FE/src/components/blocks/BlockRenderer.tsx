import { ChartView, JudulGrafik } from "@/components/charts/ChartView";
import { templateBerkotak } from "@/lib/charts/types";
import type { LoadedPage } from "@/lib/blocks/load";
import type { BlockData, BlockPropsMap, LebarBlok, UkuranBlok } from "@/lib/blocks/types";
import { blockCardClassName, tampilanStyle } from "./block-utils";
import { PetaBlock } from "./PetaBlock";
import {
  CatatanBlock,
  DaftarProgresBlock,
  DaftarStatusBlock,
  GambarBlock,
  HeroBlock,
  JudulBagianBlock,
  KartuBlock,
  NavigasiBlock,
  PredikatBlock,
  SorotanBlock,
} from "./SimpleBlocks";
import { TabelBlock } from "./TabelBlock";

// Grid 12 kolom. Di tablet blok kecil (1/2, 1/3, 1/4) tampil dua per baris, sisanya penuh.
export const LEBAR_CLASS: Record<LebarBlok, string> = {
  penuh: "md:col-span-12",
  tigaperempat: "md:col-span-12 lg:col-span-9",
  duapertiga: "md:col-span-12 lg:col-span-8",
  setengah: "md:col-span-6",
  sepertiga: "md:col-span-6 lg:col-span-4",
  seperempat: "md:col-span-6 lg:col-span-3",
};

function GrafikBlock({
  props,
  chart,
  ukuran,
}: {
  props: BlockPropsMap["grafik"];
  chart: LoadedPage["charts"][string] | undefined;
  ukuran: UkuranBlok;
}) {
  if (!chart) {
    return (
      <div className={`${blockCardClassName} h-full p-6 font-manrope text-sm text-[#6b7280]`}>
        Grafik belum dipilih atau sudah dihapus. Atur di panel admin.
      </div>
    );
  }
  const judul = props.judul || chart.judul;
  const deskripsi = props.deskripsi || chart.deskripsi;
  if (templateBerkotak(chart.template)) return <ChartView chart={{ ...chart, judul, deskripsi }} ukuran={ukuran} />;
  return (
    <div className={`${blockCardClassName} flex h-full min-w-0 flex-col gap-4 p-6`}>
      <div>
        <JudulGrafik judul={judul} chart={chart} className="font-manrope text-lg font-bold text-[#191c1d]" />
        {deskripsi ? <p className="font-manrope text-sm text-[#3f4942]">{deskripsi}</p> : null}
      </div>
      <ChartView chart={chart} ukuran={ukuran} />
    </div>
  );
}

export function renderBlock(block: BlockData, page: Pick<LoadedPage, "charts" | "tables">) {
  switch (block.tipe) {
    case "hero":
      return <HeroBlock props={block.props as BlockPropsMap["hero"]} />;
    case "kartu":
      return <KartuBlock props={block.props as BlockPropsMap["kartu"]} />;
    case "grafik": {
      const props = block.props as BlockPropsMap["grafik"];
      return <GrafikBlock props={props} chart={page.charts[props.chartId]} ukuran={block.tampilan.ukuran} />;
    }
    case "tabel":
      return <TabelBlock props={block.props as BlockPropsMap["tabel"]} table={page.tables[block.id]} />;
    case "daftar-progres":
      return <DaftarProgresBlock props={block.props as BlockPropsMap["daftar-progres"]} />;
    case "catatan":
      return <CatatanBlock props={block.props as BlockPropsMap["catatan"]} />;
    case "daftar-status":
      return <DaftarStatusBlock props={block.props as BlockPropsMap["daftar-status"]} />;
    case "peta":
      return <PetaBlock props={block.props as BlockPropsMap["peta"]} />;
    case "navigasi":
      return <NavigasiBlock props={block.props as BlockPropsMap["navigasi"]} />;
    case "sorotan":
      return <SorotanBlock props={block.props as BlockPropsMap["sorotan"]} />;
    case "judul-bagian":
      return <JudulBagianBlock props={block.props as BlockPropsMap["judul-bagian"]} />;
    case "predikat":
      return <PredikatBlock props={block.props as BlockPropsMap["predikat"]} />;
    case "gambar":
      return <GambarBlock props={block.props as BlockPropsMap["gambar"]} />;
  }
}

export function BlockRenderer({ page }: { page: Pick<LoadedPage, "blocks" | "charts" | "tables"> }) {
  return (
    <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12">
      {page.blocks.map((block) => (
        <section
          key={block.id}
          className={`min-w-0 ${LEBAR_CLASS[block.lebar]} ${block.lebar === "penuh" ? "" : "self-stretch"}`}
          style={tampilanStyle(block.tampilan)}
        >
          {renderBlock(block, page)}
        </section>
      ))}
    </div>
  );
}
