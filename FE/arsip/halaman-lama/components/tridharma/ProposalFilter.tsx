"use client";

import { useState } from "react";

const jenisOptions = ["Penelitian", "Pengabdian"];
const fakultasOptions = [
  "Pertanian",
  "Peternakan",
  "Ekonomi dan Bisnis",
  "Hukum",
  "Kedokteran dan Ilmu Kesehatan",
  "Keguruan dan Ilmu Pendidikan",
];

function Select({
  label,
  value,
  allLabel,
  options,
  onChange,
}: {
  label: string;
  value: string;
  allLabel: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="font-inter text-sm font-semibold leading-5 text-[#374151]">{label}</span>
      <span className="relative">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full appearance-none rounded-lg border border-[#d1d5db] bg-white py-[9px] pl-[13px] pr-[41px] font-inter text-sm leading-5 text-[#1f2937] focus:border-[#004d33] focus:outline-none"
        >
          <option value="">{allLabel}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <img
          src="/tridharma/penelitian/icon-select-chevron.svg"
          alt=""
          className="pointer-events-none absolute right-[9px] top-1/2 size-[21px] -translate-y-1/2"
        />
      </span>
    </label>
  );
}

export function ProposalFilter() {
  const [jenis, setJenis] = useState("");
  const [fakultas, setFakultas] = useState("");

  return (
    <section className="grid grid-cols-1 items-end gap-6 rounded-xl border border-[#f3f4f6] bg-white p-[25px] md:grid-cols-3">
      <Select label="Jenis Proposal" value={jenis} allLabel="Semua Jenis" options={jenisOptions} onChange={setJenis} />
      <Select
        label="Fakultas"
        value={fakultas}
        allLabel="Semua Fakultas"
        options={fakultasOptions}
        onChange={setFakultas}
      />
      <div className="flex gap-2">
        <button
          type="button"
          className="flex-1 rounded-lg bg-[#004d33] px-4 py-[9px] font-inter text-sm font-semibold leading-5 text-white hover:bg-[#003421]"
        >
          Terapkan Filter
        </button>
        <button
          type="button"
          onClick={() => {
            setJenis("");
            setFakultas("");
          }}
          className="rounded-lg border border-[#e5e7eb] px-[17px] py-[9px] font-inter text-sm leading-5 text-[#4b5563] hover:bg-[#f9fafb]"
        >
          Reset
        </button>
      </div>
    </section>
  );
}
