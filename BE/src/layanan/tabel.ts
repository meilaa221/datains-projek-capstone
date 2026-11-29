import { requireAdmin } from "@/lib/require-admin";
import { MAX_UKURAN_FILE, bacaLembarMentah } from "@/lib/sumber-data/file";

const MAX_BARIS_TABEL = 2000;

/** Baca file CSV/Excel menjadi judul kolom + baris teks, untuk mengisi tabel manual di editor halaman. */
export async function bacaFileTabel(
  formData: FormData,
): Promise<{ error: string } | { sheets: string[]; sheet: string; header: string[]; rows: string[][] }> {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Pilih file terlebih dahulu." };
  if (file.size > MAX_UKURAN_FILE) return { error: "Ukuran file maksimal 10 MB." };
  try {
    const lembar = await bacaLembarMentah(file.name, Buffer.from(await file.arrayBuffer()));
    const nama = String(formData.get("sheet") ?? "");
    const pilihan = lembar.find((item) => item.nama === nama) ?? lembar[0];
    if (!pilihan || pilihan.rows.length === 0) return { error: "File kosong." };
    const [header, ...rows] = pilihan.rows;
    if (rows.length > MAX_BARIS_TABEL) return { error: `Tabel maksimal ${MAX_BARIS_TABEL.toLocaleString("id-ID")} baris.` };
    return { sheets: lembar.map((item) => item.nama), sheet: pilihan.nama, header, rows };
  } catch (error) {
    return { error: (error as Error).message };
  }
}
