export function SectionBanner({ title }: { title: string }) {
  return (
    <div className="rounded-md bg-emerald-100 px-4 py-2.5">
      <h3 className="font-manrope text-sm font-extrabold text-emerald-900">{title}</h3>
    </div>
  );
}
