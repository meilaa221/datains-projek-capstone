import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string;
  valueColorClassName?: string;
  icon: ReactNode;
  borderColorClassName: string;
}

export function StatCard({
  label,
  value,
  valueColorClassName = "text-[#191c1d]",
  icon,
  borderColorClassName,
}: StatCardProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-col gap-3 p-5">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">{label}</span>
          {icon}
        </div>
        <p className={`text-3xl font-bold ${valueColorClassName}`}>{value}</p>
      </div>
      <div className={`h-1 w-full ${borderColorClassName}`} />
    </div>
  );
}
