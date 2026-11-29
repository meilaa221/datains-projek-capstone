import { catat } from "@/lib/audit";
import { simpanPengaturanDb } from "@/lib/pengaturan";
import { LOGO_TYPES, MAX_LOGO_BYTES, RADIUS_OPTIONS, SESI_MAX, SESI_MIN, type PengaturanInstitusi } from "@/lib/pengaturan-shared";
import { requireSuperadmin } from "@/lib/require-admin";

const teks = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

export async function simpanPengaturan(input: PengaturanInstitusi): Promise<{ error?: string }> {
  const sesi = await requireSuperadmin();

  const namaUniversitas = teks(input.namaUniversitas, 150);
  if (!namaUniversitas) return { error: "Nama universitas wajib diisi." };
  const sesiTimeout = Math.round(Number(input.sesiTimeout));
  if (!Number.isFinite(sesiTimeout) || sesiTimeout < SESI_MIN || sesiTimeout > SESI_MAX) {
    return { error: `Durasi sesi harus antara ${SESI_MIN} dan ${SESI_MAX} menit.` };
  }
  const warnaTema = /^#[0-9a-f]{6}$/i.test(String(input.warnaTema)) ? String(input.warnaTema).toUpperCase() : "#004D33";

  const logo = String(input.logo ?? "");
  if (logo) {
    const match = /^data:([a-z+/]+);base64,([A-Za-z0-9+/=]+)$/.exec(logo);
    if (!match || !(LOGO_TYPES as readonly string[]).includes(match[1])) return { error: "Logo harus berformat SVG, PNG, atau JPG." };
    if (Buffer.byteLength(match[2], "base64") > MAX_LOGO_BYTES) return { error: "Ukuran logo maksimal 1 MB." };
  }

  await simpanPengaturanDb({
    namaUniversitas,
    namaSingkat: teks(input.namaSingkat, 40) || "Datains",
    slogan: teks(input.slogan, 200),
    emailKontak: teks(input.emailKontak, 150),
    alamatKantor: teks(input.alamatKantor, 400),
    logo,
    tahunAkademik: teks(input.tahunAkademik, 30),
    warnaTema,
    radius: RADIUS_OPTIONS.includes(input.radius) ? input.radius : "8px",
    darkMode: Boolean(input.darkMode),
    sesiTimeout,
  });
  await catat("Mengubah pengaturan institusi", { objek: namaUniversitas, jenis: "sistem", sesi });
  // Nama & logo tampil di semua halaman.
  return {};
}
