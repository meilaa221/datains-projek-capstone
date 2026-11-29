"use client";

const kelas =
  "w-auto rounded-lg border border-[#d1d5db] bg-white px-2.5 py-2 font-inter text-xs text-[#191c1d] focus:border-[#005032] focus:outline-none focus:ring-2 focus:ring-[#005032]/15 disabled:bg-[#f3f4f6] disabled:text-[#9ca3af]";

/**
 * Letak menu di sidebar: menu utama, atau submenu dari salah satu menu utama.
 * Menu yang masih punya submenu tidak bisa dijadikan submenu (sidebar hanya dua tingkat).
 */
export function PilihLetak({
  label,
  indukSekarang,
  pilihanInduk,
  punyaSubmenu,
  pending,
  onPindah,
}: {
  label: string;
  /** null = menu utama. */
  indukSekarang: string | null;
  /** Menu utama lain yang bisa menjadi induk. */
  pilihanInduk: { id: string; label: string }[];
  punyaSubmenu: boolean;
  pending: boolean;
  onPindah: (parentId: string | null) => void;
}) {
  return (
    <select
      aria-label={`Letak ${label} di sidebar`}
      title={punyaSubmenu ? "Menu ini masih berisi halaman lain, jadi tetap menjadi menu utama." : "Pindahkan ke menu utama atau ke dalam grup lain"}
      value={indukSekarang ?? ""}
      disabled={pending}
      onChange={(event) => onPindah(event.target.value || null)}
      className={kelas}
    >
      <option value="">Pindah ke: menu utama</option>
      {pilihanInduk.map((induk) => (
        <option key={induk.id} value={induk.id} disabled={punyaSubmenu}>
          Pindah ke: dalam “{induk.label}”
        </option>
      ))}
    </select>
  );
}
