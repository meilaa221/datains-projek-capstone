// Tipe & nilai bawaan pengaturan institusi; aman dipakai di browser.

export const RADIUS_OPTIONS = ["4px", "8px", "12px"] as const;
export const LOGO_TYPES = ["image/svg+xml", "image/png", "image/jpeg"] as const;
/** Logo disimpan di database sebagai data URL, jadi ukurannya dibatasi. */
export const MAX_LOGO_BYTES = 1024 * 1024;
export const SESI_MIN = 5;
export const SESI_MAX = 720;

export interface PengaturanInstitusi {
  namaUniversitas: string;
  /** Nama pendek untuk sidebar, mis. "UNISA Datalab". */
  namaSingkat: string;
  slogan: string;
  emailKontak: string;
  alamatKantor: string;
  /** Data URL gambar logo; kosong = logo bawaan Datains. */
  logo: string;
  tahunAkademik: string;
  warnaTema: string;
  radius: (typeof RADIUS_OPTIONS)[number];
  darkMode: boolean;
  /** Lama sesi login panel admin, dalam menit. */
  sesiTimeout: number;
}

export const PENGATURAN_AWAL: PengaturanInstitusi = {
  namaUniversitas: "Nama Universitas",
  namaSingkat: "Datains",
  slogan: "",
  emailKontak: "",
  alamatKantor: "",
  logo: "",
  tahunAkademik: "2025/2026",
  warnaTema: "#004D33",
  radius: "8px",
  darkMode: false,
  sesiTimeout: 480,
};
