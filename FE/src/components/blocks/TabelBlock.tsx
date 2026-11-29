"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRightIcon, DownloadIcon } from "@/components/shared/LineIcons";
import type { ResolvedTable } from "@/lib/blocks/table";
import type { BlockPropsMap, TabelKolom } from "@/lib/blocks/types";
import { namaFileCsv, unduhCsv } from "@/lib/csv";
import { blockCardClassName, clampPercent, hex, tint } from "./block-utils";

const RATA = { kiri: "text-left", tengah: "text-center", kanan: "text-right" } as const;

function Cell({ value, kolom }: { value: string; kolom: TabelKolom }) {
  if (!value) return null;
  const [utama, ...sisa] = value.split("\n");

  switch (kolom.format) {
    case "badge": {
      const badge = kolom.badge.find((item) => item.nilai.toLowerCase() === value.toLowerCase());
      return (
        <span
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 font-manrope text-[11px] font-bold uppercase tracking-[0.3px]"
          style={badge ? { backgroundColor: tint(badge.warna, 0.14), color: hex(badge.warna) } : { backgroundColor: "#eceeef", color: "#3f4942" }}
        >
          {value}
        </span>
      );
    }
    case "progres": {
      const percent = clampPercent(value.replace("%", ""));
      return (
        <span className="flex items-center gap-2">
          <span className="h-2 w-24 overflow-hidden rounded-full bg-[#dce9ff]">
            <span className="block h-full rounded-full bg-[#005032]" style={{ width: `${percent ?? 0}%` }} />
          </span>
          <span className="font-manrope text-sm font-bold text-[#191c1d]">{value}</span>
        </span>
      );
    }
    case "mono":
      return <span className="font-mono text-xs text-[#191c1d]">{value}</span>;
    default:
      return (
        <>
          <span className={kolom.format === "tebal" ? "font-bold text-[#191c1d]" : ""}>{utama}</span>
          {sisa.map((line) => (
            <span key={line} className="block text-xs font-normal text-[#6b7280]">
              {line}
            </span>
          ))}
        </>
      );
  }
}

export function TabelBlock({ props, table }: { props: BlockPropsMap["tabel"]; table: ResolvedTable }) {
  const [query, setQuery] = useState("");
  const hijau = props.gaya === "garis-hijau";
  const keyword = query.trim().toLowerCase();
  const rows = keyword ? table.rows.filter((row) => row.cells.some((cell) => cell.toLowerCase().includes(keyword))) : table.rows;
  const adaTautan = Boolean(props.tautanPola);

  const thClassName = hijau
    ? "border border-[#2e8b57] bg-[#2e8b57] px-4 py-3 font-manrope text-sm font-bold text-white"
    : "border-b border-[#bec9c0] bg-[#f2f4f5] px-5 py-3.5 font-manrope text-xs font-bold uppercase tracking-[0.5px] text-[#3f4942]";
  const tdClassName = hijau
    ? "border border-[#2e8b57] px-4 py-3 align-top font-manrope text-sm text-[#0b1c30]"
    : "px-5 py-3.5 font-manrope text-sm text-[#3f4942]";

  return (
    <div className={`flex h-full flex-col overflow-hidden ${hijau ? "rounded-xl bg-white" : blockCardClassName}`}>
      {props.judul || props.cari ? (
        <div className={`flex flex-wrap items-center justify-between gap-4 ${hijau ? "pb-3" : "border-b border-[#bec9c0] px-5 py-4"}`}>
          <div>
            {props.judul ? <h3 className="font-manrope text-lg font-bold text-[#191c1d]">{props.judul}</h3> : null}
            {props.deskripsi ? <p className="font-manrope text-sm text-[#3f4942]">{props.deskripsi}</p> : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              unduhCsv(namaFileCsv(props.judul, "tabel"), [
                table.kolom.map((kolom) => kolom.label),
                ...table.rows.map((row) => row.cells.map((cell) => cell.replace(/\n/g, " "))),
                ...(table.totalRow ? [table.totalRow] : []),
              ])
            }
            title="Unduh tabel sebagai file Excel (CSV)"
            className="flex items-center gap-1.5 rounded-lg border border-[#c3c6d7] px-3 py-2 font-manrope text-xs font-semibold text-[#005032] hover:bg-[#f0fdf4]"
          >
            <DownloadIcon className="size-4" />
            Unduh
          </button>
          {props.cari ? (
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari..."
              aria-label={`Cari di ${props.judul || "tabel"}`}
              className="w-full max-w-[280px] rounded-lg border border-[#c3c6d7] bg-[#f8f9fe] px-3 py-2 font-manrope text-sm text-[#191c1d] focus:border-[#005032] focus:outline-none"
            />
          ) : null}
          </div>
        </div>
      ) : null}

      <div className={`overflow-x-auto ${hijau ? "rounded-lg border border-[#2e8b57]" : ""}`}>
        <table className="w-full min-w-[640px] border-collapse">
          <thead>
            <tr>
              {props.nomor ? <th className={`${thClassName} w-14 text-left`}>No</th> : null}
              {table.kolom.map((kolom, index) => (
                <th key={`${kolom.label}-${index}`} className={`${thClassName} ${RATA[kolom.rata]}`}>
                  {kolom.label}
                </th>
              ))}
              {adaTautan ? <th className={`${thClassName} w-24`} aria-label="Aksi" /> : null}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} className={hijau ? "" : "border-t border-[#eceeef] first:border-t-0"}>
                {props.nomor ? (
                  <td className={tdClassName}>
                    <span className="inline-flex size-7 items-center justify-center rounded bg-[rgba(0,80,50,0.1)] font-manrope text-xs font-bold text-[#005032]">
                      {String(rowIndex + 1).padStart(2, "0")}
                    </span>
                  </td>
                ) : null}
                {row.cells.map((cell, index) => (
                  <td key={index} className={`${tdClassName} ${RATA[table.kolom[index].rata]}`}>
                    <Cell value={cell} kolom={table.kolom[index]} />
                  </td>
                ))}
                {adaTautan ? (
                  <td className={tdClassName}>
                    {row.href ? (
                      <Link
                        href={row.href}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[rgba(0,80,50,0.25)] px-3 py-1.5 font-manrope text-xs font-semibold text-[#005032] hover:bg-[rgba(0,107,68,0.06)]"
                      >
                        {props.tautanLabel || "Detail"}
                        <ChevronRightIcon className="size-3.5" />
                      </Link>
                    ) : null}
                  </td>
                ) : null}
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={table.kolom.length + (props.nomor ? 1 : 0) + (adaTautan ? 1 : 0)} className="px-5 py-8 text-center font-manrope text-sm text-[#6b7280]">
                  {keyword ? "Tidak ada data yang cocok." : "Belum ada data."}
                </td>
              </tr>
            ) : null}
          </tbody>
          {table.totalRow && !keyword ? (
            <tfoot>
              <tr className={hijau ? "bg-[#2e8b57] text-white" : "border-t border-[#bec9c0] bg-[rgba(0,52,33,0.05)]"}>
                {props.nomor ? <td className={hijau ? "border border-[#2e8b57] px-4 py-3" : "px-5 py-3.5"} /> : null}
                {table.totalRow.map((cell, index) => (
                  <td
                    key={index}
                    className={`${hijau ? "border border-[#2e8b57] px-4 py-3 text-white" : "px-5 py-3.5 text-[#003421]"} font-manrope text-sm font-bold ${RATA[table.kolom[index].rata]}`}
                  >
                    {cell}
                  </td>
                ))}
                {adaTautan ? <td /> : null}
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>

      {props.keteranganBawah ? (
        <p className={`font-manrope text-xs text-[#3f4942] ${hijau ? "pt-2" : "border-t border-[#eceeef] px-5 py-3"}`}>{props.keteranganBawah}</p>
      ) : null}
    </div>
  );
}
