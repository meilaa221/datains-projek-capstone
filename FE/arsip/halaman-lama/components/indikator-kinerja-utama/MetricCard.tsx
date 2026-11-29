interface MetricCardProps {
  iconSrc: string;
  iconWidth: number;
  iconHeight: number;
  value: string;
  label: string;
  progressPercent: number;
  progressColorClassName: string;
}

export function MetricCard({
  iconSrc,
  iconWidth,
  iconHeight,
  value,
  label,
  progressPercent,
  progressColorClassName,
}: MetricCardProps) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-[#bec9c0] bg-white p-[25px] drop-shadow-[0px_4px_10px_rgba(0,0,0,0.05)]">
      <div className="flex items-start justify-between pb-4">
        <img src={iconSrc} alt="" style={{ width: iconWidth, height: iconHeight }} />
        <p className="font-manrope text-[32px] font-bold leading-[48px] text-[#191c1d]">
          {value}
        </p>
      </div>

      <p className="pb-6 font-manrope text-base text-[#3f4942]">{label}</p>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e6e8e9]">
        <div
          className={`h-full rounded-full ${progressColorClassName}`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}
