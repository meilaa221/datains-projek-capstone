interface SummaryCardProps {
  label: string[];
  value: string;
  valueClassName?: string;
  iconSrc: string;
  iconBgClassName: string;
  iconWrapperClassName: string;
  iconWidth: number;
  iconHeight: number;
  progressPercent: number;
  progressColorClassName: string;
  helper: string;
  helperClassName?: string;
}

export function SummaryCard({
  label,
  value,
  valueClassName = "text-[#191c1d]",
  iconSrc,
  iconBgClassName,
  iconWrapperClassName,
  iconWidth,
  iconHeight,
  progressPercent,
  progressColorClassName,
  helper,
  helperClassName = "text-[#3f4942] font-medium",
}: SummaryCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#bec9c0] bg-white p-[25px] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-[3px]">
          <p className="font-manrope text-xs font-bold uppercase tracking-[0.6px] text-[#3f4942]">
            {label.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
          <p
            className={`font-noto-serif text-[42px] font-bold leading-[50.4px] tracking-[-0.84px] ${valueClassName}`}
          >
            {value}
          </p>
        </div>
        <div
          className={`flex shrink-0 items-center justify-center rounded-full ${iconBgClassName} ${iconWrapperClassName}`}
        >
          <img src={iconSrc} alt="" style={{ width: iconWidth, height: iconHeight }} />
        </div>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#eceeef]">
        <div
          className={`h-full rounded-full ${progressColorClassName}`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <p className={`font-manrope text-xs ${helperClassName}`}>{helper}</p>
    </div>
  );
}
