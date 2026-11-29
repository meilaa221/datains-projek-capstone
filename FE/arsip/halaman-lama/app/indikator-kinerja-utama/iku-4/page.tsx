import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHero } from "@/components/layout/PageHero";
import { OverviewCard } from "@/components/indikator-kinerja-utama/OverviewCard";
import { YearSelector } from "@/components/indikator-kinerja-utama/YearSelector";
import { DetailTable } from "@/components/indikator-kinerja-utama/DetailTable";

const headers = [
  "No",
  "Sasaran",
  "Indikator Kinerja Utama",
  "Uraian Penjelasan",
  "Jumlah Kuantitatif",
  "Jumlah/Persentase",
  "Sumber Data",
  "Keterangan Lanjut",
  "Terakhir Diupdate",
];

const rows = [
  [
    "1",
    "Peningkatan rekognisi internasional dosen melalui publikasi ilmiah",
    "Jurnal ilmiah, buku akademik, dan chapter dalam buku akademik",
    "Publikasi terindeks lembaga global bereputasi, dipresentasikan pada konferensi internasional, atau diterbitkan pada media dengan pembaca internasional",
    "…. Dosen",
    "….%",
    "Scopus, WoS, SINTA, LPPM",
    "Dibuktikan dengan artikel, prosiding, atau sertifikat seminar internasional",
    "….",
  ],
  [
    "2",
    "Peningkatan kontribusi akademik global dosen",
    "Karya rujukan (handbook, guideline, manual, textbook, monograf, ensiklopedia, kamus)",
    "Diterbitkan penerbit internasional dan digunakan komunitas akademik internasional",
    "…. Dosen",
    "….%",
    "LPPM, Fakultas",
    "Memiliki ISBN dan bukti penggunaan internasional",
    "….",
  ],
  [
    "3",
    "Peningkatan rekognisi melalui pembelajaran global",
    "Studi Kasus",
    "Digunakan sebagai bahan pembelajaran atau penelitian pada perguruan tinggi luar negeri",
    "…. Dosen",
    "….%",
    "Fakultas, LPPM",
    "Dibuktikan dengan surat penggunaan atau kerja sama akademik",
    "….",
  ],
  [
    "4",
    "Peningkatan implementasi hasil penelitian",
    "Laporan penelitian untuk mitra",
    "Penelitian diterapkan oleh lembaga pemerintah, perusahaan, organisasi internasional atau multilateral",
    "…. Dosen",
    "….%",
    "LPPM, Mitra",
    "Terdapat bukti implementasi hasil penelitian",
    "….",
  ],
  [
    "5",
    "Peningkatan hilirisasi hasil riset",
    "Produk fisik, digital, dan algoritme (termasuk prototipe)",
    "Mendapat penghargaan internasional, digunakan institusi asing, atau memiliki kemitraan internasional",
    "…. Dosen",
    "….%",
    "HKI, LPPM",
    "Produk telah digunakan atau diadopsi pihak luar negeri",
    "….",
  ],
  [
    "6",
    "Peningkatan inovasi melalui kolaborasi internasional",
    "Pengembangan invensi dengan mitra",
    "Invensi dikembangkan bersama mitra internasional atau multinasional",
    "…. Dosen",
    "….%",
    "LPPM, Kerja Sama",
    "Terdapat dokumen kerja sama dan luaran bersama",
    "….",
  ],
  [
    "7",
    "Peningkatan rekognisi internasional bidang seni",
    "Visual, audio, audio-visual, pertunjukan (performance)",
    "Karya dipamerkan, dipertunjukkan, atau memperoleh penghargaan internasional",
    "…. Dosen",
    "….%",
    "Fakultas, LPPM",
    "Terdapat katalog pameran, festival, atau penghargaan internasional",
    "….",
  ],
  [
    "8",
    "Peningkatan rekognisi internasional bidang desain",
    "Desain konsep, desain produk, desain komunikasi visual, desain arsitektur, desain kriya",
    "Karya tercantum pada katalog internasional, dipamerkan, atau memperoleh penghargaan internasional",
    "…. Dosen",
    "….%",
    "Fakultas, HKI",
    "Dibuktikan dengan katalog atau sertifikat penghargaan",
    "….",
  ],
  [
    "9",
    "Peningkatan pelestarian budaya yang diakui internasional",
    "Karya preservasi (contoh: modernisasi seni tari daerah)",
    "Mendapat pendanaan internasional, ditampilkan pada festival internasional, atau memperoleh penghargaan internasional",
    "…. Dosen",
    "….%",
    "Fakultas, LPPM",
    "Dibuktikan dengan dokumentasi kegiatan dan penghargaan",
    "….",
  ],
];

export default function Iku4Page() {
  return (
    <DashboardShell>
      <PageHero
        eyebrow="Tahun Akademik 2025/2026"
        title="IKU 4 - Rekognisi Dosen"
        description="Jumlah dosen yang memperoleh rekognisi internasional melalui publikasi, penelitian, inovasi, karya seni, desain, atau preservasi budaya."
        descriptionClassName="max-w-3xl pt-2 font-manrope text-base leading-[26px] text-[#3f4942]"
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <section className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <OverviewCard
            label="Capaian IKU 4"
            value="67%"
            valueColorClassName="text-[#005032]"
            icon={
              <div className="flex size-10 items-center justify-center rounded-full bg-[#dcfce7]">
                <img
                  src="/indikator-kinerja-utama/detail/icon-check-circle.svg"
                  alt=""
                  style={{ width: 18, height: 20 }}
                />
              </div>
            }
            progress={{ percent: 67, colorClassName: "bg-[#005032]" }}
            caption="Target Pencapaian Keseluruhan"
          />
          <OverviewCard
            label="Kategori Rekognisi"
            value="9"
            icon={
              <img src="/indikator-kinerja-utama/detail/icon-star.svg" alt="" className="size-10" />
            }
            caption="Publikasi hingga preservasi budaya"
          />
          <OverviewCard
            label="Sumber Utama"
            value="95"
            icon={
              <img
                src="/indikator-kinerja-utama/detail/icon-document.svg"
                alt=""
                className="size-10"
              />
            }
            caption="Diterima jenjang lebih tinggi"
          />
          <OverviewCard
            label="Periode Update"
            value="Tahunan"
            icon={
              <div className="flex size-10 items-center justify-center rounded-full bg-[rgba(0,80,50,0.1)]">
                <img
                  src="/indikator-kinerja-utama/detail/icon-stat-period.svg"
                  alt=""
                  style={{ width: 18, height: 20 }}
                />
              </div>
            }
            caption="Siklus pelaporan berkala"
          />
        </section>

        <YearSelector />
      </div>

      <DetailTable headers={headers} rows={rows} />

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
