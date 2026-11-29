"use client";

import { useRef, useState, useTransition } from "react";
import { bacaFileTabel } from "@/app/superadmin/(panel)/halaman/tabel-actions";
import { DownloadIcon, FileUpIcon } from "@/components/shared/LineIcons";
import type { BlockPropsMap } from "@/lib/blocks/types";
import { namaFileCsv, unduhCsv } from "@/lib/csv";
import { TautanBantuan } from "@/components/superadmin/bantuan/TautanBantuan";

type Props = BlockPropsMap["tabel"];

const normal = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();

/** Unduh isi tabel manual sebagai CSV yang bisa diisi ulang di Excel. */
function unduh(props: Props) {
  const baris = [props.kolom.map((kolom) => kolom.label), ...props.baris.map((row) => props.kolom.map((_, index) => row[index] ?? ""))];
  if (props.total === "manual") baris.push(props.kolom.map((_, index) => props.barisTotal[index] ?? (index === 0 ? "Total" : "")));
  unduhCsv(namaFileCsv(props.judul, "tabel"), baris);
}

/**
 * Cocokkan kolom file ke kolom tabel: berdasarkan judul kolom bila semuanya ditemukan,
 * atau berdasarkan urutan bila jumlah kolomnya sama.
 */
function petakan(props: Props, header: string[]): number[] | string {
  const judulFile = header.map(normal);
  const byNama = props.kolom.map((kolom) => judulFile.indexOf(normal(kolom.label)));
  if (byNama.every((index) => index >= 0)) return byNama;
  if (header.length === props.kolom.length) return props.kolom.map((_, index) => index);
  return `Kolom file tidak cocok. Baris pertama file harus berisi judul kolom: ${props.kolom.map((kolom) => kolom.label).join(", ")}.`;
}

export function TabelExcel({ props, onChange }: { props: Props; onChange: (props: Props) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pesan, setPesan] = useState<{ ok: boolean; teks: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function unggah(file: File) {
    setPesan(null);
    startTransition(async () => {
      const data = new FormData();
      data.set("file", file);
      try {
        const hasil = await bacaFileTabel(data);
        if ("error" in hasil) {
          setPesan({ ok: false, teks: hasil.error });
          return;
        }
        const peta = petakan(props, hasil.header);
        if (typeof peta === "string") {
          setPesan({ ok: false, teks: peta });
          return;
        }
        let baris = hasil.rows.map((row) => peta.map((index) => row[index] ?? ""));
        let barisTotal = props.barisTotal;
        // Baris terakhir berawalan "Total" dipindah ke baris total bila tabel memakai total manual.
        if (props.total === "manual" && baris.length && /^total/i.test(baris[baris.length - 1][0] ?? "")) {
          barisTotal = baris[baris.length - 1];
          baris = baris.slice(0, -1);
        }
        onChange({ ...props, baris, barisTotal });
        setPesan({
          ok: true,
          teks: `${baris.length} baris dimuat dari ${file.name}${hasil.sheets.length > 1 ? ` (lembar "${hasil.sheet}")` : ""}. Klik "Simpan Blok" untuk menerapkan.`,
        });
      } catch {
        setPesan({ ok: false, teks: "Gagal membaca file. Coba lagi." });
      }
    });
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-[#e5e7eb] bg-[#f8f9fa] px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => unduh(props)}
          className="flex items-center gap-2 rounded-lg border border-[#d1d5db] bg-white px-3 py-1.5 font-inter text-xs font-semibold text-[#003421] hover:bg-[#f0fdf4]"
        >
          <DownloadIcon className="size-4" />
          Unduh ke Excel
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => inputRef.current?.click()}
          className="flex items-center gap-2 rounded-lg bg-[#003421] px-3 py-1.5 font-inter text-xs font-semibold text-white hover:bg-[#004d33] disabled:opacity-60"
        >
          <FileUpIcon className="size-4" />
          {pending ? "Membaca..." : "Isi dari Excel/CSV"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.txt,.xlsx"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) unggah(file);
            event.target.value = "";
          }}
        />
      </div>
      <p className="font-inter text-xs leading-5 text-[#6b7280]">
        Unduh tabel ini sebagai template, perbarui angkanya di Excel, lalu unggah kembali. Seluruh isi baris akan diganti
        dengan isi file; judul kolom harus tetap sama. <TautanBantuan topik="tabel-iku-excel" />
      </p>
      {pesan ? (
        <p className={`rounded px-3 py-1.5 font-inter text-xs ${pesan.ok ? "bg-[#dcfce7] text-[#166534]" : "bg-[#fee2e2] text-[#b91c1c]"}`}>{pesan.teks}</p>
      ) : null}
    </div>
  );
}
