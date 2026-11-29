"use client";

import { useCallback, useRef, useState, useTransition, type ReactNode } from "react";
import { simpanPengaturan } from "@/app/superadmin/(panel)/pengaturan/actions";
import { BuildingIcon, FileUpIcon, InfoIcon, PaletteIcon, SaveIcon, ShieldIcon, TimerIcon, TrashIcon } from "@/components/shared/LineIcons";
import {
  LOGO_TYPES,
  MAX_LOGO_BYTES,
  PENGATURAN_AWAL,
  RADIUS_OPTIONS,
  SESI_MAX,
  SESI_MIN,
  type PengaturanInstitusi,
} from "@/lib/pengaturan-shared";
import { Toast, type ToastMessage } from "../Toast";
import { Toggle } from "../Toggle";
import { usePeringatanBelumDisimpan } from "@/lib/hooks/usePeringatanBelumDisimpan";

const labelClassName = "font-inter text-sm font-semibold text-[#404943]";
const inputClassName =
  "w-full rounded-lg border border-[#bfc9c1] bg-white px-3 py-2.5 font-inter text-sm text-[#191c1d] focus:border-[#005032] focus:outline-none focus:ring-2 focus:ring-[#005032]/15";

function SectionCard({
  icon,
  iconBgClassName,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  iconBgClassName: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[#bfc9c1] bg-white">
      <div className="flex items-center gap-4 border-b border-[#bfc9c1] px-6 py-5">
        <span className={`flex size-10 items-center justify-center rounded-lg ${iconBgClassName}`}>{icon}</span>
        <div>
          <h2 className="font-inter text-base font-semibold text-[#191c1d]">{title}</h2>
          <p className="font-inter text-sm text-[#404943]">{description}</p>
        </div>
      </div>
      <div className="px-6 py-6">{children}</div>
    </section>
  );
}

export function PengaturanForm({ initial }: { initial: PengaturanInstitusi }) {
  const [values, setValues] = useState<PengaturanInstitusi>(initial);
  const [saved, setSaved] = useState<PengaturanInstitusi>(initial);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [logoError, setLogoError] = useState("");
  const [saving, startSaving] = useTransition();
  const logoInputRef = useRef<HTMLInputElement>(null);
  const colorInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((title: string, description: string, tone: ToastMessage["tone"] = "success") => {
    setToast({ id: Date.now(), title, description, tone });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  function update<K extends keyof PengaturanInstitusi>(key: K, value: PengaturanInstitusi[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleLogo(file: File | undefined) {
    if (!file) return;
    if (!(LOGO_TYPES as readonly string[]).includes(file.type)) {
      setLogoError("Logo harus berformat SVG, PNG, atau JPG.");
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError("Ukuran logo maksimal 1 MB.");
      return;
    }
    setLogoError("");
    // Logo disimpan sebagai data URL agar ikut tersimpan di database (tanpa folder unggahan).
    const reader = new FileReader();
    reader.onload = () => update("logo", String(reader.result));
    reader.readAsDataURL(file);
  }

  function simpan() {
    if (values.sesiTimeout < SESI_MIN || values.sesiTimeout > SESI_MAX) {
      showToast("Durasi sesi tidak valid", `Isi antara ${SESI_MIN} sampai ${SESI_MAX} menit.`, "error");
      return;
    }
    startSaving(async () => {
      try {
        const hasil = await simpanPengaturan(values);
        if (hasil.error) {
          showToast("Gagal menyimpan", hasil.error, "error");
          return;
        }
        setSaved(values);
        showToast("Perubahan berhasil disimpan", "Identitas institusi kini tampil di seluruh dashboard.");
      } catch {
        showToast("Gagal menyimpan", "Terjadi kesalahan di server. Coba lagi.", "error");
      }
    });
  }

  const dirty = JSON.stringify(values) !== JSON.stringify(saved);
  usePeringatanBelumDisimpan(dirty);

  return (
    <>
      <SectionCard
        icon={<BuildingIcon className="size-5 text-[#003421]" />}
        iconBgClassName="bg-[#eceeef]"
        title="Identitas Institusi"
        description="Informasi universitas yang tampil di sidebar dashboard dan panel admin."
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-2">
              <span className={labelClassName}>Nama Universitas</span>
              <input
                value={values.namaUniversitas}
                onChange={(event) => update("namaUniversitas", event.target.value)}
                className={inputClassName}
              />
            </label>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-2">
                <span className={labelClassName}>Nama Singkat</span>
                <input
                  value={values.namaSingkat}
                  onChange={(event) => update("namaSingkat", event.target.value)}
                  placeholder="Contoh: UNISA Datalab"
                  className={inputClassName}
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className={labelClassName}>Tahun Akademik</span>
                <input
                  value={values.tahunAkademik}
                  onChange={(event) => update("tahunAkademik", event.target.value)}
                  placeholder="2025/2026"
                  className={inputClassName}
                />
              </label>
            </div>
            <label className="flex flex-col gap-2">
              <span className={labelClassName}>Slogan Institusi</span>
              <input value={values.slogan} onChange={(event) => update("slogan", event.target.value)} className={inputClassName} />
            </label>
            <label className="flex flex-col gap-2">
              <span className={labelClassName}>Email Kontak Utama</span>
              <input
                type="email"
                value={values.emailKontak}
                onChange={(event) => update("emailKontak", event.target.value)}
                className={inputClassName}
              />
            </label>
          </div>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <span className={labelClassName}>Logo Institusi</span>
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="flex h-[178px] flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-[#c3c6d7] hover:border-[#006b44] hover:bg-[#f9fafb]"
              >
                {values.logo ? (
                  <img src={values.logo} alt="Pratinjau logo institusi" className="max-h-24 max-w-[80%] object-contain" />
                ) : (
                  <span className="flex size-16 items-center justify-center rounded-full bg-[#dce9ff] text-[#003421]">
                    <FileUpIcon className="size-6" />
                  </span>
                )}
                <span className="font-inter text-sm font-bold text-[#003421]">
                  {values.logo ? "Klik untuk ganti logo" : "Klik untuk unggah logo"}
                </span>
                <span className="font-inter text-xs text-[#404943]">SVG, PNG, atau JPG (Maks. 1MB)</span>
              </button>
              <input
                ref={logoInputRef}
                type="file"
                accept=".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg"
                className="hidden"
                onChange={(event) => {
                  handleLogo(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
              {values.logo ? (
                <button
                  type="button"
                  onClick={() => update("logo", "")}
                  className="flex items-center gap-1.5 self-start font-inter text-xs font-semibold text-[#b91c1c] hover:underline"
                >
                  <TrashIcon className="size-3.5" />
                  Pakai logo bawaan Datains
                </button>
              ) : null}
              {logoError ? <p className="font-inter text-xs text-[#b91c1c]">{logoError}</p> : null}
            </div>
            <label className="flex flex-col gap-2">
              <span className={labelClassName}>Alamat Kantor Pusat</span>
              <textarea
                rows={2}
                value={values.alamatKantor}
                onChange={(event) => update("alamatKantor", event.target.value)}
                className={`${inputClassName} resize-none`}
              />
            </label>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        icon={<PaletteIcon className="size-5 text-[#006b44]" />}
        iconBgClassName="bg-[#e3f5ec]"
        title="Konfigurasi Tampilan"
        description="Kustomisasi palet warna dan gaya visual antarmuka portal."
      >
        <p className="mb-5 flex gap-2 rounded-lg bg-[#eff4ff] px-4 py-3 font-inter text-xs leading-5 text-[#404943]">
          <InfoIcon className="mt-0.5 size-4 shrink-0 text-[#005032]" />
          Pilihan tampilan ini sudah tersimpan, tetapi belum diterapkan ke tema dashboard. Penerapannya menyusul di versi
          berikutnya.
        </p>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="flex flex-col gap-2">
            <span className={labelClassName}>Warna Tema Utama</span>
            <button
              type="button"
              onClick={() => colorInputRef.current?.click()}
              className="flex items-center gap-4 rounded-lg border border-[#bfc9c1] bg-[#f8f9fe] px-4 py-3 text-left hover:bg-[#f2f4f5]"
            >
              <span className="size-10 rounded" style={{ backgroundColor: values.warnaTema }} />
              <span>
                <span className="block font-inter text-sm font-semibold text-[#191c1d]">
                  {values.warnaTema.toUpperCase() === PENGATURAN_AWAL.warnaTema ? "Institutional Green" : "Warna Kustom"}
                </span>
                <span className="block font-mono text-xs text-[#404943]">{values.warnaTema.toUpperCase()}</span>
              </span>
            </button>
            <input
              ref={colorInputRef}
              type="color"
              value={values.warnaTema}
              onChange={(event) => update("warnaTema", event.target.value.toUpperCase())}
              className="sr-only"
              aria-label="Pilih warna tema utama"
            />
          </div>
          <div className="flex flex-col gap-2">
            <span className={labelClassName}>Radius Sudut (Roundness)</span>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Radius sudut">
              {RADIUS_OPTIONS.map((radius) => (
                <button
                  key={radius}
                  type="button"
                  role="radio"
                  aria-checked={values.radius === radius}
                  onClick={() => update("radius", radius)}
                  className={`rounded-lg border py-2.5 font-inter text-sm ${
                    values.radius === radius
                      ? "border-2 border-[#003421] bg-[#eceeef] font-semibold text-[#191c1d]"
                      : "border-[#bfc9c1] text-[#191c1d] hover:bg-[#f9fafb]"
                  }`}
                >
                  {radius}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <span className={labelClassName}>Mode Gelap</span>
            <div className="flex items-center justify-between rounded-lg border border-[#bfc9c1] bg-[#f8f9fe] px-4 py-3">
              <span className="font-inter text-sm text-[#191c1d]">Aktifkan Dark Mode</span>
              <Toggle
                label="Aktifkan dark mode"
                checked={values.darkMode}
                onChange={(value) => update("darkMode", value)}
                onClassName="bg-[#003421]"
              />
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        icon={<ShieldIcon className="size-5 text-[#dc2626]" />}
        iconBgClassName="bg-[#fee2e2]"
        title="Keamanan & Akses"
        description="Manajemen sesi autentikasi panel admin."
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex items-center justify-between gap-4 rounded-lg border border-[#bfc9c1] bg-[#f8f9fe] px-5 py-4">
            <div className="flex gap-3">
              <TimerIcon className="mt-0.5 size-5 shrink-0 text-[#003421]" />
              <div>
                <p className="font-inter text-sm font-semibold text-[#191c1d]">Durasi Sesi Login (Menit)</p>
                <p className="font-inter text-sm text-[#404943]">Setelah lewat, pengguna harus login ulang. Berlaku untuk login berikutnya.</p>
              </div>
            </div>
            <input
              type="number"
              min={SESI_MIN}
              max={SESI_MAX}
              aria-label="Durasi sesi dalam menit"
              value={values.sesiTimeout}
              onChange={(event) => update("sesiTimeout", Number(event.target.value))}
              className="w-20 rounded-lg border border-[#bfc9c1] bg-white px-3 py-2 text-center font-inter text-base font-bold text-[#191c1d] focus:border-[#005032] focus:outline-none"
            />
          </div>
          <div className="flex gap-3 rounded-lg border border-[#bfc9c1] bg-[#f8f9fe] px-5 py-4">
            <InfoIcon className="mt-0.5 size-5 shrink-0 text-[#003421]" />
            <p className="font-inter text-sm leading-5 text-[#404943]">
              Akun di file <span className="font-mono text-xs">.env</span> (ADMIN_USERNAME) selalu berlaku sebagai superadmin
              cadangan untuk pemulihan. Kelola akun lain di menu Pengguna.
            </p>
          </div>
        </div>
      </SectionCard>

      <div className="flex flex-wrap items-center justify-end gap-6 border-t border-[#bfc9c1] pt-6">
        <button
          type="button"
          disabled={!dirty || saving}
          onClick={() => setValues(saved)}
          className="font-inter text-sm text-[#404943] hover:text-[#191c1d] disabled:text-[#9ca3af]"
        >
          Batalkan Perubahan
        </button>
        <button
          type="button"
          onClick={simpan}
          disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-[#003421] px-6 py-3 font-inter text-sm font-semibold text-white shadow-[0px_4px_12px_rgba(0,52,33,0.25)] hover:bg-[#004d33] disabled:opacity-60"
        >
          <SaveIcon className="size-4" />
          {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </div>

      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
