import Link from "next/link";
import { ChevronRightIcon, DatabaseIcon, HistoryIcon } from "@/components/shared/LineIcons";
import { statusLabel, statusStyle, tipeLabel, tipeStyle, waktuRelatif } from "@/components/superadmin/sumber-data/data";
import { CekUlangButton } from "./CekUlangButton";
import { sinkronTerakhir, type SumberBeranda } from "./data";

const kepalaKolom = "px-8 py-5 font-inter text-[11px] font-bold uppercase leading-4 tracking-[0.55px] text-[#404943]";

/** Tabel status koneksi sumber data. Alamat server, cek ulang, dan tautan kelola hanya untuk Superadmin. */
export function StatusSumberData({ sumber, superadmin }: { sumber: SumberBeranda[]; superadmin: boolean }) {
  const jumlahKolom = superadmin ? 5 : 4;
  return (
    <section className="rounded-2xl border border-[#bfc9c1] bg-white">
      <div className="flex flex-wrap items-start justify-between gap-4 px-8 py-8">
        <div>
          <h2 className="font-inter text-lg font-medium leading-7 text-[#191c1d]">Status Koneksi Sumber Data</h2>
          <p className="flex items-center gap-2 font-inter text-sm leading-5 text-[#404943]" suppressHydrationWarning>
            <HistoryIcon className="size-4" />
            Sinkronisasi terakhir: {waktuRelatif(sinkronTerakhir(sumber)).toLowerCase()}
          </p>
        </div>
        {superadmin ? <CekUlangButton /> : null}
      </div>

      <div className="overflow-x-auto">
        <table className={`w-full border-collapse text-left ${superadmin ? "min-w-[820px]" : "min-w-[600px]"}`}>
          <thead className="bg-[#eff4ff]">
            <tr>
              <th className={kepalaKolom}>Identitas Sumber Data</th>
              {superadmin ? <th className={kepalaKolom}>Alamat IP / Endpoint</th> : null}
              <th className={kepalaKolom}>Latency</th>
              <th className={kepalaKolom}>Status</th>
              <th className={kepalaKolom}>Dataset</th>
            </tr>
          </thead>
          <tbody>
            {sumber.map((row) => (
              <tr key={row.id} className="border-t border-[#eceeef] first:border-t-0">
                <td className="px-8 py-3">
                  <div className="flex items-center gap-3">
                    <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${tipeStyle[row.tipe]}`}>
                      <DatabaseIcon className="size-5" />
                    </span>
                    <div>
                      <p className="font-inter text-sm font-semibold leading-5 text-[#191c1d]">{row.nama}</p>
                      <p className="font-inter text-xs leading-4 text-[#404943]">{tipeLabel[row.tipe]}</p>
                    </div>
                  </div>
                </td>
                {superadmin ? (
                  <td className="px-8 py-3">
                    <span className="rounded bg-[#e8eefc] px-2 py-1 font-mono text-xs text-[#191c1d]">
                      {row.host}:{row.port}
                    </span>
                  </td>
                ) : null}
                <td
                  className={`px-8 py-3 font-inter text-sm font-medium ${
                    row.latensiMs === null ? "text-[#9ca3af]" : row.latensiMs > 200 ? "text-[#ea580c]" : "text-[#006b44]"
                  }`}
                >
                  {row.latensiMs === null ? "—" : `${row.latensiMs}ms`}
                </td>
                <td className="px-8 py-3">
                  <span
                    title={row.pesanStatus || undefined}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-inter text-[11px] font-bold uppercase tracking-[0.3px] ${statusStyle[row.status].pill}`}
                  >
                    <span className={`size-1.5 rounded-full ${statusStyle[row.status].dot}`} />
                    {statusLabel[row.status]}
                  </span>
                </td>
                <td className="px-8 py-3 font-inter text-sm text-[#404943]">{row._count.queries} dataset</td>
              </tr>
            ))}
            {sumber.length === 0 ? (
              <tr>
                <td colSpan={jumlahKolom} className="px-8 py-10 text-center font-inter text-sm text-[#6b7280]">
                  Belum ada sumber data yang terhubung.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {superadmin ? (
        <div className="flex justify-end border-t border-[#eceeef] px-8 py-4">
          <Link href="/superadmin/sumber-data" className="flex items-center gap-1 font-inter text-sm font-bold text-[#006b44] hover:underline">
            Kelola Sumber Data
            <ChevronRightIcon className="size-4" />
          </Link>
        </div>
      ) : null}
    </section>
  );
}
