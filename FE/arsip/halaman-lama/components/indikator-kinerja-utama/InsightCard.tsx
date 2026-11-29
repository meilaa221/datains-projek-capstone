import type { ReactNode } from "react";

interface InsightCardProps {
  iconSrc: string;
  iconWidth: number;
  iconHeight: number;
  standaloneIcon?: boolean;
  label: string;
  value: string;
  valueClassName?: string;
  footer?: ReactNode;
}

export function InsightCard({
  iconSrc,
  iconWidth,
  iconHeight,
  standaloneIcon = false,
  label,
  value,
  valueClassName = "font-noto-serif text-[32px] leading-[48px] text-[#005032]",
  footer,
}: InsightCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#bec9c0] bg-white p-[21px] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <p className="font-manrope text-xs font-medium text-[#3f4942]">{label}</p>
          <p className={valueClassName}>{value}</p>
        </div>
        {standaloneIcon ? (
          <img
            src={iconSrc}
            alt=""
            className="shrink-0"
            style={{ width: iconWidth, height: iconHeight }}
          />
        ) : (
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[rgba(0,107,68,0.1)]">
            <img src={iconSrc} alt="" style={{ width: iconWidth, height: iconHeight }} />
          </div>
        )}
      </div>

      {footer}
    </div>
  );
}
