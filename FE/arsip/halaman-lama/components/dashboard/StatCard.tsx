import type { ReactNode } from "react";

interface FeatureStatCardProps {
  label: string;
  value: string;
  trend?: string;
  iconSrc: string;
  iconWidth: number;
  iconHeight: number;
}

export function FeatureStatCard({
  label,
  value,
  trend,
  iconSrc,
  iconWidth,
  iconHeight,
}: FeatureStatCardProps) {
  return (
    <div className="flex h-[224px] items-center justify-between rounded-xl border border-[#f1f5f9] bg-white p-[25px] drop-shadow-[0px_4px_2px_rgba(0,0,0,0.25)]">
      <div className="flex flex-col items-start gap-1">
        <p className="text-[10px] font-bold uppercase tracking-[1px] text-emerald-800">
          {label}
        </p>
        <p className="font-abhaya text-[36px] leading-[40px] text-emerald-900">
          {value}
        </p>
        {trend ? (
          <div className="flex items-center gap-1 pt-1">
            <img
              src="/dashboard/icon-trend-up.svg"
              alt=""
              className="h-[6.4px] w-[11.1px]"
            />
            <span className="text-xs font-bold text-emerald-600">{trend}</span>
          </div>
        ) : null}
      </div>
      <img
        src={iconSrc}
        alt=""
        style={{ width: iconWidth, height: iconHeight }}
      />
    </div>
  );
}

interface MiniStatCardProps {
  label: string;
  value: ReactNode;
  helper: string;
}

export function MiniStatCard({ label, value, helper }: MiniStatCardProps) {
  return (
    <div className="flex flex-col items-start gap-1 rounded-xl border border-[#f1f5f9] bg-white p-[25px] drop-shadow-[0px_4px_2px_rgba(0,0,0,0.25)]">
      <p className="text-[10px] font-bold uppercase tracking-[1px] text-emerald-800">
        {label}
      </p>
      <p className="font-abhaya text-[36px] leading-[40px] text-emerald-900">
        {value}
      </p>
      <p className="text-[10px] font-medium text-emerald-700">{helper}</p>
    </div>
  );
}
