"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { tambahPengguna, ubahPengguna } from "@/app/superadmin/(panel)/pengguna/actions";
import { BriefcaseIcon, CloseIcon, EyeIcon, InfoIcon, LockIcon, MailIcon, UserIcon } from "@/components/shared/LineIcons";
import { Modal } from "../Modal";
import { Toggle } from "../Toggle";
import { cekKataSandi, MIN_PASSWORD, PERAN, peranDeskripsi, peranLabel, type Pengguna, type PenggunaInput } from "./data";

const labelClassName = "font-inter text-xs font-bold uppercase tracking-[0.6px] text-[#404943]";
const inputClassName =
  "w-full rounded-lg border border-[#d1d5db] bg-[#f8f9fa] py-2.5 pl-10 pr-4 font-inter text-sm text-[#191c1d] placeholder:text-[#9ca3af] focus:border-[#005032] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#005032]/15";
const iconClassName = "pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#6b7280]";

function Field({ label, icon, children }: { label: string; icon: ReactNode; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className={labelClassName}>{label}</span>
      <span className="relative">
        {icon}
        {children}
      </span>
    </label>
  );
}

/** Form tambah pengguna (pengguna = null) atau ubah pengguna. */
export function UserFormModal({
  pengguna,
  onClose,
  onSaved,
}: {
  pengguna: Pengguna | null;
  onClose: () => void;
  onSaved: (rows: Pengguna[], pesan: string) => void;
}) {
  const [draft, setDraft] = useState<PenggunaInput>(() => ({
    nama: pengguna?.nama ?? "",
    email: pengguna?.email ?? "",
    telepon: pengguna?.telepon ?? "",
    unit: pengguna?.unit ?? "",
    peran: pengguna?.peran ?? "EDITOR",
    aktif: pengguna?.aktif ?? true,
    password: "",
  }));
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();
  const baru = pengguna === null;

  function update<K extends keyof PenggunaInput>(key: K, value: PenggunaInput[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.nama.trim() || !draft.email.trim()) {
      setError("Nama lengkap dan email wajib diisi.");
      return;
    }
    const lemah = baru || draft.password ? cekKataSandi(draft.password, draft.email) : null;
    if (lemah) {
      setError(lemah);
      return;
    }
    setError("");
    startSaving(async () => {
      try {
        const hasil = baru ? await tambahPengguna(draft) : await ubahPengguna(pengguna.id, draft);
        if ("error" in hasil) setError(hasil.error);
        else onSaved(hasil.pengguna, hasil.pesan);
      } catch {
        setError("Terjadi kesalahan di server. Coba lagi.");
      }
    });
  }

  return (
    <Modal open onClose={onClose} labelledBy="form-pengguna-title" maxWidthClassName="max-w-[560px]">
      <form onSubmit={handleSubmit}>
        <div className="flex items-start justify-between border-b border-[#e5e7eb] px-6 py-5">
          <div>
            <h2 id="form-pengguna-title" className="font-inter text-lg font-bold text-[#003421]">
              {baru ? "Tambah Pengguna Baru" : `Edit ${pengguna.nama}`}
            </h2>
            <p className="font-inter text-sm text-[#404943]">
              {baru ? "Buat akun panel admin untuk staf atau pimpinan." : "Perbarui data, peran, atau kata sandi akun ini."}
            </p>
          </div>
          <button type="button" aria-label="Tutup" onClick={onClose} className="text-[#404943] hover:text-[#191c1d]">
            <CloseIcon className="size-5" />
          </button>
        </div>

        <div className="flex max-h-[65vh] flex-col gap-5 overflow-y-auto px-6 py-6">
          <Field label="Nama Lengkap" icon={<UserIcon className={iconClassName} />}>
            <input
              value={draft.nama}
              onChange={(event) => update("nama", event.target.value)}
              placeholder="Contoh: Dr. Siti Aminah, M.Si"
              className={inputClassName}
            />
          </Field>
          <Field label="Email (dipakai untuk login)" icon={<MailIcon className={iconClassName} />}>
            <input
              type="email"
              value={draft.email}
              onChange={(event) => update("email", event.target.value)}
              placeholder="nama@kampus.ac.id"
              autoComplete="off"
              className={inputClassName}
            />
          </Field>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="Unit Kerja" icon={<BriefcaseIcon className={iconClassName} />}>
              <input value={draft.unit} onChange={(event) => update("unit", event.target.value)} placeholder="Opsional" className={inputClassName} />
            </Field>
            <Field label="Telepon" icon={<UserIcon className={iconClassName} />}>
              <input value={draft.telepon} onChange={(event) => update("telepon", event.target.value)} placeholder="Opsional" className={inputClassName} />
            </Field>
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className={`${labelClassName} pb-2`}>Peran</legend>
            {PERAN.map((peran) => (
              <label
                key={peran}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 ${
                  draft.peran === peran ? "border-[#005032] bg-[#f0fdf4]" : "border-[#d1d5db] hover:bg-[#f9fafb]"
                }`}
              >
                <input
                  type="radio"
                  name="peran"
                  checked={draft.peran === peran}
                  onChange={() => update("peran", peran)}
                  className="mt-0.5 size-4 accent-[#003421]"
                />
                <span>
                  <span className="block font-inter text-sm font-semibold text-[#191c1d]">{peranLabel[peran]}</span>
                  <span className="block font-inter text-xs text-[#6b7280]">{peranDeskripsi[peran]}</span>
                </span>
              </label>
            ))}
          </fieldset>

          <Field label={baru ? "Kata Sandi Awal" : "Setel Ulang Kata Sandi"} icon={<LockIcon className={iconClassName} />}>
            <input
              type={showPassword ? "text" : "password"}
              value={draft.password}
              onChange={(event) => update("password", event.target.value)}
              placeholder={baru ? `Min. ${MIN_PASSWORD} karakter, huruf & angka` : "Kosongkan bila tidak diganti"}
              autoComplete="new-password"
              className={`${inputClassName} pr-10`}
            />
            <button
              type="button"
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7280] hover:text-[#191c1d]"
            >
              <EyeIcon className="size-4" />
            </button>
          </Field>

          <div className="flex items-center justify-between gap-4 rounded-lg border border-[#e5e7eb] px-4 py-3">
            <div>
              <p className="font-inter text-sm font-semibold text-[#191c1d]">Akun Aktif</p>
              <p className="font-inter text-xs text-[#6b7280]">Akun nonaktif tidak bisa login dan sesinya langsung berakhir.</p>
            </div>
            <Toggle label="Akun aktif" checked={draft.aktif} onChange={(value) => update("aktif", value)} />
          </div>

          {baru ? (
            <p className="flex gap-2 rounded-lg bg-[#eff4ff] px-4 py-3 font-inter text-xs leading-5 text-[#404943]">
              <InfoIcon className="mt-0.5 size-4 shrink-0 text-[#005032]" />
              Sampaikan email dan kata sandi awal ini kepada pemilik akun secara langsung.
            </p>
          ) : null}

          {error ? (
            <p role="alert" className="rounded-lg bg-[#fee2e2] px-4 py-2 font-inter text-xs text-[#b91c1c]">
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-6 border-t border-[#e5e7eb] bg-[#eff4ff] px-6 py-4">
          <button type="button" onClick={onClose} className="font-inter text-sm font-bold text-[#003421] hover:underline">
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#006b44] px-6 py-2.5 font-inter text-sm font-semibold text-white hover:bg-[#005032] disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : baru ? "Tambah Pengguna" : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
