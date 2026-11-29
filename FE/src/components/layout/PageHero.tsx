import type { ReactNode } from "react";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: ReactNode;
  descriptionClassName?: string;
}

export function PageHero({
  eyebrow,
  title,
  description,
  descriptionClassName = "max-w-3xl pt-2 font-work-sans text-lg leading-[29.25px] text-[#404944]",
}: PageHeroProps) {
  return (
    <section className="flex flex-col gap-2 rounded-xl border border-[#bec9c0] bg-white p-10 drop-shadow-[0px_4px_10px_rgba(0,0,0,0.05)]">
      <p className="font-manrope text-sm font-semibold uppercase tracking-[1.4px] text-[#446464]">
        {eyebrow}
      </p>
      <h1 className="font-noto-serif text-[28px] font-bold leading-[36.4px] text-[#191c1d]">
        {title}
      </h1>
      <p className={descriptionClassName}>{description}</p>
    </section>
  );
}
