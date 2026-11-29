import type { BlockPropsMap } from "@/lib/blocks/types";
import { parseAngka } from "@/lib/blocks/table";
import { blockCardClassName } from "./block-utils";
import { IndonesiaMap } from "./IndonesiaMap";

const formatId = new Intl.NumberFormat("id-ID");

/** Blok peta lama yang datanya diketik manual. Peta baru dibuat di Pembuat Grafik (template Peta Sebaran). */
export function PetaBlock({ props }: { props: BlockPropsMap["peta"] }) {
  const data = props.items.map((item) => ({ name: item.provinsi, value: parseAngka(item.nilai) ?? 0 }));
  return <PetaSebaran data={data} judul={props.judul} keterangan={props.keterangan} tampilkanTabel={props.tampilkanTabel} judulTabel={props.judulTabel} />;
}

export function PetaSebaran({
  data,
  judul,
  keterangan,
  tampilkanTabel,
  judulTabel,
}: {
  data: { name: string; value: number }[];
  judul: string;
  keterangan: string;
  tampilkanTabel: boolean;
  judulTabel: string;
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="flex flex-col gap-6">
      <IndonesiaMap data={data} judul={judul} keterangan={keterangan} />

      {tampilkanTabel ? (
        <div className={`${blockCardClassName} overflow-hidden`}>
          <div className="flex items-center justify-between border-b border-[#bec9c0] px-5 py-4">
            <h3 className="font-manrope text-lg font-bold text-[#191c1d]">{judulTabel}</h3>
            <span className="rounded-full bg-[#e3efe8] px-3 py-1 font-manrope text-xs font-bold text-[#005032]">
              {data.length} Provinsi
            </span>
          </div>
          <div className="max-h-[520px] overflow-auto">
            <table className="w-full border-collapse font-manrope text-sm">
              <thead className="sticky top-0 bg-[#f2f4f5]">
                <tr>
                  <th className="w-16 px-5 py-3 text-left text-xs font-bold uppercase text-[#3f4942]">No</th>
                  <th className="px-5 py-3 text-left text-xs font-bold uppercase text-[#3f4942]">Provinsi</th>
                  <th className="px-5 py-3 text-right text-xs font-bold uppercase text-[#3f4942]">Jumlah</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item, index) => (
                  <tr key={item.name} className="border-t border-[#eceeef]">
                    <td className="px-5 py-2.5 text-[#6b7280]">{index + 1}</td>
                    <td className="px-5 py-2.5 text-[#191c1d]">{item.name}</td>
                    <td className="px-5 py-2.5 text-right tabular-nums text-[#191c1d]">{formatId.format(item.value)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-[#bec9c0] bg-[rgba(0,52,33,0.05)] font-bold text-[#003421]">
                  <td className="px-5 py-3" colSpan={2}>
                    Total
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums">{formatId.format(total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
