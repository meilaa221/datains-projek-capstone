export function JabatanBadge({ jabatan }: { jabatan: string }) {
  const muted = jabatan === "Asisten Ahli";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-manrope text-xs font-medium leading-4 whitespace-nowrap ${
        muted ? "bg-[#e1e3e4] text-[#3f4942]" : "bg-[#c6e9e9] text-[#4a6a6a]"
      }`}
    >
      {jabatan}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const aktif = status === "Aktif";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-manrope text-xs font-semibold leading-4 ${
        aktif ? "bg-[rgba(157,245,195,0.3)] text-[#005032]" : "bg-[#ffdad6] text-[#93000a]"
      }`}
    >
      <span className={`size-1.5 rounded-full ${aktif ? "bg-[#005032]" : "bg-[#ba1a1a]"}`} />
      {status}
    </span>
  );
}
