"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import { simpanDrafAsisten, tanyaAsisten, ujiSqlAsisten } from "@/app/superadmin/(panel)/asisten/actions";
import { ChartView, JudulGrafik } from "@/components/charts/ChartView";
import { MAKS_PERTANYAAN, type HasilScreening, type HasilTerapkan, type HasilUjiSql, type InfoAsisten, type JawabanAsisten, type SaranSql, type TingkatTemuan } from "@/lib/asisten-shared";
import { TEMPLATE_RULES } from "@/lib/charts/types";

type Pesan = { id: number; dari: "admin"; teks: string } | { id: number; dari: "asisten"; jawaban: JawabanAsisten } | { id: number; dari: "galat"; teks: string };

const tombolUtama =
  "inline-flex items-center gap-2 rounded-lg bg-[#006b44] px-5 py-2.5 font-inter text-sm font-semibold text-white hover:bg-[#005032] disabled:cursor-not-allowed disabled:opacity-60";
const tombolKedua =
  "inline-flex items-center gap-1.5 rounded-lg border border-[#bfc9c1] bg-white px-3 py-1.5 font-inter text-xs font-medium text-[#191c1d] hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-60";
const chip = "rounded-full border border-[#bfc9c1] bg-white px-3 py-1.5 text-left font-inter text-xs text-[#191c1d] hover:border-[#006b44] hover:bg-[#f0fdf4]";

export function AsistenView({ info }: { info: InfoAsisten }) {
  const [daftar, setDaftar] = useState<Pesan[]>([]);
  const [teks, setTeks] = useState("");
  const [menunggu, mulai] = useTransition();
  const akhir = useRef<HTMLDivElement>(null);
  const nomor = useRef(0);

  useEffect(() => {
    akhir.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [daftar, menunggu]);

  function tanya(pertanyaan: string) {
    const isi = pertanyaan.trim();
    if (!isi || menunggu) return;
    setDaftar((lama) => [...lama, { id: ++nomor.current, dari: "admin", teks: isi }]);
    setTeks("");
    mulai(async () => {
      const hasil = await tanyaAsisten(isi);
      setDaftar((lama) => [
        ...lama,
        "error" in hasil ? { id: ++nomor.current, dari: "galat", teks: hasil.error } : { id: ++nomor.current, dari: "asisten", jawaban: hasil },
      ]);
    });
  }

  function kirim(event: FormEvent) {
    event.preventDefault();
    tanya(teks);
  }

  function tombolKeyboard(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      tanya(teks);
    }
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#bfc9c1] bg-white px-5 py-3 font-inter text-sm text-[#404943]">
        <span className="flex items-center gap-2">
          <i className={`bi ${info.mesin === "ai" ? "bi-stars text-[#7c3aed]" : "bi-gear-wide-connected text-[#006b44]"}`} aria-hidden="true" />
          {info.mesin === "ai" ? (
            <span>
              Mesin: <strong>model AI {info.model}</strong>. Bila AI tidak bisa dihubungi, asisten otomatis memakai aturan bawaan.
            </span>
          ) : (
            <span>
              Mesin: <strong>aturan bawaan</strong> (gratis, tanpa internet). Model AI bisa dipasang lewat AI_URL di backend.
            </span>
          )}
        </span>
        {daftar.length ? (
          <button type="button" className={tombolKedua} onClick={() => setDaftar([])} disabled={menunggu}>
            <i className="bi bi-trash3" aria-hidden="true" /> Bersihkan percakapan
          </button>
        ) : null}
      </div>

      <div className="flex min-h-[320px] flex-col gap-5 rounded-xl border border-[#bfc9c1] bg-[#f8f9fa] p-5">
        {daftar.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 py-8 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-[#e8f5ee] text-2xl text-[#006b44]">
              <i className="bi bi-chat-square-text" aria-hidden="true" />
            </div>
            <div className="max-w-xl font-inter text-sm text-[#404943]">
              <p className="text-base font-semibold text-[#191c1d]">Mau buat grafik apa?</p>
              <p className="mt-1">
                Sebutkan <strong>apa yang dihitung</strong> (mahasiswa, dosen, publikasi, …), <strong>dikelompokkan per apa</strong> (per fakultas, per tahun), dan bila
                perlu <strong>bentuknya</strong> (batang, garis, donut). Tidak ada yang tersimpan sampai Anda menekan Simpan.
              </p>
            </div>
            <div className="flex max-w-3xl flex-wrap justify-center gap-2">
              {info.contoh.map((contoh) => (
                <button key={contoh} type="button" className={chip} onClick={() => tanya(contoh)}>
                  {contoh}
                </button>
              ))}
            </div>
          </div>
        ) : (
          daftar.map((pesan) =>
            pesan.dari === "admin" ? (
              <div key={pesan.id} className="flex justify-end">
                <p className="max-w-[80%] whitespace-pre-line rounded-2xl rounded-br-sm bg-[#006b44] px-4 py-2.5 font-inter text-sm text-white">{pesan.teks}</p>
              </div>
            ) : pesan.dari === "galat" ? (
              <p key={pesan.id} className="flex items-start gap-2 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 py-3 font-inter text-sm text-[#991b1b]">
                <i className="bi bi-x-circle-fill mt-0.5" aria-hidden="true" />
                {pesan.teks}
              </p>
            ) : (
              <KartuJawaban key={pesan.id} jawaban={pesan.jawaban} bisaUjiSql={info.bisaUjiSql} onTanya={tanya} sibuk={menunggu} />
            ),
          )
        )}
        {menunggu ? (
          <p className="flex items-center gap-2 font-inter text-sm text-[#6b7280]">
            <i className="bi bi-hourglass-split animate-pulse" aria-hidden="true" /> Asisten sedang mencari data dan menyiapkan grafik…
          </p>
        ) : null}
        <div ref={akhir} />
      </div>

      <form onSubmit={kirim} className="flex flex-col gap-2 rounded-xl border border-[#bfc9c1] bg-white p-3 sm:flex-row sm:items-end">
        <label className="sr-only" htmlFor="pertanyaan-asisten">
          Pertanyaan untuk asisten
        </label>
        <textarea
          id="pertanyaan-asisten"
          value={teks}
          onChange={(event) => setTeks(event.target.value.slice(0, MAKS_PERTANYAAN))}
          onKeyDown={tombolKeyboard}
          rows={2}
          placeholder="Contoh: buat grafik batang perbandingan jumlah mahasiswa dan dosen per fakultas"
          className="min-h-[52px] flex-1 resize-y rounded-lg border border-[#dfe3e1] px-3 py-2 font-inter text-sm text-[#191c1d] outline-none focus:border-[#006b44] focus:ring-2 focus:ring-[#006b44]/15"
        />
        <button type="submit" className={tombolUtama} disabled={menunggu || !teks.trim()}>
          <i className="bi bi-send" aria-hidden="true" /> Kirim
        </button>
      </form>
      <p className="-mt-2 font-inter text-xs text-[#6b7280]">Enter untuk mengirim, Shift+Enter untuk baris baru.</p>
    </section>
  );
}

function KartuJawaban({ jawaban, bisaUjiSql, onTanya, sibuk }: { jawaban: JawabanAsisten; bisaUjiSql: boolean; onTanya: (teks: string) => void; sibuk: boolean }) {
  const { draf, pratinjau } = jawaban;
  return (
    <article className="flex max-w-full flex-col gap-4 rounded-2xl rounded-bl-sm border border-[#bfc9c1] bg-white p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#e8f5ee] text-[#006b44]">
          <i className={`bi ${jawaban.mesin === "ai" ? "bi-stars" : "bi-robot"}`} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 font-inter text-sm text-[#191c1d]">
          <p className="whitespace-pre-line leading-6">{jawaban.pesan}</p>
          {jawaban.catatanMesin ? <p className="mt-2 text-xs text-[#92400e]">{jawaban.catatanMesin}</p> : null}
        </div>
      </div>

      {pratinjau && draf ? (
        <div className="flex flex-col gap-3 rounded-xl border border-[#eceeef] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <JudulGrafik judul={pratinjau.judul} chart={pratinjau} className="font-inter text-base font-semibold text-[#191c1d]" />
            <span className="rounded-full bg-[#f0fdf4] px-2.5 py-1 font-inter text-xs font-medium text-[#006b44]">
              {TEMPLATE_RULES[pratinjau.template].label} · {draf.datasetBaru ? "dataset gabungan baru" : draf.datasetNama}
            </span>
          </div>
          <ChartView chart={pratinjau} />
          <SimpanDraf jawaban={jawaban} />
        </div>
      ) : null}

      {jawaban.screening.length ? <DaftarScreening screening={jawaban.screening} terbuka={!draf} /> : null}

      {jawaban.langkah.length ? (
        <details className="group rounded-xl border border-[#eceeef] px-4 py-3 font-inter text-sm">
          <summary className="cursor-pointer select-none font-semibold text-[#191c1d]">
            <i className="bi bi-list-ol mr-2 text-[#006b44]" aria-hidden="true" />
            Cara membuatnya sendiri di Pembuat Grafik
          </summary>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[#404943]">
            {jawaban.langkah.map((langkah) => (
              <li key={langkah}>{langkah}</li>
            ))}
          </ol>
        </details>
      ) : null}

      {jawaban.sql.length ? (
        <details className="rounded-xl border border-[#eceeef] px-4 py-3 font-inter text-sm">
          <summary className="cursor-pointer select-none font-semibold text-[#191c1d]">
            <i className="bi bi-code-square mr-2 text-[#006b44]" aria-hidden="true" />
            Query SQL ({jawaban.sql.length})
          </summary>
          <div className="mt-3 flex flex-col gap-4">
            {jawaban.sql.map((sql, index) => (
              <BlokSql key={index} sql={sql} bisaUji={bisaUjiSql && Boolean(sql.sumberId)} />
            ))}
          </div>
        </details>
      ) : null}

      {jawaban.saran.length ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-inter text-xs text-[#6b7280]">Coba juga:</span>
          {jawaban.saran.map((saran) => (
            <button key={saran} type="button" className={chip} onClick={() => onTanya(saran)} disabled={sibuk}>
              {saran}
            </button>
          ))}
        </div>
      ) : null}
    </article>
  );
}

function SimpanDraf({ jawaban }: { jawaban: JawabanAsisten }) {
  const [hasil, setHasil] = useState<HasilTerapkan | null>(null);
  const [menyimpan, mulai] = useTransition();
  const draf = jawaban.draf!;

  if (hasil && !("error" in hasil)) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-[#f0fdf4] px-4 py-3 font-inter text-sm text-[#065f46]">
        <i className="bi bi-check-circle-fill" aria-hidden="true" />
        <span>Grafik tersimpan{hasil.datasetBaru ? " beserta dataset gabungannya" : ""}.</span>
        <Link href={`/superadmin/grafik/${hasil.chartId}`} className="font-semibold underline">
          Buka di Pembuat Grafik
        </Link>
        {hasil.datasetBaru ? (
          <Link href={`/superadmin/data/${hasil.datasetId}`} className="font-semibold underline">
            Lihat dataset
          </Link>
        ) : null}
        <span className="text-xs text-[#047857]">Pasang di halaman lewat menu Halaman & Menu › blok Grafik.</span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        className={tombolUtama}
        disabled={menyimpan}
        onClick={() => mulai(async () => setHasil(await simpanDrafAsisten(draf)))}
      >
        <i className="bi bi-save" aria-hidden="true" />
        {menyimpan ? "Menyimpan…" : draf.datasetBaru ? "Simpan dataset & grafik" : "Simpan grafik"}
      </button>
      <span className="font-inter text-xs text-[#6b7280]">
        {draf.datasetBaru ? `Membuat dataset "${draf.datasetBaru.nama}" (${draf.datasetBaru.rows.length} baris) lalu grafiknya.` : `Memakai dataset "${draf.datasetNama}".`}
      </span>
      {hasil && "error" in hasil ? <span className="font-inter text-sm text-[#b91c1c]">{hasil.error}</span> : null}
    </div>
  );
}

const IKON_TEMUAN: Record<TingkatTemuan, string> = {
  ok: "bi-check-circle-fill text-[#059669]",
  info: "bi-info-circle-fill text-[#2563eb]",
  peringatan: "bi-exclamation-triangle-fill text-[#d97706]",
  masalah: "bi-x-octagon-fill text-[#dc2626]",
};

function DaftarScreening({ screening, terbuka }: { screening: HasilScreening[]; terbuka: boolean }) {
  const perluDicek = screening.flatMap((item) => item.temuan).filter((temuan) => temuan.tingkat === "masalah" || temuan.tingkat === "peringatan").length;
  return (
    <details open={terbuka || perluDicek > 0} className="rounded-xl border border-[#eceeef] px-4 py-3 font-inter text-sm">
      <summary className="cursor-pointer select-none font-semibold text-[#191c1d]">
        <i className="bi bi-clipboard-check mr-2 text-[#006b44]" aria-hidden="true" />
        Pemeriksaan data {perluDicek ? <span className="font-normal text-[#b45309]">· {perluDicek} hal perlu dicek</span> : <span className="font-normal text-[#047857]">· aman</span>}
      </summary>
      <div className="mt-3 flex flex-col gap-3">
        {screening.map((item) => (
          <div key={`${item.datasetId}-${item.datasetNama}`}>
            <p className="font-semibold text-[#191c1d]">
              {item.datasetNama}
              {item.datasetId ? (
                <span className="ml-2 font-normal text-xs text-[#6b7280]">
                  {item.jumlahBaris.toLocaleString("id-ID")} baris · {item.jumlahKolom} kolom
                </span>
              ) : null}
            </p>
            <ul className="mt-1.5 space-y-1.5">
              {item.temuan.map((temuan, index) => (
                <li key={index} className="flex items-start gap-2 text-[#404943]">
                  <i className={`bi ${IKON_TEMUAN[temuan.tingkat]} mt-0.5 shrink-0`} aria-label={temuan.tingkat} />
                  <span>
                    {temuan.teks}
                    {temuan.contoh.length ? <span className="mt-0.5 block text-xs text-[#6b7280]">Contoh: {temuan.contoh.join("; ")}</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}

function BlokSql({ sql, bisaUji }: { sql: SaranSql; bisaUji: boolean }) {
  const [tersalin, setTersalin] = useState(false);
  const [hasil, setHasil] = useState<HasilUjiSql | null>(null);
  const [menguji, mulai] = useTransition();

  async function salin() {
    try {
      await navigator.clipboard.writeText(sql.sql);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 2000);
    } catch {
      setTersalin(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[#404943]">
          <strong className="text-[#191c1d]">{sql.sumberNama}</strong> · {sql.dialek}
        </p>
        <div className="flex gap-2">
          <button type="button" className={tombolKedua} onClick={salin}>
            <i className={`bi ${tersalin ? "bi-check2" : "bi-clipboard"}`} aria-hidden="true" /> {tersalin ? "Tersalin" : "Salin"}
          </button>
          {bisaUji ? (
            <button type="button" className={tombolKedua} disabled={menguji} onClick={() => mulai(async () => setHasil(await ujiSqlAsisten(sql.sumberId!, sql.sql)))}>
              <i className="bi bi-play-fill" aria-hidden="true" /> {menguji ? "Menjalankan…" : `Uji di ${sql.sumberNama}`}
            </button>
          ) : null}
        </div>
      </div>
      <pre className="max-h-72 overflow-auto rounded-lg bg-[#0f172a] p-3 font-mono text-xs leading-5 text-[#e2e8f0]">{sql.sql}</pre>
      <p className="text-xs text-[#6b7280]">{sql.catatan}</p>
      {hasil ? (
        "error" in hasil ? (
          <p className="rounded-lg bg-[#fef2f2] px-3 py-2 text-xs text-[#991b1b]">Query gagal: {hasil.error}</p>
        ) : (
          <div className="overflow-auto rounded-lg border border-[#eceeef]">
            <p className="bg-[#f0fdf4] px-3 py-1.5 text-xs text-[#065f46]">
              Berhasil dijalankan di {sql.sumberNama}: {hasil.jumlah.toLocaleString("id-ID")} baris{hasil.jumlah > hasil.rows.length ? ` (ditampilkan ${hasil.rows.length})` : ""}.
            </p>
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-[#f8f9fa]">
                <tr>
                  {hasil.kolom.map((kolom) => (
                    <th key={kolom} className="px-3 py-1.5 font-semibold text-[#404943]">
                      {kolom}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {hasil.rows.map((baris, index) => (
                  <tr key={index} className="border-t border-[#eceeef]">
                    {hasil.kolom.map((kolom) => (
                      <td key={kolom} className="px-3 py-1.5 text-[#191c1d]">
                        {String(baris[kolom] ?? "")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : null}
    </div>
  );
}
