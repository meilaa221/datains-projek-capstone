interface MetricStatCardProps {
  iconSrc: string;
  iconWidth: number;
  iconHeight: number;
  iconBgClassName: string;
  badge?: string;
  label: string;
  value: string;
  progress?: {
    percent: number;
    colorClassName: string;
    caption: string;
  };
  trend?: {
    iconSrc: string;
    iconWidth: number;
    iconHeight: number;
    text: string;
    caption: string;
  };
}

export function MetricStatCard({
  iconSrc,
  iconWidth,
  iconHeight,
  iconBgClassName,
  badge,
  label,
  value,
  progress,
  trend,
}: MetricStatCardProps) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-[#bec9c0] bg-white p-[17px] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
      <div className="flex items-start justify-between">
        <div
          className={`flex size-10 items-center justify-center rounded-full ${iconBgClassName}`}
        >
          <img src={iconSrc} alt="" style={{ width: iconWidth, height: iconHeight }} />
        </div>
        {badge ? (
          <span className="rounded-full bg-[#9df5c3] px-2 py-1 font-manrope text-base font-bold text-[#005032]">
            {badge}
          </span>
        ) : null}
      </div>

      <p className="pt-1 font-manrope text-sm font-semibold text-[#3f4942]">{label}</p>
      <p className="font-manrope text-[28px] font-semibold leading-[36.4px] text-[#005032]">
        {value}
      </p>

      {progress ? (
        <>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#e6e8e9]">
            <div
              className={`h-full rounded-full ${progress.colorClassName}`}
              style={{ width: `${progress.percent}%` }}
            />
          </div>
          <p className="pt-1 font-manrope text-xs font-medium text-[#3f4942]">
            {progress.caption}
          </p>
        </>
      ) : null}

      {trend ? (
        <>
          <div className="flex items-center gap-1">
            <img
              src={trend.iconSrc}
              alt=""
              style={{ width: trend.iconWidth, height: trend.iconHeight }}
            />
            <span className="font-manrope text-base font-bold text-[#006b44]">
              {trend.text}
            </span>
          </div>
          <p className="font-manrope text-xs font-medium text-[#3f4942]">{trend.caption}</p>
        </>
      ) : null}
    </div>
  );
}
