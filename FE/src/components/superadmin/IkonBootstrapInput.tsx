"use client";

import { namaIkonBootstrap } from "@/lib/charts/tampilan";

// Ikon yang sering dipakai di dashboard kampus, sebagai pilihan cepat. Ikon lain cukup diketik/ditempel.
const IKON_POPULER = [
  "people-fill", "person-check-fill", "person-badge", "mortarboard-fill", "book-fill", "journal-text",
  "building", "bank", "award-fill", "trophy-fill", "star-fill", "patch-check-fill",
  "graph-up-arrow", "bar-chart-fill", "pie-chart-fill", "clipboard-check", "calendar-event", "clock-history",
  "globe2", "geo-alt-fill", "briefcase-fill", "cash-coin", "wallet2", "shield-check",
  "file-earmark-text", "folder2-open", "laptop", "lightbulb-fill", "heart-pulse", "arrow-left-right",
  "check-circle-fill", "exclamation-triangle-fill", "info-circle-fill", "database-fill-check",
];

const inputClassName =
  "w-full rounded-lg border border-[#d1d5db] bg-white px-3 py-2 font-inter text-sm text-[#191c1d] focus:border-[#005032] focus:outline-none focus:ring-2 focus:ring-[#005032]/15";

/**
 * Pilihan ikon Bootstrap Icons. Admin bisa mengetik nama ("people-fill"), menempel kelas
 * (`<i class="bi bi-people-fill">`), atau menempel link halaman ikon dari icons.getbootstrap.com.
 */
export function IkonBootstrapInput({ value, onChange, warna = "#005032" }: { value: string; onChange: (ikon: string) => void; warna?: string }) {
  const nama = namaIkonBootstrap(value);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <span
          className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-[#e5e7eb] text-lg"
          style={{ color: warna }}
          title={nama || "Tanpa ikon"}
        >
          {nama ? <i className={`bi bi-${nama}`} aria-hidden="true" /> : <span className="font-inter text-xs text-[#9ca3af]">—</span>}
        </span>
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={() => onChange(namaIkonBootstrap(value))}
          placeholder="people-fill, atau tempel link ikon"
          aria-label="Nama atau link ikon Bootstrap"
          className={inputClassName}
        />
      </div>
      {value && !nama ? <span className="font-inter text-xs text-[#b91c1c]">Nama ikon tidak dikenali.</span> : null}
      <div role="radiogroup" aria-label="Ikon populer" className="grid grid-cols-[repeat(auto-fill,minmax(34px,1fr))] gap-1 rounded-lg border border-[#e5e7eb] bg-white p-1.5">
        <button
          type="button"
          role="radio"
          aria-checked={!nama}
          aria-label="Tanpa ikon"
          title="Tanpa ikon"
          onClick={() => onChange("")}
          className={`flex size-[34px] items-center justify-center rounded-md font-inter text-[10px] font-semibold ${!nama ? "text-white" : "text-[#404943] hover:bg-[#f2f4f5]"}`}
          style={!nama ? { backgroundColor: warna } : undefined}
        >
          —
        </button>
        {IKON_POPULER.map((ikon) => (
          <button
            key={ikon}
            type="button"
            role="radio"
            aria-checked={nama === ikon}
            aria-label={ikon}
            title={ikon}
            onClick={() => onChange(ikon)}
            className={`flex size-[34px] items-center justify-center rounded-md text-base ${nama === ikon ? "text-white" : "text-[#404943] hover:bg-[#f2f4f5]"}`}
            style={nama === ikon ? { backgroundColor: warna } : undefined}
          >
            <i className={`bi bi-${ikon}`} aria-hidden="true" />
          </button>
        ))}
      </div>
      <a href="https://icons.getbootstrap.com/" target="_blank" rel="noreferrer" className="w-fit font-inter text-xs font-semibold text-[#005032] hover:underline">
        Cari ikon lain di icons.getbootstrap.com ↗
      </a>
    </div>
  );
}

/** Pemilih warna bebas (hex) dengan beberapa warna cepat. */
export function WarnaBebasInput({ value, onChange, label }: { value: string; onChange: (hex: string) => void; label: string }) {
  const cepat = ["#005032", "#16a34a", "#446464", "#2563eb", "#7c3aed", "#d97706", "#ea580c", "#ba1a1a", "#6f7a71", "#0b1c30"];
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="color"
        aria-label={label}
        value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#005032"}
        onChange={(event) => onChange(event.target.value)}
        className="h-8 w-10 cursor-pointer rounded border border-[#d1d5db] bg-white p-0.5"
      />
      {cepat.map((warna) => (
        <button
          key={warna}
          type="button"
          aria-label={warna}
          title={warna}
          onClick={() => onChange(warna)}
          className={`size-6 rounded-full ring-offset-2 ${value.toLowerCase() === warna ? "ring-2 ring-[#191c1d]" : "hover:ring-2 hover:ring-[#d1d5db]"}`}
          style={{ backgroundColor: warna }}
        />
      ))}
    </div>
  );
}
