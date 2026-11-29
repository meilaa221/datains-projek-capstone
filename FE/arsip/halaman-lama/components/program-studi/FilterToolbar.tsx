interface FilterSelectProps {
  label: string;
  value: string;
}

function FilterSelect({ label, value }: FilterSelectProps) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-[#bec9c0] bg-[#f8fafb] px-[13px] py-[9px]">
      <span className="font-manrope text-xs font-bold text-[#3f4942]">
        {label}
      </span>
      <span className="font-manrope text-sm font-semibold text-[#191c1d]">
        {value}
      </span>
      <img
        src="/program-studi/icon-dropdown-chevron.svg"
        alt=""
        className="size-[21px]"
      />
    </div>
  );
}

interface FilterToolbarProps {
  totalShowing: string;
  totalCount: number;
}

export function FilterToolbar({ totalShowing, totalCount }: FilterToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#bec9c0] bg-white/50 px-6 py-6 backdrop-blur-[2px]">
      <div className="flex flex-wrap items-center gap-3">
        <FilterSelect label="Fakultas:" value="Semua Fakultas" />
        <FilterSelect label="Jenjang:" value="Semua Jenjang" />
        <FilterSelect label="Status:" value="Semua Status" />
      </div>
      <p className="font-manrope text-xs font-medium text-[#3f4942]">
        Menampilkan <span className="font-bold">{totalShowing}</span> dari{" "}
        <span className="font-bold">{totalCount}</span> prodi
      </p>
    </div>
  );
}
