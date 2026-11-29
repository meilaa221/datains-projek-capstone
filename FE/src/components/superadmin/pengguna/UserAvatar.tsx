import { initials } from "@/lib/initials";

export function UserAvatar({ nama, sizeClassName = "size-8" }: { nama: string; sizeClassName?: string }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-[#a7f3d0] font-inter text-xs font-bold text-[#065f46] ${sizeClassName}`}
    >
      {initials(nama)}
    </span>
  );
}
