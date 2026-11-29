// Inisial dua huruf dari nama, tanpa gelar depan (Prof., Dr., Ir.).
export function initials(nama: string) {
  return nama
    .replace(/(Prof|Dr|Ir)\.\s*/g, "")
    .split(/[\s,]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
