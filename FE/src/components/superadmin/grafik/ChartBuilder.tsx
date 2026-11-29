"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { saveChart } from "@/app/superadmin/(panel)/grafik/actions";
import { buildChartResult, distinctValues, kolomBerisiAngka } from "@/lib/charts/aggregate";
import { angkaGrafik, isiDaftarKartu } from "@/lib/charts/kartu";
import { jelaskanGrafik, langkahPembanding } from "@/lib/charts/penjelasan";
import { bisaGabung, kolomRincian, kunciTanpaPasangan, sumberKartu, tabelRincian, tumpukHitungan, type DataGabungan } from "@/lib/charts/rincian";
import { kolomKosong } from "@/lib/blocks/types";
import type { DatasetWithRows } from "@/lib/charts/queries";
import {
  AGREGASI,
  AGREGASI_LABEL,
  TEMPLATE_RULES,
  validateChartConfig,
  kolomNilaiUntuk,
  type Agregasi,
  type ChartConfig,
  type ChartTemplate,
} from "@/lib/charts/types";
import type { TampilanGrafik } from "@/lib/charts/tampilan";
import { GabungDataset } from "./GabungDataset";
import { RumusEditor } from "./RumusEditor";
import { TampilanGrafikPanel } from "./TampilanGrafikPanel";
import { AksiSimpan, LangkahJudul, LangkahSaring, LangkahTemplate, PanelPratinjau } from "./LangkahBuilder";
import { Field, inputClassName, labelClassName } from "./isian";

// Cara menghitung yang hanya bermakna untuk kolom berisi angka.
const BUTUH_ANGKA: readonly Agregasi[] = ["SUM", "AVG", "MIN", "MAX"];

/** Kolom nilai awal yang masuk akal untuk sebuah cara menghitung. */
function ukuranAwal(dataset: DatasetWithRows, agregasi: Agregasi): string[] {
  if (agregasi === "COUNT" || agregasi === "RUMUS") return [];
  const angka = dataset.kolom.filter((column) => kolomBerisiAngka(dataset.rows, column));
  const pilihan = agregasi === "UNIK" ? dataset.kolom.filter((column) => !angka.includes(column)) : angka;
  return pilihan.slice(0, 1).map((column) => column.key);
}

export function ChartBuilder({
  datasets,
  chartId,
  initialDatasetId,
  initialConfig,
  pembandingOptions,
  folders,
  initialFolderId,
}: {
  datasets: DatasetWithRows[];
  chartId: string | null;
  initialDatasetId: string;
  initialConfig: ChartConfig;
  /** Kartu Angka lain beserta angkanya, untuk format persen/rasio. */
  pembandingOptions: { id: string; judul: string; nilai: number | null }[];
  folders: { id: string; nama: string }[];
  initialFolderId: string | null;
}) {
  const router = useRouter();
  const [datasetId, setDatasetId] = useState(initialDatasetId);
  const [config, setConfig] = useState<ChartConfig>(initialConfig);
  const [error, setError] = useState("");
  const [catatanGanti, setCatatanGanti] = useState("");
  const [folderId, setFolderId] = useState(initialFolderId ?? "");
  const [saving, startSaving] = useTransition();

  const datasetAsli = datasets.find((item) => item.id === datasetId) ?? datasets[0];
  // Dataset lain yang digabung (mis. Panduan IKU) untuk Tabel Rincian / Kartu Angka.
  const datasetGabung = bisaGabung(config.template)
    ? datasets.find((item) => item.id === config.tampilan.gabung.datasetId && item.id !== datasetAsli.id)
    : undefined;
  const gabung = config.tampilan.gabung;
  // Dataset yang barisnya ditumpuk: di bawah dataset ini (Kartu Angka, mis. MBKM + Prestasi) atau di bawah
  // dataset rumus {# …} (Tabel Rincian, mis. Rekognisi + Daftar Dosen).
  const datasetTumpukan = datasets.find((item) => item.id === config.tampilan.tambahan.datasetId);
  const datasetTumpuk = config.template === "KPI" && datasetTumpukan?.id !== datasetAsli.id ? datasetTumpukan : undefined;
  // Kartu Angka menghitung dari baris yang sudah dilengkapi dataset gabungan; Tabel Rincian menggabung sendiri.
  const dataset = useMemo(
    () =>
      config.template === "KPI" && (datasetGabung || datasetTumpuk)
        ? { ...datasetAsli, ...sumberKartu(datasetAsli.rows, datasetAsli.kolom, { gabung }, datasetGabung ?? null, datasetTumpuk ?? null) }
        : datasetAsli,
    [config.template, datasetAsli, datasetGabung, datasetTumpuk, gabung],
  );
  const dimensiColumns = dataset.kolom.filter((column) => column.tipe === "dimensi");
  const nilaiColumns = kolomNilaiUntuk(dataset.kolom, config.agregasi);
  const kolomAngka = useMemo(() => new Set(dataset.kolom.filter((column) => kolomBerisiAngka(dataset.rows, column)).map((column) => column.key)), [dataset]);
  const butuhAngka = BUTUH_ANGKA.includes(config.agregasi);
  const kolomTeks = dataset.kolom.filter((column) => !kolomAngka.has(column.key));
  // Semua kolom bisa dipakai sebagai kategori/filter; kolom kategori didahulukan.
  const semuaKolom = [...dimensiColumns, ...dataset.kolom.filter((column) => column.tipe !== "dimensi")];
  const rule = TEMPLATE_RULES[config.template];

  const result = useMemo(() => buildChartResult(dataset.rows, dataset.kolom, config), [dataset, config]);
  const kolomTeksTerpilih = butuhAngka ? dataset.kolom.filter((column) => config.ukuran.includes(column.key) && !kolomAngka.has(column.key)) : [];
  // Tabel Rincian: dataset tempat rumus {# …} dihitung (mis. Tracer Study).
  const datasetHitung = config.template === "RINCIAN" ? datasets.find((item) => item.id === config.tampilan.hitung.datasetId) : undefined;
  const hitungan = tumpukHitungan(
    datasetHitung ? { nama: datasetHitung.nama, kolom: datasetHitung.kolom, rows: datasetHitung.rows } : null,
    config.template === "RINCIAN" && datasetTumpukan ? { nama: datasetTumpukan.nama, kolom: datasetTumpukan.kolom, rows: datasetTumpukan.rows } : null,
  );
  const gabungan: DataGabungan | null = datasetGabung ? { nama: datasetGabung.nama, kolom: datasetGabung.kolom, rows: datasetGabung.rows } : null;
  const kolomTabel = kolomRincian(dataset.kolom, gabungan);
  const namaGabung = datasetGabung?.nama ?? null;
  const validation =
    validateChartConfig({ ...config, judul: config.judul || "-" }, config.template === "RINCIAN" ? kolomTabel : dataset.kolom) ??
    (kolomTeksTerpilih.length
      ? `Kolom ${kolomTeksTerpilih.map((column) => column.label).join(", ")} berisi teks, jadi tidak bisa dihitung ${AGREGASI_LABEL[config.agregasi].toLowerCase()}. Pilih kolom angka, atau ganti cara menghitung.`
      : null);
  const filterOptions = config.filterKolom ? distinctValues(dataset.rows, config.filterKolom) : [];
  const hasilRumus = useMemo(() => {
    if (config.agregasi !== "RUMUS") return null;
    return buildChartResult(dataset.rows, dataset.kolom, { ...config, template: "KPI", dimensi: null }).series[0]?.values[0] ?? null;
  }, [dataset, config]);

  function update(patch: Partial<ChartConfig>) {
    setError("");
    setConfig((current) => ({ ...current, ...patch }));
  }

  function changeTemplate(template: ChartTemplate) {
    const next = TEMPLATE_RULES[template];
    update({
      template,
      ukuran: config.ukuran.slice(0, next.maxUkuran),
      dimensi: next.butuhDimensi ? (config.dimensi ?? dimensiColumns[0]?.key ?? null) : null,
      // Tabel Rincian baru: kolom awal = semua kolom dataset, supaya langsung terlihat isinya.
      ...(template === "RINCIAN" && !config.tampilan.tabel.kolom.length
        ? {
            tampilan: {
              ...config.tampilan,
              tabel: {
                ...config.tampilan.tabel,
                kolom: dataset.kolom.map((column) =>
                  kolomKosong({
                    label: column.label,
                    key: column.key,
                    format: kolomAngka.has(column.key) ? "angka" : "teks",
                    rata: kolomAngka.has(column.key) ? "kanan" : "kiri",
                  }),
                ),
              },
            },
          }
        : {}),
    });
  }

  function updateTampilan(patch: Partial<TampilanGrafik>) {
    setError("");
    setConfig((current) => ({ ...current, tampilan: { ...current.tampilan, ...patch } }));
  }

  const pembandingLain = pembandingOptions.filter((option) => option.id !== chartId);
  const pembandingPilihan = pembandingLain.find((option) => option.id === config.tampilan.pembandingId) ?? null;
  // Murah dihitung, jadi tidak di-memo (React Compiler yang mengurus).
  const penjelasanDasar = jelaskanGrafik(
    config,
    dataset.kolom,
    dataset.nama,
    dataset.rows,
    namaGabung,
    kunciTanpaPasangan(datasetAsli.rows, config.tampilan, gabungan),
  );
  const tambahanPenjelasan = config.template === "KPI" ? langkahPembanding(config.tampilan.format, pembandingPilihan, angkaGrafik(result), result) : null;
  const penjelasan = tambahanPenjelasan ? { ...penjelasanDasar, langkah: [...penjelasanDasar.langkah, tambahanPenjelasan] } : penjelasanDasar;
  const pratinjau = {
    judul: config.judul || "Judul grafik",
    deskripsi: config.deskripsi,
    template: config.template,
    dimensiLabel: dataset.kolom.find((column) => column.key === config.dimensi)?.label ?? "Kategori",
    result,
    tampilan: config.template === "KPI" ? isiDaftarKartu(config.tampilan, dataset.rows, config) : config.tampilan,
    pembanding: pembandingPilihan?.nilai ?? null,
    penjelasan,
    tabel: config.template === "RINCIAN" ? tabelRincian(dataset.rows, dataset.kolom, config, config.tampilan, gabungan, hitungan) : null,
  };

  function changeAgregasi(agregasi: Agregasi) {
    const boleh = (key: string) => (agregasi === "RUMUS" ? false : !BUTUH_ANGKA.includes(agregasi) || kolomAngka.has(key));
    const tetap = config.ukuran.filter(boleh);
    update({ agregasi, ukuran: tetap.length || agregasi === "COUNT" ? tetap : ukuranAwal(dataset, agregasi) });
  }

  /**
   * Ganti dataset tanpa mengulang konfigurasi: kolom yang dipakai dicocokkan ke dataset baru menurut
   * kode kolom, lalu menurut nama tampilannya. Hanya yang tidak ketemu yang diganti/dikosongkan.
   */
  function changeDataset(id: string) {
    const next = datasets.find((item) => item.id === id);
    if (!next) return;
    const labelLama = (key: string) => dataset.kolom.find((column) => column.key === key)?.label.toLowerCase();
    const cocokkan = (key: string | null) =>
      key
        ? ((next.kolom.find((column) => column.key === key) ?? next.kolom.find((column) => column.label.toLowerCase() === labelLama(key)))?.key ?? null)
        : null;

    const dipakai = [config.dimensi, ...config.ukuran, config.filterKolom].filter((key): key is string => Boolean(key));
    const hilang = dipakai.filter((key) => !cocokkan(key)).map((key) => labelLama(key) ?? key);
    const ukuran = config.ukuran.map(cocokkan).filter((key): key is string => Boolean(key));
    const filterKolom = cocokkan(config.filterKolom);
    const dimensi = rule.butuhDimensi ? (cocokkan(config.dimensi) ?? next.kolom.find((column) => column.tipe === "dimensi")?.key ?? null) : null;

    setDatasetId(id);
    update({
      dimensi,
      ukuran: ukuran.length || config.agregasi === "COUNT" || config.agregasi === "RUMUS" ? ukuran : ukuranAwal(next, config.agregasi),
      filterKolom,
      filterNilai: filterKolom ? config.filterNilai : null,
    });
    setCatatanGanti(
      dipakai.length === 0
        ? ""
        : hilang.length
          ? `Kolom ${hilang.join(", ")} tidak ada di dataset "${next.nama}", jadi diganti/dikosongkan. Pengaturan lain dipertahankan.`
          : `Semua kolom yang dipakai juga ada di dataset "${next.nama}", jadi pengaturan dipertahankan.`,
    );
  }

  function toggleUkuran(key: string) {
    if (rule.maxUkuran === 1) {
      update({ ukuran: [key] });
      return;
    }
    const selected = config.ukuran.includes(key) ? config.ukuran.filter((item) => item !== key) : [...config.ukuran, key].slice(0, rule.maxUkuran);
    // Pertahankan urutan sesuai dataset agar warna seri konsisten antar grafik.
    update({ ukuran: nilaiColumns.map((column) => column.key).filter((item) => selected.includes(item)) });
  }

  function handleSave() {
    if (kolomTeksTerpilih.length) {
      setError(validation ?? "");
      return;
    }
    startSaving(async () => {
      const response = await saveChart(chartId, datasetId, config, folderId || null);
      if ("error" in response) {
        setError(response.error);
        return;
      }
      // Kembali ke folder tempat grafik disimpan.
      router.push(folderId ? `/superadmin/grafik?folder=${folderId}` : "/superadmin/grafik");
      router.refresh();
    });
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
      <div className="flex flex-col gap-6 rounded-xl border border-[#bfc9c1] bg-white p-6">
        <LangkahTemplate template={config.template} onChange={changeTemplate} />

        <div className="flex flex-col gap-4">
          <span className={labelClassName}>2. Pilih Data</span>
          <Field label="Dataset" hint={dataset.deskripsi}>
            <select value={datasetId} onChange={(event) => changeDataset(event.target.value)} className={inputClassName}>
              {datasets.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama}
                </option>
              ))}
            </select>
          </Field>
          {bisaGabung(config.template) ? (
            <GabungDataset
              gabung={config.tampilan.gabung}
              onChange={(gabung) => updateTampilan({ gabung })}
              kolomUtama={datasetAsli.kolom}
              datasetLain={datasets
                .filter((item) => item.id !== datasetAsli.id)
                .map((item) => ({ id: item.id, nama: item.nama, kolom: item.kolom, rows: item.rows }))}
            />
          ) : null}
          {config.template === "KPI" ? (
            <Field
              label="Tumpuk dengan dataset lain (opsional)"
              hint="Baris dataset itu ditambahkan di bawah baris dataset ini sebelum dihitung, mis. Aktivitas MBKM + Prestasi: UNIK(nim) = mahasiswa yang ikut MBKM atau berprestasi, tanpa dobel. Kolom yang namanya sama dianggap satu kolom."
            >
              <select
                value={config.tampilan.tambahan.datasetId}
                onChange={(event) => updateTampilan({ tambahan: { datasetId: event.target.value } })}
                className={inputClassName}
              >
                <option value="">Tidak ditumpuk</option>
                {datasets
                  .filter((item) => item.id !== datasetAsli.id)
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nama}
                    </option>
                  ))}
              </select>
            </Field>
          ) : null}
          {config.template === "RINCIAN" ? (
            <Field
              label="Dataset untuk rumus {# …} (opsional)"
              hint="Untuk menghitung dari dataset lain per baris tabel, mis. {# COUNT(kriteria = @kriteria)} menghitung baris Tracer Study yang kriterianya sama dengan baris tabel."
            >
              <select
                value={config.tampilan.hitung.datasetId}
                onChange={(event) => updateTampilan({ hitung: { datasetId: event.target.value } })}
                className={inputClassName}
              >
                <option value="">Tidak dipakai</option>
                {datasets.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nama}
                  </option>
                ))}
              </select>
            </Field>
          ) : null}
          {config.template === "RINCIAN" && config.tampilan.hitung.datasetId ? (
            <Field
              label="Tumpuk dataset rumus dengan (opsional)"
              hint='Baris dataset ini ditambahkan di bawah dataset rumus {# …}, mis. Rekognisi + Daftar Dosen supaya {# UNIK(nidn, kategori = @kategori) / COUNT(status_aktif = "Aktif") * 100} bisa dihitung.'
            >
              <select
                value={config.tampilan.tambahan.datasetId}
                onChange={(event) => updateTampilan({ tambahan: { datasetId: event.target.value } })}
                className={inputClassName}
              >
                <option value="">Tidak ditumpuk</option>
                {datasets
                  .filter((item) => item.id !== config.tampilan.hitung.datasetId)
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nama}
                    </option>
                  ))}
              </select>
            </Field>
          ) : null}
          {catatanGanti ? <p className="rounded-lg bg-[#eff6ff] px-3 py-2 font-inter text-xs text-[#1d4ed8]">{catatanGanti}</p> : null}

          {rule.butuhDimensi ? (
            <Field label="Kategori (sumbu X / irisan)">
              <select value={config.dimensi ?? ""} onChange={(event) => update({ dimensi: event.target.value })} className={inputClassName}>
                {semuaKolom.map((column) => (
                  <option key={column.key} value={column.key}>
                    {column.label} ({column.key})
                  </option>
                ))}
              </select>
            </Field>
          ) : null}

          {config.template === "RINCIAN" ? (
            <p className="rounded-lg bg-[#f9fafb] px-3 py-2.5 font-inter text-xs text-[#404943]">
              Tabel Rincian menampilkan setiap baris dataset apa adanya. Atur kolom-kolomnya di <strong>5. Atur Tampilan</strong>.
            </p>
          ) : (
            <>
              <Field label="Cara menghitung">
                <select value={config.agregasi} onChange={(event) => changeAgregasi(event.target.value as Agregasi)} className={inputClassName}>
                  {AGREGASI.map((agregasi) => (
                    <option key={agregasi} value={agregasi}>
                      {AGREGASI_LABEL[agregasi]}
                    </option>
                  ))}
                </select>
              </Field>

              {config.agregasi === "RUMUS" ? (
                <RumusEditor value={config.rumus} onChange={(rumus) => update({ rumus })} columns={dataset.kolom} hasil={hasilRumus} />
              ) : (
                <fieldset className="flex flex-col gap-2">
                  <legend className={`${labelClassName} pb-2`}>
                    {config.agregasi === "UNIK" ? "Kolom yang dihitung nilai berbedanya" : "Nilai"} {rule.maxUkuran > 1 ? `(maks. ${rule.maxUkuran})` : ""}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {config.agregasi === "COUNT" ? (
                      <label
                        className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 font-inter text-sm ${
                          config.ukuran.length === 0 ? "border-[#006b44] bg-[#e8f8ef] text-[#005032]" : "border-[#e5e7eb] text-[#191c1d] hover:bg-[#f9fafb]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="ukuran-semua"
                          checked={config.ukuran.length === 0}
                          onChange={() => update({ ukuran: [] })}
                          className="size-4 accent-[#006b44]"
                        />
                        Semua baris
                      </label>
                    ) : null}
                    {nilaiColumns.map((column) => {
                      const checked = config.ukuran.includes(column.key);
                      const teks = !kolomAngka.has(column.key);
                      const mati = butuhAngka && teks;
                      return (
                        <label
                          key={column.key}
                          title={mati ? `${column.label} berisi teks, tidak bisa dihitung ${AGREGASI_LABEL[config.agregasi].toLowerCase()}.` : undefined}
                          className={`flex items-center gap-2 rounded-lg border px-3 py-2 font-inter text-sm ${
                            mati
                              ? "cursor-not-allowed border-dashed border-[#e5e7eb] text-[#9ca3af]"
                              : checked
                                ? "cursor-pointer border-[#006b44] bg-[#e8f8ef] text-[#005032]"
                                : "cursor-pointer border-[#e5e7eb] text-[#191c1d] hover:bg-[#f9fafb]"
                          }`}
                        >
                          <input
                            type={rule.maxUkuran === 1 ? "radio" : "checkbox"}
                            name="ukuran"
                            checked={checked}
                            disabled={mati}
                            onChange={() => toggleUkuran(column.key)}
                            className="size-4 accent-[#006b44]"
                          />
                          {column.label}
                          <span
                            className={`rounded px-1 font-inter text-[10px] font-semibold uppercase ${teks ? "bg-[#f3f4f6] text-[#6b7280]" : "bg-[#dbeafe] text-[#1d4ed8]"}`}
                          >
                            {teks ? "teks" : "angka"}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {butuhAngka && kolomTeks.length ? (
                    <div className="flex flex-col gap-2 rounded-lg bg-[#f9fafb] px-3 py-2.5 font-inter text-xs text-[#404943]">
                      <span>Kolom teks ({kolomTeks.map((column) => column.label).join(", ")}) tidak bisa dijumlah atau dirata-rata. Untuk kolom teks:</span>
                      <span className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => update({ agregasi: "COUNT", ukuran: [] })}
                          className="rounded-full bg-white px-2.5 py-1 font-semibold text-[#005032] ring-1 ring-[#d1d5db] hover:ring-[#005032]"
                        >
                          Hitung banyak data
                        </button>
                        <button
                          type="button"
                          onClick={() => update({ agregasi: "UNIK", ukuran: [kolomTeks[0].key] })}
                          className="rounded-full bg-white px-2.5 py-1 font-semibold text-[#005032] ring-1 ring-[#d1d5db] hover:ring-[#005032]"
                        >
                          Hitung yang berbeda (mis. jumlah prodi)
                        </button>
                        <button
                          type="button"
                          onClick={() => update({ agregasi: "RUMUS", ukuran: [] })}
                          className="rounded-full bg-white px-2.5 py-1 font-semibold text-[#005032] ring-1 ring-[#d1d5db] hover:ring-[#005032]"
                        >
                          Pakai rumus dengan syarat (mis. status = &quot;LULUS&quot;)
                        </button>
                      </span>
                    </div>
                  ) : null}
                  {config.agregasi === "COUNT" ? (
                    <span className="font-inter text-xs text-[#6b7280]">
                      Pilih &quot;Semua baris&quot; untuk menghitung jumlah data, mis. total mahasiswa (1 baris = 1 orang).
                    </span>
                  ) : config.agregasi === "UNIK" ? (
                    <span className="font-inter text-xs text-[#6b7280]">Contoh: kolom Program Studi pada data mahasiswa menghasilkan jumlah prodi.</span>
                  ) : null}
                </fieldset>
              )}
            </>
          )}
        </div>

        <LangkahSaring config={config} update={update} semuaKolom={semuaKolom} filterOptions={filterOptions} butuhDimensi={rule.butuhDimensi} />

        <LangkahJudul config={config} update={update} folderId={folderId} setFolderId={setFolderId} folders={folders} />

        <div className="flex flex-col gap-4">
          <span className={labelClassName}>5. Atur Tampilan</span>
          <TampilanGrafikPanel
            template={config.template}
            tampilan={config.tampilan}
            result={result}
            judul={config.judul}
            pembandingOptions={pembandingLain}
            onChange={updateTampilan}
            kolomKategori={semuaKolom}
            dimensi={config.dimensi}
            onDimensi={(dimensi) => update({ dimensi })}
            dataset={{ id: dataset.id, nama: dataset.nama, kolom: kolomTabel }}
          />
        </div>

        <AksiSimpan error={error} saving={saving} baru={!chartId} onSimpan={handleSave} />
      </div>

      <PanelPratinjau config={config} pratinjau={pratinjau} validation={validation} penjelasan={penjelasan} />
    </div>
  );
}
