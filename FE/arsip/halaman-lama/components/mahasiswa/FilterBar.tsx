interface FilterFieldProps {
  label: string;
  value: string;
}

function FilterField({ label, value }: FilterFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs text-slate-500">{label}</label>
      <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2.5">
        <span className="text-sm text-[#191c1d]">{value}</span>
        <img
          src="/program-studi/icon-dropdown-chevron.svg"
          alt=""
          className="size-4 shrink-0"
        />
      </div>
    </div>
  );
}

export function FilterBar({ semester = "Genap 2025/2026" }: { semester?: string }) {
  return (
    <div className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-6">
      <div className="min-w-[160px] flex-1">
        <FilterField label="Semester" value={semester} />
      </div>
      <div className="min-w-[160px] flex-1">
        <FilterField label="Jenjang" value="Semua Jenjang" />
      </div>
      <div className="min-w-[160px] flex-1">
        <FilterField label="Fakultas" value="Semua Fakultas" />
      </div>
      <div className="min-w-[160px] flex-1">
        <FilterField label="Program Studi" value="Semua Prodi" />
      </div>
      <button
        type="button"
        className="h-[42px] shrink-0 rounded-lg bg-blue-100 px-6 text-sm font-medium text-blue-900"
      >
        Terapkan Filter
      </button>
    </div>
  );
}
