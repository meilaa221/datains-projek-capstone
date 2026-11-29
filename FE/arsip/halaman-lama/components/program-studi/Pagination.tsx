export function Pagination() {
  return (
    <div className="flex items-center justify-center gap-1 border-t border-[#bec9c0] bg-[#f2f4f5] px-6 py-4">
      <button
        type="button"
        aria-label="Halaman sebelumnya"
        className="flex size-10 items-center justify-center rounded-lg"
      >
        <img src="/program-studi/icon-pagination-prev.svg" alt="" className="h-3 w-[7.4px]" />
      </button>

      <button
        type="button"
        className="flex size-10 items-center justify-center rounded-lg bg-[#005032] font-manrope text-base font-bold text-white"
      >
        1
      </button>
      <button
        type="button"
        className="flex size-10 items-center justify-center rounded-lg font-manrope text-base text-[#191c1d]"
      >
        2
      </button>
      <button
        type="button"
        className="flex size-10 items-center justify-center rounded-lg font-manrope text-base text-[#191c1d]"
      >
        3
      </button>
      <span className="flex size-10 items-center justify-center font-manrope text-base text-[#3f4942]">
        ...
      </span>
      <button
        type="button"
        className="flex size-10 items-center justify-center rounded-lg font-manrope text-base text-[#191c1d]"
      >
        5
      </button>

      <button
        type="button"
        aria-label="Halaman berikutnya"
        className="flex size-10 items-center justify-center rounded-lg"
      >
        <img src="/program-studi/icon-pagination-next.svg" alt="" className="h-3 w-[7.4px]" />
      </button>
    </div>
  );
}
