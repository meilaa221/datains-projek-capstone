export function YearSelector({ year = "2025 / 2026" }: { year?: string }) {
  return (
    <div className="flex flex-col items-start gap-1">
      <p className="font-manrope text-base text-[#3f4942]">Tahun Akademik</p>
      <div className="flex w-40 items-center justify-between rounded-lg border border-[#bec9c0] bg-white py-2 pl-3 pr-2">
        <span className="font-manrope text-base text-[#191c1d]">{year}</span>
        <img
          src="/indikator-kinerja-utama/detail/icon-dropdown-chevron.svg"
          alt=""
          className="size-4"
        />
      </div>
    </div>
  );
}
