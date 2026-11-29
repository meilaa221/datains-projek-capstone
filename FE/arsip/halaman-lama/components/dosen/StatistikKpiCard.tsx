import type { ReactNode } from "react";

interface StatistikKpiCardProps {
  icon: ReactNode;
  badge: ReactNode;
  label: string;
  value: string;
  progress: number;
  barColorClassName: string;
}

export function StatistikKpiCard({
  icon,
  badge,
  label,
  value,
  progress,
  barColorClassName,
}: StatistikKpiCardProps) {
  return (
    <div className="relative flex flex-col gap-4 overflow-hidden rounded-xl border border-[#bec9c0] bg-white p-[25px] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
      <div className="flex items-start justify-between">
        {icon}
        {badge}
      </div>
      <div className="flex flex-col gap-[3px]">
        <p className="font-manrope text-base leading-6 text-[#3f4942]">{label}</p>
        <p className="font-noto-serif text-[42px] font-bold leading-[50.4px] tracking-[-0.84px] text-[#191c1d]">
          {value}
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-[#eceeef]">
        <div className={`h-full ${barColorClassName}`} style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
