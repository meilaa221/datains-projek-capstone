import type { ReactNode } from "react";

interface PublikasiSummaryCardProps {
  label: string;
  value: string;
  valueColorClassName?: string;
  icon: ReactNode;
  footer: ReactNode;
}

export function PublikasiSummaryCard({
  label,
  value,
  valueColorClassName = "text-[#191c1d]",
  icon,
  footer,
}: PublikasiSummaryCardProps) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#bec9c0] bg-[#f8fafb] p-[21px] drop-shadow-[0px_4px_10px_rgba(0,0,0,0.05)]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-[3px]">
          <p className="max-w-[140px] font-manrope text-xs font-medium uppercase leading-4 tracking-[1.2px] text-[#3f4942]">
            {label}
          </p>
          <p
            className={`font-noto-serif text-[42px] font-bold leading-[50.4px] tracking-[-0.84px] ${valueColorClassName}`}
          >
            {value}
          </p>
        </div>
        {icon}
      </div>
      {footer}
    </div>
  );
}

export function ShareBar({ percent, barColorClassName }: { percent: number; barColorClassName: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="h-1 w-full overflow-hidden rounded-full bg-[#e6e8e9]">
        <div className={`h-full ${barColorClassName}`} style={{ width: `${percent}%` }} />
      </div>
      <p className="font-manrope text-[10px] leading-[15px] text-[#3f4942]">
        {percent.toLocaleString("en-US")}% dari total publikasi
      </p>
    </div>
  );
}
