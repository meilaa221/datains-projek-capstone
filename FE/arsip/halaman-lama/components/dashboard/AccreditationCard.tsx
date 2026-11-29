export function AccreditationCard() {
  return (
    <div
      className="relative flex flex-col overflow-hidden rounded-xl p-6 shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25),0px_4px_6px_-4px_rgba(0,0,0,0.1)]"
      style={{
        backgroundImage:
          "linear-gradient(135deg, rgb(6, 78, 59) 0%, rgb(6, 95, 70) 100%)",
      }}
    >
      <img
        src="/dashboard/decoration-accreditation-card.svg"
        alt=""
        className="pointer-events-none absolute -bottom-8 -right-8 h-28 w-[117.3px]"
      />

      <div>
        <p className="text-[10px] font-bold uppercase tracking-[1px] text-emerald-200">
          Akreditasi Institusi
        </p>
        <p className="pt-1 font-abhaya text-5xl leading-[60px] text-white">
          Unggul
        </p>
        <p className="italic text-lg leading-7 text-emerald-100">
          &quot;Unggul &amp; Terpercaya&quot;
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-[17px]">
        <div className="flex items-center gap-2">
          <img src="/dashboard/icon-calendar.svg" alt="" className="h-[19.15px] w-[17.9px]" />
          <div>
            <p className="text-[8px] font-bold uppercase text-emerald-200">
              Masa Berlaku
            </p>
            <p className="text-xs font-bold text-white">2024 — 2028</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <img src="/dashboard/icon-verified.svg" alt="" className="size-[19.08px]" />
          <div>
            <p className="text-right text-[8px] font-bold uppercase text-emerald-200">
              Status
            </p>
            <p className="text-right text-xs font-bold text-white">
              Terverifikasi
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
