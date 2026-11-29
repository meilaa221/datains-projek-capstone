import type { ReactNode } from "react";

interface DistributionCardProps {
  icon: ReactNode;
  title: string;
  total: number;
  items: { label: string; value: number }[];
}

export function DistributionCard({ icon, title, total, items }: DistributionCardProps) {
  return (
    <div className="flex flex-col gap-6 rounded-xl border border-[#bec9c0] bg-white p-[25px] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
      <div className="flex items-center gap-2">
        {icon}
        <h5 className="font-manrope text-lg font-bold leading-6 tracking-[0.9px] text-[#191c1d]">{title}</h5>
      </div>
      <div className="flex flex-col gap-4">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col gap-1">
            <div className="flex items-start justify-between font-manrope text-sm leading-5">
              <span className="font-semibold text-[#191c1d]">{item.label}</span>
              <span className="font-bold text-[#005032]">{item.value.toLocaleString("en-US")}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#f2f4f5]">
              <div className="h-full bg-[#006b44]" style={{ width: `${(item.value / total) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
