import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, type ReactNode } from "react";
import { apiGetAtauNull, seg } from "@/lib/api";
import type { Dosen } from "@/lib/dosen";

const cardClassName =
  "rounded-xl border border-[#dae2fd] bg-white shadow-[0px_4px_6px_-1px_rgba(0,74,198,0.05),0px_2px_4px_-1px_rgba(0,74,198,0.03)]";

// Data dosen dibaca dari dataset "Data Dosen" (menu Data di panel admin), jadi selalu dirender saat request.
export const dynamic = "force-dynamic";

/** Di-cache per request agar generateMetadata dan halaman tidak mengulang request yang sama. */
const findDosen = cache(async (nidn: string) => apiGetAtauNull<Dosen>(`/publik/dosen/${seg(nidn)}`));

export async function generateMetadata(props: PageProps<"/dosen/profil/[nidn]">): Promise<Metadata> {
  const { nidn } = await props.params;
  const dosen = await findDosen(decodeURIComponent(nidn)).catch(() => null);
  return { title: dosen ? `${dosen.nama} · Profil Dosen` : "Profil dosen tidak ditemukan" };
}

function QuickStat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className={`${cardClassName} flex h-[90px] items-center gap-4 p-[17px]`}>
      {icon}
      <div className="flex flex-col">
        <p className="font-inter text-[10px] font-bold uppercase leading-[15px] tracking-[0.5px] text-[#434655]">
          {label}
        </p>
        <p
          className={`font-inter font-bold text-[#131b2e] ${
            value.length > 6 ? "text-lg leading-[22.5px]" : "text-2xl leading-8"
          }`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

function SectionTitle({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <h3 className="font-jakarta text-lg font-bold leading-7 text-[#131b2e]">{children}</h3>
    </div>
  );
}

function InfoRow({ label, value, last = false }: { label: string; value: string; last?: boolean }) {
  return (
    <div className={last ? "" : "border-b border-[rgba(195,198,215,0.3)] pb-[13px]"}>
      <p className="font-inter text-xs font-medium leading-4 text-[#434655]">{label}</p>
      <p className="font-inter text-sm font-semibold leading-[22.75px] text-[#131b2e]">{value}</p>
    </div>
  );
}

export default async function DetailDosenPage(props: PageProps<"/dosen/profil/[nidn]">) {
  const { nidn } = await props.params;
  const dosen = await findDosen(decodeURIComponent(nidn));
  if (!dosen) notFound();

  const initials = dosen.nama
    .replace(/(Prof|Dr|Ir)\.\s*/g, "")
    .split(/[\s,]+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  return (
    <>
      <section className={`${cardClassName} relative flex flex-wrap items-start gap-6 overflow-hidden p-[33px]`}>
        <div className="absolute -right-16 -top-16 size-32 rounded-bl-full bg-[rgba(0,74,198,0.05)]" />

        <div className="relative shrink-0">
          <div className="flex size-40 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#eaedff] p-1 shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)]">
            {dosen.foto ? (
              <img src={dosen.foto} alt={dosen.nama} className="size-full rounded-full object-cover" />
            ) : (
              <span className="font-jakarta text-4xl font-bold text-[#004ac6]">{initials}</span>
            )}
          </div>
          <span
            className={`absolute bottom-2 right-2 size-6 rounded-full border-2 border-white ${
              dosen.status === "Aktif" ? "bg-[#22c55e]" : "bg-[#ba1a1a]"
            }`}
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="font-jakarta text-[30px] font-bold leading-9 text-[#131b2e]">{dosen.nama}</h2>
            <span
              className={`rounded-full px-2.5 py-0.5 font-inter text-xs font-semibold leading-4 ${
                dosen.status === "Aktif" ? "bg-[#dcfce7] text-[#166534]" : "bg-[#ffdad6] text-[#93000a]"
              }`}
            >
              {dosen.status}
            </span>
          </div>
          <p className="font-inter text-lg font-semibold leading-7 text-[#004ac6]">NIDN: {dosen.nidn}</p>
          <div className="flex flex-wrap gap-4">
            <span className="flex items-center gap-1 font-inter text-sm font-medium leading-5 text-[#434655]">
              <img src="/dosen/detail/icon-fakultas.svg" alt="" className="size-[13.333px]" />
              {dosen.fakultasLengkap}
            </span>
            <span className="flex items-center gap-1 font-inter text-sm font-medium leading-5 text-[#434655]">
              <img src="/dosen/detail/icon-prodi.svg" alt="" className="h-[13.333px] w-[12.667px]" />
              {dosen.prodi}
            </span>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <QuickStat
          icon={<img src="/dosen/detail/icon-stat-publikasi.svg" alt="" className="size-[50.667px]" />}
          label="Total Publikasi"
          value={dosen.totalPublikasi}
        />
        <QuickStat
          icon={<img src="/dosen/detail/icon-stat-hindex.svg" alt="" className="size-12" />}
          label="H-Index Scopus"
          value={dosen.hIndex}
        />
        <QuickStat
          icon={<img src="/dosen/detail/icon-stat-sinta.svg" alt="" className="h-[49.333px] w-[50.667px]" />}
          label="Sinta Score"
          value={dosen.sintaScore}
        />
        <QuickStat
          icon={<img src="/dosen/detail/icon-stat-jabatan.svg" alt="" className="h-[52px] w-[45.333px]" />}
          label="Jabatan"
          value={dosen.jabatan}
        />
      </section>

      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6">
          <div className={`${cardClassName} flex flex-col gap-4 p-[17px]`}>
            <SectionTitle icon={<img src="/dosen/detail/icon-data-pribadi.svg" alt="" className="size-4" />}>
              Data Pribadi
            </SectionTitle>
            <div className="flex flex-col gap-4">
              <InfoRow label="NIK" value={dosen.nik} />
              <InfoRow label="Jenis Kelamin" value={dosen.jenisKelamin} />
              <InfoRow label="Tempat / Tanggal Lahir" value={dosen.ttl} />
              <InfoRow label="Alamat" value={dosen.alamat} last />
            </div>
          </div>

          <div className={`${cardClassName} flex flex-col gap-4 p-[17px]`}>
            <SectionTitle
              icon={<img src="/dosen/detail/icon-keahlian.svg" alt="" className="h-5 w-[19.012px]" />}
            >
              Keahlian
            </SectionTitle>
            <div className="flex flex-wrap gap-2">
              {dosen.keahlian.map((item, index) => (
                <span
                  key={`${item}-${index}`}
                  className="rounded-full bg-[#eaedff] px-3 py-1 font-inter text-xs font-semibold leading-4 text-[#434655]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-2">
          <div className={`${cardClassName} overflow-hidden`}>
            <div className="border-b border-[rgba(195,198,215,0.3)] px-4 pb-[17px] pt-4">
              <SectionTitle icon={<img src="/dosen/detail/icon-pendidikan.svg" alt="" className="h-4 w-[19.5px]" />}>
                Riwayat Pendidikan
              </SectionTitle>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left font-inter text-sm leading-5">
                <thead className="bg-[#f2f3ff]">
                  <tr className="font-semibold text-[#434655]">
                    <th className="w-[140px] px-6 py-3">Gelar</th>
                    <th className="px-6 py-3">Perguruan Tinggi</th>
                    <th className="w-[130px] px-6 py-3">
                      Tahun
                      <br />
                      Lulus
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {dosen.pendidikan.map((row, index) => (
                    <tr key={`${row.gelar}-${index}`} className="border-t border-[rgba(195,198,215,0.3)] first:border-t-0">
                      <td className="px-6 py-4 font-bold text-[#004ac6]">{row.gelar}</td>
                      <td className="px-6 py-4 text-[#131b2e]">{row.perguruanTinggi}</td>
                      <td className="px-6 py-4 text-[#131b2e]">{row.tahunLulus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className={`${cardClassName} overflow-hidden`}>
            <div className="flex items-center justify-between border-b border-[rgba(195,198,215,0.3)] px-4 pb-[17px] pt-4">
              <SectionTitle icon={<img src="/dosen/detail/icon-publikasi.svg" alt="" className="size-[18px]" />}>
                Publikasi Terakhir
              </SectionTitle>
              <Link href="#" className="font-inter text-sm font-bold leading-5 text-[#004ac6] hover:underline">
                Lihat Semua
              </Link>
            </div>
            <div className="flex flex-col gap-4 p-4">
              {dosen.publikasi.map((item, index) => (
                <div key={`${item.judul}-${index}`} className="flex gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-[#eaedff] font-inter text-base font-bold text-[#434655]">
                    {item.tahun}
                  </span>
                  <div className="flex flex-col gap-1">
                    <h4 className="font-jakarta text-base font-bold leading-[22px] text-[#131b2e]">{item.judul}</h4>
                    <p className="font-inter text-xs leading-4 text-[#434655]">{item.jurnal}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 border-t border-[rgba(195,198,215,0.3)] bg-[rgba(242,243,255,0.5)] px-4 pb-4 pt-[17px]">
              <img src="/dosen/detail/icon-sync.svg" alt="" className="size-[9.333px]" />
              <p className="font-inter text-xs font-medium leading-4 text-[#434655]">
                Terakhir sinkronisasi dengan SINTA &amp; Scopus pada: 20 Oktober 2026
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="pt-6">
        <Link
          href="/dosen/profil"
          className="inline-flex items-center gap-2 rounded-lg border border-[#6f7a71] px-[25px] py-[11px] font-manrope text-base leading-6 text-[#446464] hover:bg-white"
        >
          <img src="/dosen/detail/icon-back-arrow.svg" alt="" className="size-4" />
          Kembali
        </Link>
      </div>
    </>
  );
}
