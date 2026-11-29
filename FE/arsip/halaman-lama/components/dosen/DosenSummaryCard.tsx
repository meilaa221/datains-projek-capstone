import type { ReactNode } from "react";

interface DosenSummaryCardProps {
  label: string;
  value: string;
  icon: ReactNode;
  iconBgClassName: string;
  progress: number;
  barColorClassName: string;
  caption: ReactNode;
}

export function DosenSummaryCard({
  label,
  value,
  icon,
  iconBgClassName,
  progress,
  barColorClassName,
  caption,
}: DosenSummaryCardProps) {
  return (
    <div className="flex flex-col gap-3 overflow-hidden rounded-xl border border-[#bec9c0] bg-white p-[25px] shadow-[0px_4px_20px_0px_rgba(0,0,0,0.05)]">
      <div className="flex items-start justify-between pb-1">
        <div className="flex flex-col gap-1">
          <p className="font-manrope text-base leading-6 text-[#3f4942]">{label}</p>
          <p className="font-manrope text-[32px] font-bold leading-6 text-[#005032]">{value}</p>
        </div>
        <span
          className={`flex size-12 shrink-0 items-center justify-center rounded-full ${iconBgClassName}`}
        >
          {icon}
        </span>
      </div>

      <div className="h-2 w-full rounded-full bg-[#f2f4f5]">
        <div
          className={`h-full rounded-full ${barColorClassName}`}
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="font-manrope text-xs font-medium leading-4 text-[#3f4942]">{caption}</p>
    </div>
  );
}
