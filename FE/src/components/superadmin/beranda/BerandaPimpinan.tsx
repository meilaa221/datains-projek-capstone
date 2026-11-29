import { PageHero } from "@/components/layout/PageHero";
import { ChartView } from "@/components/charts/ChartView";
import { AlertIcon, CheckCircleIcon, ChevronRightIcon, DatabaseIcon, EyeIcon } from "@/components/shared/LineIcons";
import { waktuRelatif } from "@/components/superadmin/sumber-data/data";
import { PintasanCepat } from "./bagian";
import { sinkronTerakhir, type DataBeranda } from "./data";

const judulBagian = "font-inter text-sm font-bold uppercase tracking-[0.6px] text-[#446464]";

/** Kabar singkat kesegaran data, tanpa istilah teknis. */
function KesegaranData({ sumber }: { sumber: DataBeranda["sumber"] }) {
  const aktif = sumber.filter((item) => item.aktif);
  const bermasalah = aktif.filter((item) => item.status === "GANGGUAN");
  const aman = bermasalah.length === 0;
  return (
    <section
      className={`flex flex-wrap items-center gap-3 rounded-xl border px-5 py-4 ${aman ? "border-[#bbf7d0] bg-[#f0fdf4]" : "border-[#fde68a] bg-[#fffbeb]"}`}
      suppressHydrationWarning
    >
      {aman ? <CheckCircleIcon className="size-5 shrink-0 text-[#16a34a]" /> : <AlertIcon className="size-5 shrink-0 text-[#d97706]" />}
      <p className="flex-1 font-inter text-sm leading-6 text-[#191c1d]">
        <strong>Data terakhir diperbarui {waktuRelatif(sinkronTerakhir(sumber)).toLowerCase()}.</strong>{" "}
        {aktif.length === 0
          ? "Belum ada sistem kampus yang tersambung; angka di dashboard berasal dari data yang diisi manual."
          : aman
            ? `Semua ${aktif.length} sistem kampus tersambung dan diperbarui otomatis.`
            : `${bermasalah.map((item) => item.nama).join(", ")} sedang tidak bisa dihubungi, jadi angka dari sistem itu mungkin belum yang terbaru.`}
      </p>
    </section>
  );
}

function AngkaUtama({ daftar }: { daftar: DataBeranda["angkaUtama"] }) {
  return (
    <section aria-labelledby="judul-angka-utama" className="flex flex-col gap-3">
      <h2 id="judul-angka-utama" className={judulBagian}>
        Angka Utama
      </h2>
      {daftar.length ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {daftar.map((chart, index) => (
            <div key={`${chart.judul}-${index}`} className="min-w-0">
              <ChartView chart={chart} />
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-[#bfc9c1] bg-white px-6 py-8 text-center font-inter text-sm text-[#6b7280]">
          Belum ada angka ringkasan di halaman utama dashboard. Minta admin Datains menambahkan Kartu Angka di halaman Beranda dashboard.
        </p>
      )}
    </section>
  );
}

/** Satu kartu per menu dashboard, lengkap dengan submenunya; dibuka di tab baru. */
function PintuDashboard({ menu }: { menu: DataBeranda["menuDashboard"] }) {
  if (!menu.length) return null;
  return (
    <section aria-labelledby="judul-pintu-dashboard" className="flex flex-col gap-3">
      <h2 id="judul-pintu-dashboard" className={judulBagian}>
        Buka Dashboard
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {menu.map((item) => {
          const tujuan = item.path ?? item.children.find((child) => child.path)?.path ?? "/";
          return (
            <article key={item.id} className="flex h-full flex-col rounded-xl border border-[#d1d5db] bg-white">
              <a href={tujuan} target="_blank" rel="noreferrer" className="group flex items-center gap-3 px-5 py-4 hover:bg-[#f9fefb]">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#064e3b]">
                  {item.ikon ? <img src={`/shared/nav-${item.ikon}.svg`} alt="" className="size-5" /> : <EyeIcon className="size-5 text-white" />}
                </span>
                <span className="flex-1 font-inter text-base font-semibold text-[#191c1d]">{item.label}</span>
                <ChevronRightIcon className="size-4 text-[#9ca3af] transition-transform group-hover:translate-x-0.5" />
              </a>
              {item.children.length ? (
                <ul className="flex flex-wrap gap-2 border-t border-[#eceeef] px-5 py-3">
                  {item.children
                    .filter((child) => child.path)
                    .map((child) => (
                      <li key={child.id}>
                        <a
                          href={child.path!}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-block rounded-full bg-[#f0fdf4] px-3 py-1 font-inter text-xs font-semibold text-[#005032] hover:bg-[#dcfce7]"
                        >
                          {child.label}
                        </a>
                      </li>
                    ))}
                </ul>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}

/** Beranda untuk peran Pimpinan (Rektor/Wakil Rektor/Dekan): ringkasan untuk dibaca, tanpa istilah teknis. */
export function BerandaPimpinan({
  nama,
  namaUniversitas,
  tahunAkademik,
  data,
}: {
  nama: string;
  namaUniversitas: string;
  tahunAkademik: string;
  data: DataBeranda;
}) {
  return (
    <>
      <PageHero
        eyebrow={`Tahun Akademik ${tahunAkademik}`}
        title={`Selamat datang, ${nama}`}
        description={`Ringkasan data ${namaUniversitas}. Semua angka diambil langsung dari sistem kampus dan diperbarui otomatis.`}
      />

      <KesegaranData sumber={data.sumber} />

      <AngkaUtama daftar={data.angkaUtama} />

      <PintuDashboard menu={data.menuDashboard} />

      <PintasanCepat
        daftar={[
          { judul: "Lihat dashboard lengkap", keterangan: "buka dashboard di tab baru", href: "/", ikon: <EyeIcon className="size-5" />, luar: true },
          {
            judul: "Lihat & unduh dataset",
            keterangan: `${data.jumlahDataset} dataset, bisa diunduh ke Excel`,
            href: "/superadmin/data",
            ikon: <DatabaseIcon className="size-5" />,
          },
        ]}
      />
    </>
  );
}
