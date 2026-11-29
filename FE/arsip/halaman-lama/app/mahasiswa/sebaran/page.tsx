import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { FilterBar } from "@/components/mahasiswa/FilterBar";
import { IndonesiaMap } from "@/components/mahasiswa/IndonesiaMap";

const provinces = [
  { name: "DKI Jakarta", value: 15420 },
  { name: "Jawa Barat", value: 13890 },
  { name: "Jawa Tengah", value: 12450 },
  { name: "Jawa Timur", value: 11210 },
  { name: "Daerah Istimewa Yogyakarta", value: 7650 },
  { name: "Banten", value: 5430 },
  { name: "Sumatera Utara", value: 4210 },
  { name: "Sumatera Barat", value: 1980 },
  { name: "Riau", value: 1840 },
  { name: "Kepulauan Riau", value: 1420 },
  { name: "Jambi", value: 1150 },
  { name: "Sumatera Selatan", value: 2310 },
  { name: "Kepulauan Bangka Belitung", value: 890 },
  { name: "Bengkulu", value: 920 },
  { name: "Lampung", value: 1640 },
  { name: "Bali", value: 2120 },
  { name: "Nusa Tenggara Barat", value: 1280 },
  { name: "Nusa Tenggara Timur", value: 1450 },
  { name: "Kalimantan Barat", value: 980 },
  { name: "Kalimantan Tengah", value: 850 },
  { name: "Kalimantan Selatan", value: 1120 },
  { name: "Kalimantan Timur", value: 1540 },
  { name: "Kalimantan Utara", value: 420 },
  { name: "Sulawesi Utara", value: 890 },
  { name: "Gorontalo", value: 450 },
  { name: "Sulawesi Tengah", value: 720 },
  { name: "Sulawesi Barat", value: 410 },
  { name: "Sulawesi Selatan", value: 3890 },
  { name: "Sulawesi Tenggara", value: 820 },
  { name: "Maluku", value: 640 },
  { name: "Maluku Utara", value: 510 },
  { name: "Papua", value: 840 },
  { name: "Papua Barat", value: 480 },
  { name: "Papua Tengah", value: 320 },
  { name: "Papua Pegunungan", value: 280 },
  { name: "Papua Selatan", value: 210 },
  { name: "Papua Barat Daya", value: 240 },
];

// Displayed exactly as in the source design: "Ibu Kota Nusantara" appears in place of Aceh.
const displayRows = [...provinces, { name: "Ibu Kota Nusantara", value: 150 }];
const totalMahasiswa = displayRows.reduce((sum, p) => sum + p.value, 0);

export default function SebaranMahasiswaPage() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="Sebaran Mahasiswa"
        description="Menampilkan sebaran mahasiswa dari 38 provinsi sebagai gambaran jangkauan institusi."
        descriptionClassName="max-w-3xl pt-2 font-manrope text-base leading-[26px] text-[#3f4942]"
      />

      <FilterBar />

      <IndonesiaMap data={provinces} />
      <p className="text-xs text-slate-400">
        Batas wilayah: “Indonesia GeoJSON &amp; TopoJSON Maps (38 Provinces)” oleh denyherianto,
        CC BY 4.0. “Ibu Kota Nusantara” belum memiliki poligon batas tersendiri pada sumber data
        ini sehingga tidak diwarnai pada peta.
      </p>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#191c1d]">Tabel Sebaran Mahasiswa</h2>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
            38 Provinsi
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] border-collapse text-left">
            <thead>
              <tr className="bg-slate-50">
                <th className="w-16 px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                  No
                </th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                  Provinsi
                </th>
                <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-500">
                  Jumlah
                </th>
              </tr>
            </thead>
            <tbody>
              {displayRows.map((row, index) => (
                <tr key={row.name} className="border-b border-slate-100">
                  <td className="px-4 py-3 text-sm text-slate-500">{index + 1}</td>
                  <td className="px-4 py-3 text-sm font-medium text-[#191c1d]">{row.name}</td>
                  <td className="px-4 py-3 text-right text-sm text-slate-700">
                    {row.value.toLocaleString("id-ID")}
                  </td>
                </tr>
              ))}
              <tr className="bg-blue-50/60">
                <td className="px-4 py-4 text-sm font-bold text-[#191c1d]" colSpan={2}>
                  Total Mahasiswa
                </td>
                <td className="px-4 py-4 text-right text-sm font-bold text-[#191c1d]">
                  {totalMahasiswa.toLocaleString("id-ID")}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
