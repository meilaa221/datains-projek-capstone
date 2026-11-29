interface MetricSummaryTileProps {
  iconSrc: string;
  iconWidth: number;
  iconHeight: number;
  iconBgClassName: string;
  label: string;
  value: string;
  progressPercent: number;
  progressColorClassName: string;
  footerIconSrc: string;
  footerIconWidth: number;
  footerIconHeight: number;
  footerText: string;
}

export function MetricSummaryTile({
  iconSrc,
  iconWidth,
  iconHeight,
  iconBgClassName,
  label,
  value,
  progressPercent,
  progressColorClassName,
  footerIconSrc,
  footerIconWidth,
  footerIconHeight,
  footerText,
}: MetricSummaryTileProps) {
  return (
    <div className="flex min-h-[150px] flex-col justify-between rounded-xl border border-[#bec9c0] bg-white p-[17px] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <p className="font-manrope text-base uppercase tracking-[-0.4px] text-[#3f4942]">
            {label}
          </p>
          <p className="font-manrope text-base text-[#191c1d]">{value}</p>
        </div>
        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${iconBgClassName}`}
        >
          <img src={iconSrc} alt="" style={{ width: iconWidth, height: iconHeight }} />
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-7">
        <div className="h-1 w-full overflow-hidden rounded-full bg-[#f2f4f5]">
          <div
            className={`h-full rounded-full ${progressColorClassName}`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="flex items-center gap-1">
          <img
            src={footerIconSrc}
            alt=""
            style={{ width: footerIconWidth, height: footerIconHeight }}
          />
          <span className="font-manrope text-base text-[#3f4942]">{footerText}</span>
        </div>
      </div>
    </div>
  );
}

interface PeriodSummaryTileProps {
  iconSrc: string;
  iconWidth: number;
  iconHeight: number;
  primaryText: string;
  secondaryText: string;
}

export function PeriodSummaryTile({
  iconSrc,
  iconWidth,
  iconHeight,
  primaryText,
  secondaryText,
}: PeriodSummaryTileProps) {
  return (
    <div className="flex min-h-[150px] flex-col justify-between rounded-xl border border-[#bec9c0] bg-white p-4 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
      <div className="flex items-start justify-between">
        <p className="font-manrope text-base uppercase tracking-[-0.4px] text-[#3f4942] opacity-80">
          Periode
        </p>
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/20">
          <img src={iconSrc} alt="" style={{ width: iconWidth, height: iconHeight }} />
        </div>
      </div>

      <div className="flex flex-col gap-1 pt-3.5">
        <p className="font-manrope text-base text-black">{primaryText}</p>
        <p className="font-manrope text-base text-[#3f4942]/70">{secondaryText}</p>
      </div>
    </div>
  );
}
