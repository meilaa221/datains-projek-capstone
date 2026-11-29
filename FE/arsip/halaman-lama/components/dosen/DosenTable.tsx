"use client";

import Link from "next/link";
import { useState } from "react";
import { JabatanBadge, StatusBadge } from "./DosenBadges";
import type { Dosen } from "./data";

interface SelectFieldProps {
  label: string;
  value: string;
  options: string[];
  allLabel: string;
  onChange: (value: string) => void;
}

function SelectField({ label, value, options, allLabel, onChange }: SelectFieldProps) {
  return (
    <label className="flex min-w-[200px] flex-col gap-1.5">
      <span className="font-manrope text-xs font-medium leading-4 text-[#3f4942]">{label}</span>
      <span className="relative">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full appearance-none rounded-lg bg-[#f2f4f5] py-2 pl-4 pr-10 font-manrope text-base leading-6 text-[#191c1d] focus:outline-none"
        >
          <option value="">{allLabel}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <img
          src="/dosen/profil/icon-select-chevron.svg"
          alt=""
          className="pointer-events-none absolute right-2 top-1/2 size-6 -translate-y-1/2"
        />
      </span>
    </label>
  );
}

const headerCellClassName =
  "border-b border-[#bec9c0] px-6 py-4 font-manrope text-base font-bold leading-6 text-[#3f4942]";

export function DosenTable({ rows, total }: { rows: Dosen[]; total: number }) {
  const [fakultas, setFakultas] = useState("");
  const [prodi, setProdi] = useState("");
  const [query, setQuery] = useState("");

  const fakultasOptions = [...new Set(rows.map((row) => row.fakultas))];
  const prodiOptions = [
    ...new Set(rows.filter((row) => !fakultas || row.fakultas === fakultas).map((row) => row.prodi)),
  ];

  const keyword = query.trim().toLowerCase();
  const filtered = rows.filter(
    (row) =>
      (!fakultas || row.fakultas === fakultas) &&
      (!prodi || row.prodi === prodi) &&
      (!keyword || row.nama.toLowerCase().includes(keyword) || row.nidn.includes(keyword)),
  );

  return (
    <section className="overflow-hidden rounded-xl border border-[#bec9c0] bg-white shadow-[0px_4px_20px_0px_rgba(0,0,0,0.05)]">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#bec9c0] px-6 pb-[25px] pt-6">
        <div className="flex flex-wrap gap-3">
          <SelectField
            label="Fakultas"
            value={fakultas}
            options={fakultasOptions}
            allLabel="Semua Fakultas"
            onChange={(value) => {
              setFakultas(value);
              setProdi("");
            }}
          />
          <SelectField
            label="Program Studi"
            value={prodi}
            options={prodiOptions}
            allLabel="Semua Prodi"
            onChange={setProdi}
          />
        </div>

        <div className="relative w-full max-w-[448px] flex-1">
          <img
            src="/dosen/profil/icon-search.svg"
            alt=""
            className="pointer-events-none absolute left-3 top-1/2 size-[13.5px] -translate-y-1/2"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari dosen lain..."
            className="w-full rounded-lg border border-[#c3c6d7] bg-[#f2f3ff] py-2.5 pl-[41px] pr-[17px] font-inter text-sm text-[#191c1d] placeholder:text-[#6b7280] focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse text-left">
          <thead className="bg-[#f2f4f5]">
            <tr>
              <th className={`${headerCellClassName} w-20`}>No.</th>
              <th className={headerCellClassName}>
                Nama Dosen &amp;
                <br />
                NIDN
              </th>
              <th className={headerCellClassName}>Fakultas</th>
              <th className={headerCellClassName}>
                Program
                <br />
                Studi
              </th>
              <th className={headerCellClassName}>
                Jabatan
                <br />
                Fungsional
              </th>
              <th className={headerCellClassName}>Status</th>
              <th className={`${headerCellClassName} text-center`}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row, index) => {
              const aktif = row.status === "Aktif";
              return (
                <tr key={row.nidn} className="border-t border-[#bec9c0] first:border-t-0">
                  <td className="px-6 py-6">
                    <span
                      className={`flex size-8 items-center justify-center rounded font-manrope text-sm font-bold ${
                        aktif
                          ? "bg-[rgba(0,107,68,0.1)] text-[#005032]"
                          : "bg-[rgba(255,218,214,0.1)] text-[#ba1a1a]"
                      }`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </td>
                  <td className="max-w-[180px] py-6 pl-6">
                    <p className="font-noto-serif text-base leading-6 text-[#191c1d]">{row.nama}</p>
                    <p className="font-mono text-xs leading-4 text-[#3f4942]">NIDN: {row.nidn}</p>
                  </td>
                  <td className="max-w-[160px] py-6 pl-12 pr-6 font-manrope text-base leading-6 text-[#191c1d]">
                    {row.fakultas}
                  </td>
                  <td className="max-w-[150px] px-6 py-6 font-manrope text-base leading-6 text-[#191c1d]">
                    {row.prodi}
                  </td>
                  <td className="px-6 py-6">
                    <JabatanBadge jabatan={row.jabatan} />
                  </td>
                  <td className="px-6 py-6">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-6 py-6 text-center">
                    <Link
                      href={`/dosen/profil/${row.nidn}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(0,80,50,0.2)] px-[17px] py-[7px] font-manrope text-xs font-semibold leading-4 text-[#005032] hover:bg-[rgba(0,107,68,0.05)]"
                    >
                      <img src="/dosen/profil/icon-eye.svg" alt="" className="h-[11.25px] w-[16.5px]" />
                      Profil
                    </Link>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-10 text-center font-manrope text-sm text-[#3f4942]">
                  Tidak ada dosen yang cocok dengan filter.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#bec9c0] px-6 pb-6 pt-[25px]">
        <p className="font-manrope text-xs font-medium leading-4 text-[#3f4942]">
          Menampilkan 1-10 dari {total.toLocaleString("en-US")} Dosen
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Halaman sebelumnya"
            disabled
            className="flex size-10 items-center justify-center rounded-lg border border-[#bec9c0] opacity-30"
          >
            <img src="/dosen/profil/icon-pagination-prev.svg" alt="" className="h-3 w-[7.4px]" />
          </button>
          <button
            type="button"
            className="flex size-10 items-center justify-center rounded-lg bg-[#005032] font-manrope text-base text-white"
          >
            1
          </button>
          {["2", "3"].map((page) => (
            <button
              key={page}
              type="button"
              className="flex size-10 items-center justify-center rounded-lg border border-[#bec9c0] font-manrope text-base text-[#3f4942]"
            >
              {page}
            </button>
          ))}
          <span className="px-2 font-manrope text-base text-[#3f4942]">...</span>
          <button
            type="button"
            className="flex size-10 items-center justify-center rounded-lg border border-[#bec9c0] font-manrope text-base text-[#3f4942]"
          >
            125
          </button>
          <button
            type="button"
            aria-label="Halaman berikutnya"
            className="flex size-10 items-center justify-center rounded-lg border border-[#bec9c0]"
          >
            <img src="/dosen/profil/icon-pagination-next.svg" alt="" className="h-3 w-[7.4px]" />
          </button>
        </div>
      </div>
    </section>
  );
}
