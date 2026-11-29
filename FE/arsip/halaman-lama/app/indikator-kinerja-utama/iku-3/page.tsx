import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { OverviewCard } from "@/components/indikator-kinerja-utama/OverviewCard";
import { YearSelector } from "@/components/indikator-kinerja-utama/YearSelector";
import { SectionBanner } from "@/components/indikator-kinerja-utama/SectionBanner";
import { DetailTable } from "@/components/indikator-kinerja-utama/DetailTable";

const headers = [
  "No",
  "Sasaran",
  "Indikator Kinerja Utama",
  "Uraian Penjelasan",
  "Jumlah Kuantitatif",
  "Sumber Data",
  "Keterangan Lanjut",
  "Terakhir Diupdate",
];

const magangRows = [
  [
    "1.1",
    "Meningkatkan pengalaman kerja mahasiswa D3",
    "Magang atau Praktek Kerja D3",
    "Mahasiswa D3 mengikuti magang pada perusahaan swasta, startup, UMKM, organisasi nirlaba, pemerintah, BUMN/BUMD, atau organisasi multilateral.",
    "Jumlah mahasiswa D3 magang",
    "MBKM, PDDIKTI",
    "Mendapat pengakuan SKS dan dosen pembimbing",
    "Tahunan",
  ],
  [
    "1.2",
    "Meningkatkan pengalaman kerja mahasiswa S1",
    "Magang atau Praktek Kerja",
    "Mahasiswa S1 mengikuti kegiatan magang sesuai ketentuan MBKM.",
    "Jumlah mahasiswa S1 magang",
    "MBKM, PDDIKTI",
    "Mendapat pengakuan SKS dan dosen pembimbing",
    "Tahunan",
  ],
  [
    "1.3",
    "Meningkatkan pengalaman kerja mahasiswa S2",
    "Magang atau Praktek Kerja S2",
    "Mahasiswa S2 mengikuti kegiatan magang sesuai ketentuan MBKM.",
    "Jumlah mahasiswa S2 magang",
    "MBKM, PDDIKTI",
    "Tidak termasuk magang wajib pada program vokasi",
    "Tahunan",
  ],
  [
    "1.4",
    "Meningkatkan pengalaman kerja mahasiswa S3",
    "Magang atau Praktek Kerja S3",
    "Mahasiswa S3 mengikuti kegiatan magang sesuai ketentuan MBKM.",
    "Jumlah mahasiswa S3x1 magang",
    "MBKM, PDDIKTI",
    "Mendapat pengakuan SKS",
    "Tahunan",
  ],
];
const magangTotal = ["", "", "", "Total", "Jumlah mahasiswa magang d3, s1, s2, s3", "", "", ""];

const berdampakRows = [
  [
    "2.1",
    "Meningkatkan kontribusi sosial mahasiswa D3",
    "Program Mahasiswa Berdampak D3",
    "Mahasiswa S1 mengikuti program sosial, pengabdian masyarakat, pemberdayaan ekonomi rakyat, atau pembangunan infrastruktur masyarakat.",
    "Jumlah mahasiswa S1 peserta program",
    "MBKM, PDDIKTI",
    "Mendapat pengakuan SKS",
    "Tahunan",
  ],
  [
    "2.2",
    "Meningkatkan kontribusi sosial mahasiswa S1",
    "Program Mahasiswa Berdampak S1",
    "Mahasiswa D4 mengikuti program sosial dan pemberdayaan masyarakat.",
    "Jumlah mahasiswa D4 peserta program",
    "MBKM, PDDIKTI",
    "Mendapat pengakuan SKS",
    "Tahunan",
  ],
  [
    "2.3",
    "Meningkatkan kontribusi sosial mahasiswa S2",
    "Program Mahasiswa Berdampak S2",
    "Mahasiswa D3 mengikuti program sosial dan pemberdayaan masyarakat.",
    "Jumlah mahasiswa D3 peserta program",
    "MBKM, PDDIKTI",
    "Mendapat pengakuan SKS",
    "Tahunan",
  ],
  [
    "2.4",
    "Meningkatkan kontribusi sosial mahasiswa S3",
    "Program Mahasiswa Berdampak S3",
    "Mahasiswa D2 mengikuti program sosial dan pemberdayaan masyarakat.",
    "Jumlah mahasiswa D2 peserta program",
    "MBKM, PDDIKTI",
    "Mendapat pengakuan SKS",
    "Tahunan",
  ],
];
const berdampakTotal = [
  "",
  "",
  "",
  "Total",
  "Jumlah mahasiswa program magang berdampak d3, s1, s2, s3",
  "",
  "",
  "",
];

const pertukaranRows = [
  [
    "3.1",
    "Meningkatkan mobilitas akademik mahasiswa D3",
    "Pertukaran Pelajar D3",
    "Mahasiswa D3 mengikuti perkuliahan di perguruan tinggi lain dalam atau luar negeri.",
    "Jumlah mahasiswa S1 peserta pertukaran",
    "Sistem Akademik, MBKM",
    "Berdasarkan kerja sama perguruan tinggi",
    "Tahunan",
  ],
  [
    "3.2",
    "Meningkatkan mobilitas akademik mahasiswa S1",
    "Pertukaran Pelajar S1",
    "Mahasiswa S1 mengikuti perkuliahan di perguruan tinggi lain dalam atau luar negeri.",
    "Jumlah mahasiswa S1 peserta pertukaran",
    "Sistem Akademik, MBKM",
    "Berdasarkan kerja sama perguruan tinggi",
    "Tahunan",
  ],
  [
    "3.3",
    "Meningkatkan mobilitas akademik mahasiswa S2",
    "Pertukaran Pelajar S2",
    "Mahasiswa S2 mengikuti perkuliahan di perguruan tinggi lain dalam atau luar negeri.",
    "Jumlah mahasiswa S2 peserta pertukaran",
    "Sistem Akademik, MBKM",
    "Berdasarkan kerja sama perguruan tinggi",
    "Tahunan",
  ],
  [
    "3.4",
    "Meningkatkan mobilitas akademik mahasiswa S3",
    "Pertukaran Pelajar S3",
    "Mahasiswa S3 mengikuti perkuliahan di perguruan tinggi lain dalam atau luar negeri.",
    "Jumlah mahasiswa S3 peserta pertukaran",
    "Sistem Akademik, MBKM",
    "Berdasarkan kerja sama perguruan tinggi",
    "Tahunan",
  ],
];
const pertukaranTotal = [
  "",
  "",
  "",
  "Total",
  "Jumlah mahasiswa D3, S1, S2, S3 peserta pertukaran",
  "",
  "",
  "",
];

const risetRows = [
  [
    "4.1",
    "Meningkatkan keterlibatan penelitian mahasiswa D3",
    "Penelitian atau Riset D3",
    "Mahasiswa D3 melakukan penelitian bersama dosen, lembaga riset, industri, atau pemerintah.",
    "Jumlah mahasiswa D3 penelitian",
    "LPPM, MBKM",
    "Mendapat pengakuan SKS",
    "Tahunan",
  ],
  [
    "4.2",
    "Meningkatkan keterlibatan penelitian mahasiswa S1",
    "Penelitian atau Riset S1",
    "Mahasiswa S1 melakukan penelitian bersama dosen atau mitra eksternal.",
    "Jumlah mahasiswa S1 penelitian",
    "LPPM, MBKM",
    "Mendapat pengakuan SKS",
    "Tahunan",
  ],
  [
    "4.3",
    "Meningkatkan keterlibatan penelitian mahasiswa S2",
    "Penelitian atau Riset S2",
    "Mahasiswa S2 melakukan penelitian bersama dosen atau mitra eksternal.",
    "Jumlah mahasiswa S2 penelitian",
    "LPPM, MBKM",
    "Mendapat pengakuan SKS",
    "Tahunan",
  ],
  [
    "4.4",
    "Meningkatkan keterlibatan penelitian mahasiswa S3",
    "Penelitian atau Riset S3",
    "Mahasiswa S3 melakukan penelitian bersama dosen atau mitra eksternal.",
    "Jumlah mahasiswa S3 penelitian",
    "LPPM, MBKM",
    "Mendapat pengakuan SKS",
    "Tahunan",
  ],
];
const risetTotal = ["", "", "", "Total", "Jumlah mahasiswa D3, S1, S2, S3 penelitian", "", "", ""];

const prestasiRows = [
  [
    "5.1",
    "Meningkatkan prestasi mahasiswa D3",
    "Prestasi Mahasiswa D3",
    "Mahasiswa D3 meraih prestasi minimal tingkat provinsi, nasional, atau internasional.",
    "Jumlah mahasiswa D3 berprestasi",
    "Sistem Kemahasiswaan",
    "Dibuktikan sertifikat yang divalidasi prodi",
    "Tahunan",
  ],
  [
    "5.2",
    "Meningkatkan prestasi mahasiswa S1",
    "Prestasi Mahasiswa S1",
    "Mahasiswa S1 meraih prestasi minimal tingkat provinsi, nasional, atau internasional.",
    "Jumlah mahasiswa S1 berprestasi",
    "Sistem Kemahasiswaan",
    "Dibuktikan sertifikat yang divalidasi prodi",
    "Tahunan",
  ],
  [
    "5.3",
    "Meningkatkan prestasi mahasiswa S2",
    "Prestasi Mahasiswa S2",
    "Mahasiswa S2 meraih prestasi minimal tingkat provinsi, nasional, atau internasional.",
    "Jumlah mahasiswa S2 berprestasi",
    "Sistem Kemahasiswaan",
    "Dibuktikan sertifikat yang divalidasi prodi",
    "Tahunan",
  ],
  [
    "5.4",
    "Meningkatkan prestasi mahasiswa S3",
    "Prestasi Mahasiswa S3",
    "Mahasiswa S3 meraih prestasi minimal tingkat provinsi, nasional, atau internasional.",
    "Jumlah mahasiswa S3 berprestasi",
    "Sistem Kemahasiswaan",
    "Dibuktikan sertifikat yang divalidasi prodi",
    "Tahunan",
  ],
];
const prestasiTotal = ["", "", "", "Total", "Jumlah mahasiswa D3, S1, S2, S3 berprestasi", "", "", ""];

export default function Iku3Page() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="IKU 3 - Aktivitas Mahasiswa"
        description="Persentase mahasiswa D3, S1, S2, dan S3 yang berkegiatan atau meraih prestasi diluar perkuliahan."
        descriptionClassName="max-w-3xl pt-2 font-manrope text-base leading-[26px] text-[#3f4942]"
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <section className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <OverviewCard
            label="Capaian IKU 3"
            value="79%"
            valueColorClassName="text-[#005032]"
            icon={
              <img
                src="/indikator-kinerja-utama/iku-2/icon-capaian.svg"
                alt=""
                className="size-5"
              />
            }
            progress={{ percent: (79 / 80) * 100, colorClassName: "bg-[#005032]" }}
            caption="/ 80% Target"
          />
          <OverviewCard
            label="Kategori Kegiatan"
            value="5"
            icon={
              <div className="flex size-10 items-center justify-center rounded-full bg-[rgba(0,80,50,0.1)]">
                <img
                  src="/indikator-kinerja-utama/detail/icon-category-grid.svg"
                  alt=""
                  style={{ width: 19, height: 20 }}
                />
              </div>
            }
            caption={
              <>
                <span className="block">Jenis Aktivitas</span>
                <span className="mt-1 block text-[#3f4942]">
                  Magang, Berdampak, Pertukaran, Riset, Prestasi
                </span>
              </>
            }
          />
          <OverviewCard
            label="Jenjang Tercakup"
            value="4"
            icon={
              <div className="flex size-10 items-center justify-center rounded-full bg-[rgba(198,233,233,0.3)]">
                <img
                  src="/indikator-kinerja-utama/iku-2/icon-lanjutan-studi.svg"
                  alt=""
                  style={{ width: 22, height: 18 }}
                />
              </div>
            }
            caption={
              <>
                <span className="block pb-1">Level Pendidikan</span>
                <span className="flex gap-1">
                  {["D3", "S1", "S2", "S3"].map((level) => (
                    <span
                      key={level}
                      className="rounded bg-[#f2f4f5] px-1.5 py-0.5 text-[10px] font-bold text-[#3f4942]"
                    >
                      {level}
                    </span>
                  ))}
                </span>
              </>
            }
          />
          <OverviewCard
            label="Periode Update"
            value="Tahunan"
            icon={
              <img
                src="/indikator-kinerja-utama/detail/icon-stat-period.svg"
                alt=""
                className="size-5"
              />
            }
            caption="Sumber: MBKM & PDDikti"
          />
        </section>

        <YearSelector />
      </div>

      <div className="flex flex-col gap-3">
        <SectionBanner title="Kriteria Magang atau Praktek Kerja" />
        <DetailTable headers={headers} rows={magangRows} totalRow={magangTotal} />
      </div>

      <div className="flex flex-col gap-3">
        <SectionBanner title="Kriteria Program Mahasiswa Berdampak" />
        <DetailTable headers={headers} rows={berdampakRows} totalRow={berdampakTotal} />
      </div>

      <div className="flex flex-col gap-3">
        <SectionBanner title="Kriteria Pertukaran Pelajar" />
        <DetailTable headers={headers} rows={pertukaranRows} totalRow={pertukaranTotal} />
      </div>

      <div className="flex flex-col gap-3">
        <SectionBanner title="Kriteria Penelitian atau Riset" />
        <DetailTable headers={headers} rows={risetRows} totalRow={risetTotal} />
      </div>

      <div className="flex flex-col gap-3">
        <SectionBanner title="Kriteria Prestasi Mahasiswa" />
        <DetailTable headers={headers} rows={prestasiRows} totalRow={prestasiTotal} />
      </div>

      <Link
        href="/indikator-kinerja-utama"
        className="flex w-fit items-center gap-2 rounded-lg border border-[#6f7a71] px-6 py-2.5 font-manrope text-base text-[#446464]"
      >
        <img src="/indikator-kinerja-utama/detail/icon-back-arrow.svg" alt="" className="size-4" />
        Kembali
      </Link>
    </DashboardShell>
  );
}
