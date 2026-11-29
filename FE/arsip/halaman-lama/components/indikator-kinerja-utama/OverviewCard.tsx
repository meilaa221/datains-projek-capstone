import type { ReactNode } from "react";

interface OverviewCardProps {
  label: string;
  value: string;
  valueColorClassName?: string;
  icon: ReactNode;
  progress?: {
    percent: number;
    colorClassName: string;
  };
  caption: ReactNode;
}

export function OverviewCard({
  label,
  value,
  valueColorClassName = "text-[#191c1d]",
  icon,
  progress,
  caption,
}: OverviewCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#bec9c0] bg-white p-[21px] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <p className="font-manrope text-sm text-[#3f4942]">{label}</p>
          <p className={`font-manrope text-[32px] font-bold leading-[1.2] ${valueColorClassName}`}>
            {value}
          </p>
        </div>
        <div className="flex size-10 shrink-0 items-center justify-center">{icon}</div>
      </div>

      {progress ? (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f2f4f5]">
          <div
            className={`h-full rounded-full ${progress.colorClassName}`}
            style={{ width: `${progress.percent}%` }}
          />
        </div>
      ) : null}

      <div className="font-manrope text-xs text-[#3f4942]">{caption}</div>
    </div>
  );
}
