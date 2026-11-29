import Link from "next/link";

export function NavButtons({ back, next }: { back?: string; next?: string }) {
  return (
    <div className="flex justify-end gap-4 pt-2">
      {back ? (
        <Link
          href={back}
          className="flex items-center gap-2 rounded-lg border border-[#003421] bg-white px-[25px] py-[9px] font-alan text-sm font-bold leading-5 text-[#003421] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] hover:bg-[#f2f4f5]"
        >
          <img src="/tridharma/penelitian/icon-chevron-left.svg" alt="" className="h-[9px] w-[5.55px]" />
          Kembali
        </Link>
      ) : null}
      {next ? (
        <Link
          href={next}
          className="flex items-center gap-2 rounded-lg bg-[#003421] px-6 py-2 font-alan text-sm font-bold leading-5 text-white drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] hover:bg-[#004d33]"
        >
          Berikutnya
          <img src="/tridharma/penelitian/icon-chevron-right-white.svg" alt="" className="h-[9px] w-[5.55px]" />
        </Link>
      ) : null}
    </div>
  );
}
