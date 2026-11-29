"use client";

import type { ReactNode } from "react";
import { SERIES_COLORS } from "@/components/charts/chart-utils";
import { gayaKartu, kartuGelap } from "@/components/charts/KartuAngka";
import {
  butuhKategori,
  formatKategori,
  GAYA_KARTU,
  GAYA_KARTU_LABEL,
  KOTAK_KARTU,
  KOTAK_KARTU_LABEL,
  TATA_LETAK_KARTU,
  TATA_LETAK_LABEL,
  type TampilanGrafik,
  type TataLetakKartu,
} from "@/lib/charts/tampilan";
import type { ChartResult, ChartTemplate } from "@/lib/charts/types";
import { IkonBootstrapInput, WarnaBebasInput } from "../IkonBootstrapInput";
import { TabelEditor } from "../halaman/TabelEditor";
import { Field, inputClassName, labelClassName } from "./isian";

function Pilihan<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`rounded-lg border px-3 py-1.5 font-inter text-xs font-semibold ${
            value === option.value ? "border-[#005032] bg-[#e3efe8] text-[#003421]" : "border-[#e1e3e4] bg-white text-[#404943] hover:border-[#9ca3af]"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Kartu mini untuk tombol pilihan desain; memakai gaya yang sama dengan Kartu Angka sungguhan. */
function KartuMini({ tampilan, tataLetak = tampilan.tataLetak }: { tampilan: TampilanGrafik; tataLetak?: TataLetakKartu }) {
  const { className, style } = gayaKartu(tampilan);
  const gelap = kartuGelap(tampilan.gaya);
  const titik = <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: gelap ? "rgba(255,255,255,0.35)" : tampilan.warna }} />;
  const garis = (w: string, tebal = false) => (
    <span
      className={`block rounded-full ${tebal ? "h-1.5" : "h-1"}`}
      style={{ width: w, backgroundColor: gelap ? "rgba(255,255,255,0.7)" : tebal ? "#003421" : "#9ca3af" }}
    />
  );
  return (
    <span
      className={`flex h-14 w-full gap-1.5 rounded-md p-2 ${className} ${tataLetak === "samping" ? "flex-row items-center" : "flex-col"} ${tataLetak === "tengah" ? "items-center" : ""}`}
      style={{ ...style, borderRadius: 8 }}
    >
      {titik}
      <span className={`flex flex-1 flex-col gap-1 ${tataLetak === "tengah" ? "items-center" : ""}`}>
        {garis("60%")}
        {garis("80%", true)}
      </span>
    </span>
  );
}

function PilihanBergambar<T extends string>({
  value,
  options,
  onChange,
  render,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  render: (value: T) => ReactNode;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`flex flex-col items-center gap-1.5 rounded-lg bg-[#f7f9f8] p-1.5 ${value === option.value ? "ring-2 ring-[#005032]" : "hover:bg-[#eef1ef]"}`}
        >
          {render(option.value)}
          <span className="text-center font-inter text-[10px] font-semibold leading-3 text-[#404943]">{option.label}</span>
        </button>
      ))}
    </div>
  );
}

/** Langkah "Atur Tampilan" di Pembuat Grafik; isinya menyesuaikan template. */
export function TampilanGrafikPanel({
  template,
  tampilan,
  result,
  judul,
  pembandingOptions,
  onChange,
  kolomKategori,
  dimensi,
  onDimensi,
  dataset,
}: {
  template: ChartTemplate;
  tampilan: TampilanGrafik;
  result: ChartResult;
  judul: string;
  pembandingOptions: { id: string; judul: string }[];
  onChange: (patch: Partial<TampilanGrafik>) => void;
  /** Kolom yang bisa dipakai sebagai kategori untuk format rata-rata/tertinggi/terendah. */
  kolomKategori: { key: string; label: string }[];
  dimensi: string | null;
  onDimensi: (dimensi: string | null) => void;
  /** Dataset grafik (kolomnya sudah termasuk kolom dataset gabungan), untuk editor kolom Tabel Rincian. */
  dataset: { id: string; nama: string; kolom: { key: string; label: string; tipe: string }[] };
}) {
  if (template === "RINCIAN") {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TabelEditor
          modeGrafik
          props={{ ...tampilan.tabel, sumber: "dataset", datasetId: dataset.id }}
          onChange={(tabel) => onChange({ tabel })}
          context={{ datasets: [dataset] }}
        />
        <Field label="Sembunyikan baris yang angkanya 0 di kolom" hint="Mis. SDG pilihan yang tidak dijalankan kampus tidak ikut tampil." wide>
          <select value={tampilan.sembunyikanNol} onChange={(event) => onChange({ sembunyikanNol: Number(event.target.value) })} className={inputClassName}>
            <option value={-1}>Tampilkan semua baris</option>
            {tampilan.tabel.kolom.map((kolom, index) => (
              <option key={index} value={index}>
                {kolom.label || `Kolom ${index + 1}`}
              </option>
            ))}
          </select>
        </Field>
      </div>
    );
  }

  if (template === "KPI") {
    return (
      <div className="grid grid-cols-2 gap-3">
        <Field label="Label kartu" hint="Kosongkan untuk memakai judul grafik." wide>
          <input
            value={tampilan.label}
            maxLength={120}
            placeholder={judul || "Total Mahasiswa"}
            onChange={(event) => onChange({ label: event.target.value })}
            className={inputClassName}
          />
        </Field>
        <div className="col-span-2 flex flex-col gap-2">
          <span className={labelClassName}>Ikon (Bootstrap Icons)</span>
          <IkonBootstrapInput value={tampilan.ikon} warna={tampilan.warna} onChange={(ikon) => onChange({ ikon })} />
        </div>
        <div className="col-span-2 flex flex-col gap-2">
          <span className={labelClassName}>Warna utama</span>
          <WarnaBebasInput label="Warna utama" value={tampilan.warna} onChange={(warna) => onChange({ warna })} />
        </div>
        <div className="col-span-2 flex flex-col gap-2">
          <span className={labelClassName}>Desain kartu</span>
          <PilihanBergambar
            value={tampilan.gaya}
            options={GAYA_KARTU.map((value) => ({ value, label: GAYA_KARTU_LABEL[value] }))}
            onChange={(gaya) => onChange({ gaya })}
            render={(gaya) => <KartuMini tampilan={{ ...tampilan, gaya, kotak: "standar" }} />}
          />
        </div>
        <div className="col-span-2 flex flex-col gap-2">
          <span className={labelClassName}>Gaya kotak</span>
          <PilihanBergambar
            value={tampilan.kotak}
            options={KOTAK_KARTU.map((value) => ({ value, label: KOTAK_KARTU_LABEL[value] }))}
            onChange={(kotak) => onChange({ kotak })}
            render={(kotak) => <KartuMini tampilan={{ ...tampilan, kotak }} />}
          />
          {tampilan.kotak === "tanpa" && kartuGelap(tampilan.gaya) ? (
            <span className="font-inter text-xs text-[#6b7280]">Desain gelap/berwarna tetap memakai latarnya.</span>
          ) : null}
        </div>
        <div className="col-span-2 flex flex-col gap-2">
          <span className={labelClassName}>Tata letak</span>
          <PilihanBergambar
            value={tampilan.tataLetak}
            options={TATA_LETAK_KARTU.map((value) => ({ value, label: TATA_LETAK_LABEL[value] }))}
            onChange={(tataLetak) => onChange({ tataLetak })}
            render={(tataLetak) => <KartuMini tampilan={tampilan} tataLetak={tataLetak} />}
          />
        </div>
        <Field label="Tampilkan sebagai" wide>
          <select
            value={tampilan.format}
            onChange={(event) => {
              const format = event.target.value as TampilanGrafik["format"];
              onChange({ format });
              // Kategori hanya dipakai format rata-rata/tertinggi/terendah; selain itu kartu menghitung seluruh data.
              if (!butuhKategori(format)) onDimensi(null);
              else if (!dimensi) onDimensi(kolomKategori[0]?.key ?? null);
            }}
            className={inputClassName}
          >
            <option value="angka">Angka apa adanya</option>
            <option value="persen">Persen (grafik ini ÷ pembanding × 100)</option>
            <option value="rasio">Rasio 1 : n (pembanding ÷ grafik ini)</option>
            <option value="rata-rata">Rata-rata nilai semua kategori (mis. rata-rata per jenjang)</option>
            <option value="tertinggi">Nama kategori dengan nilai tertinggi (mis. jenjang terbaik)</option>
            <option value="terendah">Nama kategori dengan nilai terendah (mis. perlu perhatian)</option>
          </select>
        </Field>
        {butuhKategori(tampilan.format) ? (
          <Field label="Kategori yang dibandingkan" hint="Nilai tiap kategori dihitung dengan Cara menghitung di langkah 2." wide>
            <select value={dimensi ?? ""} onChange={(event) => onDimensi(event.target.value || null)} className={inputClassName}>
              <option value="">Pilih kolom...</option>
              {kolomKategori.map((kolom) => (
                <option key={kolom.key} value={kolom.key}>
                  {kolom.label} ({kolom.key})
                </option>
              ))}
            </select>
          </Field>
        ) : null}
        {!butuhKategori(tampilan.format) ? (
          <Field
            label={tampilan.format === "angka" ? "Grafik pembanding (opsional)" : "Grafik pembanding"}
            hint={
              tampilan.format === "rasio"
                ? "Contoh: grafik ini Jumlah Dosen, pembanding Total Mahasiswa → 1:14."
                : tampilan.format === "persen"
                  ? "Contoh: grafik ini Lulusan Tepat Waktu, pembanding Total Lulusan."
                  : "Untuk {selisih} / {persen} di badge & keterangan, mis. pembanding = kartu yang sama untuk tahun lalu."
            }
            wide
          >
            <select value={tampilan.pembandingId} onChange={(event) => onChange({ pembandingId: event.target.value })} className={inputClassName}>
              <option value="">Pilih Kartu Angka lain...</option>
              {pembandingOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.judul}
                </option>
              ))}
            </select>
          </Field>
        ) : null}
        <Field label="Angka di belakang koma">
          <input
            type="number"
            min={0}
            max={4}
            value={tampilan.desimal}
            onChange={(event) => onChange({ desimal: Math.min(4, Math.max(0, Number(event.target.value) || 0)) })}
            className={inputClassName}
          />
        </Field>
        <Field label="Satuan (opsional)">
          <input
            value={tampilan.satuan}
            maxLength={40}
            placeholder="Orang"
            onChange={(event) => onChange({ satuan: event.target.value })}
            className={inputClassName}
          />
        </Field>
        <Field label="Badge (opsional)" hint="Boleh {selisih}, {persen}, {pembanding} — dihitung dari grafik pembanding.">
          <input
            value={tampilan.badge}
            maxLength={40}
            placeholder="Terverifikasi"
            onChange={(event) => onChange({ badge: event.target.value })}
            className={inputClassName}
          />
        </Field>
        <Field label="Ikon tren">
          <select value={tampilan.tren} onChange={(event) => onChange({ tren: event.target.value as TampilanGrafik["tren"] })} className={inputClassName}>
            <option value="">Tidak ada</option>
            <option value="naik">Naik</option>
            <option value="turun">Turun</option>
            <option value="otomatis">Otomatis (naik/turun dibanding grafik pembanding)</option>
          </select>
        </Field>
        <Field
          label="Keterangan bawah (opsional)"
          hint="Boleh {selisih}, {persen}, {pembanding}, dan {daftar:kolom} (mis. {daftar:jenjang} → D3 · S1 · S2)."
          wide
        >
          <input
            value={tampilan.keterangan}
            maxLength={200}
            placeholder="Disiplin aktif"
            onChange={(event) => onChange({ keterangan: event.target.value })}
            className={inputClassName}
          />
        </Field>
        {formatKategori(tampilan.format) ? (
          <label className="col-span-2 flex items-start gap-2 font-inter text-sm text-[#191c1d]">
            <input
              type="checkbox"
              checked={tampilan.nilaiKategori}
              onChange={(event) => onChange({ nilaiKategori: event.target.checked })}
              className="mt-0.5 size-4 accent-[#005032]"
            />
            <span>
              Tampilkan nilai kategori di keterangan
              <span className="block text-xs text-[#6b7280]">Mis. &quot;55,10%&quot; di bawah nama jenjang. Matikan bila yang penting hanya namanya.</span>
            </span>
          </label>
        ) : null}
        {tampilan.format !== "rasio" ? (
          <label className="col-span-2 flex items-start gap-2 font-inter text-sm text-[#191c1d]">
            <input
              type="checkbox"
              checked={tampilan.progres}
              onChange={(event) => onChange({ progres: event.target.checked })}
              className="mt-0.5 size-4 accent-[#005032]"
            />
            <span>
              Tampilkan bar progres
              <span className="block text-xs text-[#6b7280]">
                {tampilan.format === "persen" ? "Panjang bar = nilai persen." : "Nilai dibaca sebagai persen 0–100 (mis. tingkat pencapaian 87,7 → bar 87,7%)."}
              </span>
            </span>
          </label>
        ) : null}
      </div>
    );
  }

  if (template === "TABLE") return <p className="font-inter text-xs text-[#6b7280]">Tabel tidak memiliki pengaturan warna.</p>;

  // Batang & garis berwarna per seri; donut, progres, dan peta per kategori.
  const perKategori = template === "DONUT" || template === "PROGRES";
  const labels = (perKategori ? result.categories : result.series.map((series) => series.label)).slice(0, SERIES_COLORS.length);

  const centang = (label: string, checked: boolean, onToggle: (checked: boolean) => void) => (
    <label className="flex items-center gap-2 font-inter text-sm text-[#191c1d]">
      <input type="checkbox" checked={checked} onChange={(event) => onToggle(event.target.checked)} className="size-4 accent-[#005032]" />
      {label}
    </label>
  );

  return (
    <div className="flex flex-col gap-4">
      {template === "BAR" ? (
        <>
          <div className="flex flex-col gap-2">
            <span className={labelClassName}>Arah batang</span>
            <Pilihan
              value={tampilan.orientasi}
              options={[
                { value: "otomatis", label: "Otomatis" },
                { value: "tegak", label: "Tegak" },
                { value: "mendatar", label: "Mendatar" },
              ]}
              onChange={(orientasi) => onChange({ orientasi })}
            />
            <span className="font-inter text-xs text-[#6b7280]">
              Otomatis = mendatar bila nama kategori panjang atau jumlahnya banyak, agar nama tidak terpotong.
            </span>
          </div>
          {result.series.length > 1 ? centang("Tumpuk batang tiap seri", tampilan.tumpuk, (tumpuk) => onChange({ tumpuk })) : null}
          {centang("Tampilkan angka di batang", tampilan.labelNilai, (labelNilai) => onChange({ labelNilai }))}
        </>
      ) : null}
      {template === "LINE" ? (
        <>
          {centang("Area lembut di bawah garis", tampilan.area, (area) => onChange({ area }))}
          {centang("Tampilkan angka terakhir di ujung garis", tampilan.labelNilai, (labelNilai) => onChange({ labelNilai }))}
        </>
      ) : null}
      {template === "PROGRES" ? (
        <>
          <Field label="Panjang bar">
            <select value={tampilan.skala} onChange={(event) => onChange({ skala: event.target.value as TampilanGrafik["skala"] })} className={inputClassName}>
              <option value="total">Persentase dari total</option>
              <option value="persen">Nilai sudah berupa persen (0-100)</option>
              <option value="terbesar">Dibanding nilai terbesar</option>
            </select>
          </Field>
          <div className="flex flex-col gap-2">
            <span className={labelClassName}>Gaya bar</span>
            <Pilihan
              value={tampilan.gayaProgres}
              options={[
                { value: "batang", label: "Bar per item" },
                { value: "tumpuk", label: "Satu bar bertumpuk" },
              ]}
              onChange={(gayaProgres) => onChange({ gayaProgres })}
            />
          </div>
        </>
      ) : null}

      {template === "PETA" ? (
        <label className="flex items-center gap-2 font-inter text-sm text-[#191c1d]">
          <input
            type="checkbox"
            checked={tampilan.tampilkanTabel}
            onChange={(event) => onChange({ tampilkanTabel: event.target.checked })}
            className="size-4 accent-[#005032]"
          />
          Tampilkan tabel di bawah peta
        </label>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <span className={labelClassName}>Warna {perKategori ? "per kategori" : "per seri"}</span>
            {tampilan.warnaSeri.length ? (
              <button type="button" onClick={() => onChange({ warnaSeri: [] })} className="font-inter text-xs font-semibold text-[#005032] hover:underline">
                Kembalikan bawaan
              </button>
            ) : null}
          </div>
          <ul className="flex flex-col gap-1.5">
            {labels.map((label, index) => (
              <li key={`${label}-${index}`} className="flex items-center gap-2 font-inter text-sm text-[#191c1d]">
                <input
                  type="color"
                  aria-label={`Warna ${label}`}
                  value={tampilan.warnaSeri[index] || SERIES_COLORS[index]}
                  onChange={(event) => {
                    const next = SERIES_COLORS.map((color, i) => tampilan.warnaSeri[i] || color);
                    next[index] = event.target.value;
                    onChange({ warnaSeri: next });
                  }}
                  className="h-7 w-9 cursor-pointer rounded border border-[#d1d5db] bg-white p-0.5"
                />
                <span className="truncate">{label}</span>
              </li>
            ))}
          </ul>
          {perKategori && result.categories.length > SERIES_COLORS.length ? (
            <span className="font-inter text-xs text-[#6b7280]">Kategori ke-{SERIES_COLORS.length + 1} dan seterusnya memakai warna yang berulang.</span>
          ) : null}
        </div>
      )}
    </div>
  );
}
