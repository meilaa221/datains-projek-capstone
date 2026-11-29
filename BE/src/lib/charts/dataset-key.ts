import { prisma } from "@/lib/prisma";

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Kunci dataset unik dari namanya, diberi akhiran -2, -3, ... bila sudah terpakai. */
export async function uniqueDatasetKey(nama: string) {
  const base = slugify(nama) || "dataset";
  let key = base;
  for (let suffix = 2; await prisma.dataset.findUnique({ where: { key } }); suffix++) key = `${base}-${suffix}`;
  return key;
}
