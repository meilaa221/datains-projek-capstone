"use client";

export function Toggle({
  checked,
  onChange,
  label,
  onClassName = "bg-[#16a374]",
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  onClassName?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? onClassName : "bg-[#e1e3e4]"}`}
    >
      <span
        className={`absolute top-1 size-4 rounded-full bg-white shadow transition-all ${checked ? "left-6" : "left-1"}`}
      />
    </button>
  );
}
