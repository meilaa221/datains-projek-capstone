import type { ReactNode } from "react";

const valueSizeClasses = {
  24: "text-[24px] leading-[36px]",
  28: "text-[28px] leading-[36.4px]",
  32: "text-[32px] leading-[48px]",
} as const;

interface StatOverviewCardProps {
  label: string;
  value: string;
  valueSize?: 24 | 28 | 32;
  valueColorClassName?: string;
  iconSrc: string;
  iconWidth: number;
  iconHeight: number;
  iconBgClassName: string;
  progress?: {
    percent: number;
    colorClassName: string;
  };
  caption: ReactNode;
  captionRight?: ReactNode;
}

export function StatOverviewCard({
  label,
  value,
  valueSize = 32,
  valueColorClassName = "text-[#005032]",
  iconSrc,
  iconWidth,
  iconHeight,
  iconBgClassName,
  progress,
  caption,
  captionRight,
}: StatOverviewCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#bec9c0] bg-white p-[21px] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <p className="font-manrope text-xs font-medium uppercase tracking-[0.6px] text-[#3f4942]">
            {label}
          </p>
          <p className={`font-noto-serif ${valueSizeClasses[valueSize]} ${valueColorClassName}`}>
            {value}
          </p>
        </div>
        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-full ${iconBgClassName}`}
        >
          <img src={iconSrc} alt="" style={{ width: iconWidth, height: iconHeight }} />
        </div>
      </div>

      {progress ? (
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#e6e8e9]">
          <div
            className={`h-full rounded-full ${progress.colorClassName}`}
            style={{ width: `${progress.percent}%` }}
          />
        </div>
      ) : null}

      {captionRight ? (
        <div className="flex items-center justify-between">
          <span className="font-manrope text-xs font-medium text-[#3f4942]">{caption}</span>
          <span className="font-manrope text-xs font-bold text-[#005032]">{captionRight}</span>
        </div>
      ) : (
        <p className="font-manrope text-xs font-medium text-[#3f4942]">{caption}</p>
      )}
    </div>
  );
}
