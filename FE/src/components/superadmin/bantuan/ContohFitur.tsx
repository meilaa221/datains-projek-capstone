import type { Contoh, TabelContoh } from "@/lib/bantuan/rincian";

// Contoh bergambar untuk penjelasan fitur: tabel data contoh → hasil, dipakai di panel Bantuan dan video tutorial.

function Tabel({ tabel }: { tabel: TabelContoh }) {
  const sorot = new Set(tabel.sorot ?? []);
  return (
    <figure className="flex min-w-0 flex-col gap-1">
      <figcaption className="font-inter text-[11px] font-semibold text-[#446464]">{tabel.judul}</figcaption>
      <div className="overflow-x-auto rounded-lg border border-[#d1d5db] bg-white">
        <table className="w-full border-collapse font-inter text-[11px] leading-4">
          <thead>
            <tr className="bg-[#f1f5f9]">
              {tabel.kolom.map((kolom, index) => (
                <th
                  key={`${kolom}-${index}`}
                  className={`whitespace-nowrap border-b border-[#d1d5db] px-2 py-1 text-left font-semibold ${sorot.has(index) ? "bg-[#fef3c7] text-[#92400e]" : "text-[#404943]"}`}
                >
                  {kolom}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tabel.baris.map((baris, index) => (
              <tr key={index} className="border-b border-[#f1f5f9] last:border-0">
                {baris.map((sel, kolom) => (
                  <td
                    key={kolom}
                    className={`whitespace-nowrap px-2 py-1 ${sorot.has(kolom) ? "bg-[#fffbeb] font-semibold text-[#191c1d]" : "text-[#404943]"}`}
                  >
                    {sel}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

export function ContohFitur({ contoh, ringkas = false }: { contoh: Contoh; ringkas?: boolean }) {
  return (
    <div className={`flex flex-col gap-2 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] ${ringkas ? "p-2.5" : "p-3"}`}>
      <p className="font-inter text-[11px] font-bold uppercase tracking-[0.6px] text-[#166534]">{contoh.judul ?? "Contoh"}</p>
      {contoh.pengantar ? <p className="font-inter text-xs leading-5 text-[#14532d]">{contoh.pengantar}</p> : null}
      {contoh.tabel?.length ? (
        <div className={`grid gap-2 ${ringkas && contoh.tabel.length > 1 ? "sm:grid-cols-2 lg:grid-cols-3" : ""}`}>
          {contoh.tabel.map((tabel) => (
            <Tabel key={tabel.judul} tabel={tabel} />
          ))}
        </div>
      ) : null}
      {contoh.hasil?.map((baris) => (
        <p key={baris} className="flex gap-1.5 font-inter text-xs leading-5 text-[#14532d]">
          <span aria-hidden="true">→</span>
          <span>{baris}</span>
        </p>
      ))}
    </div>
  );
}
