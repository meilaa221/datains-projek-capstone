"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { ubahSumber, ujiDraf } from "@/app/superadmin/(panel)/sumber-data/actions";
import { CloseIcon, EyeIcon } from "@/components/shared/LineIcons";
import { Modal } from "../Modal";
import { Toggle } from "../Toggle";
import {
  INTERVAL_SINKRON,
  TIPE_DATABASE,
  TIPE_DIDUKUNG,
  intervalLabel,
  labelField,
  statusLabel,
  tipeLabel,
  tipeStyle,
  waktuRelatif,
  type Koneksi,
  type KoneksiInput,
  type StatusKoneksi,
} from "./data";

const labelClassName = "font-inter text-[13px] font-semibold leading-5 text-[#191c1d]";
const inputClassName =
  "w-full rounded-lg border border-[#e5e7eb] bg-[#f8f9fa] px-4 py-2.5 font-inter text-sm text-[#191c1d] focus:border-[#005032] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#005032]/15";
const monoInputClassName = `${inputClassName} font-mono`;

const statusClassName: Record<StatusKoneksi, string> = {
  TERHUBUNG: "border-[#bbf7d0] bg-[#e8f8ef] text-[#15803d]",
  SINKRONISASI: "border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]",
  NONAKTIF: "border-[#e5e7eb] bg-[#f3f4f6] text-[#4b5563]",
  GANGGUAN: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]",
};

function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="pt-2 font-inter text-[11px] font-bold uppercase tracking-[0.6px] text-[#9ca3af]">{children}</p>;
}

function toInput(koneksi: Koneksi): KoneksiInput {
  return {
    nama: koneksi.nama,
    tipe: koneksi.tipe,
    host: koneksi.host,
    port: koneksi.port,
    database: koneksi.database,
    skema: koneksi.skema,
    deskripsi: koneksi.deskripsi,
    username: koneksi.username,
    password: "",
    ssl: koneksi.ssl,
    aktif: koneksi.aktif,
    interval: koneksi.interval,
    sinkronOtomatis: koneksi.sinkronOtomatis,
    notifikasiGangguan: koneksi.notifikasiGangguan,
  };
}

export function EditSourceModal({
  koneksi,
  onClose,
  onSaved,
}: {
  koneksi: Koneksi;
  onClose: () => void;
  onSaved: (koneksi: Koneksi[], pesan: string, ok: boolean) => void;
}) {
  const [draft, setDraft] = useState(() => toInput(koneksi));
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [uji, setUji] = useState<{ ok: boolean; pesan: string } | null>(null);
  const [saving, startSaving] = useTransition();
  const [testing, startTesting] = useTransition();

  function update<K extends keyof KoneksiInput>(key: K, value: KoneksiInput[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.nama.trim() || !draft.host.trim()) {
      setError("Nama sistem dan host wajib diisi.");
      return;
    }
    startSaving(async () => {
      const hasil = await ubahSumber(koneksi.id, draft);
      if ("error" in hasil) {
        setError(hasil.error);
        return;
      }
      onSaved(hasil.koneksi, hasil.pesan, hasil.ok);
    });
  }

  const didukung = TIPE_DIDUKUNG.includes(draft.tipe);
  const label = labelField(draft.tipe);
  const pesanStatus = uji ?? (koneksi.pesanStatus ? { ok: koneksi.status === "TERHUBUNG", pesan: koneksi.pesanStatus } : null);
  const statusBox = uji ? (uji.ok ? statusClassName.TERHUBUNG : statusClassName.GANGGUAN) : statusClassName[koneksi.status];

  return (
    <Modal open onClose={onClose} labelledBy="edit-sumber-title" maxWidthClassName="max-w-[660px]">
      <form onSubmit={handleSubmit}>
        <div className="flex items-start justify-between border-b border-[#e5e7eb] px-8 pb-6 pt-7">
          <div>
            <p className="font-inter text-xs font-medium text-[#6b7280]">Edit Sumber Data</p>
            <div className="flex items-center gap-3 pt-1">
              <h2 id="edit-sumber-title" className="font-inter text-2xl font-bold text-[#191c1d]">
                {koneksi.nama}
              </h2>
              <span className={`rounded-md px-2 py-0.5 font-inter text-xs font-semibold ${tipeStyle[draft.tipe]}`}>
                {tipeLabel[draft.tipe]}
              </span>
            </div>
            <p className="pt-2 font-inter text-sm text-[#404943]">Perbarui detail koneksi database institusi ini.</p>
          </div>
          <button
            type="button"
            aria-label="Tutup"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg border border-[#e5e7eb] text-[#404943] hover:bg-[#f2f4f5]"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>

        <div className="flex max-h-[65vh] flex-col gap-4 overflow-y-auto px-8 py-6">
          <SectionLabel>Identitas Sistem</SectionLabel>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className={labelClassName}>Nama Sistem</span>
              <input value={draft.nama} onChange={(event) => update("nama", event.target.value)} className={inputClassName} />
            </label>
            <label className="flex flex-col gap-2">
              <span className={labelClassName}>Tipe Database</span>
              <select
                value={draft.tipe}
                onChange={(event) => update("tipe", event.target.value as KoneksiInput["tipe"])}
                className={inputClassName}
              >
                {TIPE_DATABASE.map((option) => (
                  <option key={option} value={option}>
                    {tipeLabel[option]}
                    {TIPE_DIDUKUNG.includes(option) ? "" : " (segera)"}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-2">
            <span className={labelClassName}>Deskripsi (opsional)</span>
            <input
              value={draft.deskripsi}
              onChange={(event) => update("deskripsi", event.target.value)}
              placeholder="Keterangan singkat sumber data"
              className={inputClassName}
            />
          </label>

          <SectionLabel>Detail Koneksi</SectionLabel>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className={`flex flex-col gap-2 ${label.port ? "" : "sm:col-span-2"}`}>
              <span className={labelClassName}>{label.host}</span>
              <input
                value={draft.host}
                onChange={(event) => update("host", event.target.value)}
                placeholder={label.hostPlaceholder}
                className={monoInputClassName}
              />
            </label>
            {label.port ? (
              <label className="flex flex-col gap-2">
                <span className={labelClassName}>{label.port}</span>
                <input
                  value={draft.port}
                  onChange={(event) => update("port", event.target.value.replace(/D/g, ""))}
                  inputMode="numeric"
                  className={inputClassName}
                />
              </label>
            ) : null}
            {label.database ? (
              <label className="flex flex-col gap-2">
                <span className={labelClassName}>{label.database}</span>
                <input
                  value={draft.database}
                  onChange={(event) => update("database", event.target.value)}
                  placeholder={label.databasePlaceholder}
                  className={monoInputClassName}
                />
              </label>
            ) : null}
            {label.skema ? (
              <label className="flex flex-col gap-2">
                <span className={labelClassName}>{label.skema}</span>
                <input
                  value={draft.skema}
                  onChange={(event) => update("skema", event.target.value)}
                  placeholder={label.skemaPlaceholder}
                  className={monoInputClassName}
                />
              </label>
            ) : null}
          </div>
          {draft.tipe === "REST_API" ? null : (
            <div className="flex items-center justify-between gap-4 rounded-lg border border-[#e5e7eb] px-4 py-3">
              <div>
                <p className="font-inter text-sm font-semibold text-[#191c1d]">{draft.tipe === "FEEDER" ? "Gunakan HTTPS" : "Gunakan SSL"}</p>
                <p className="font-inter text-xs text-[#6b7280]">
                  {draft.tipe === "FEEDER" ? "Aktifkan bila web service Feeder diakses lewat HTTPS." : "Aktifkan bila server database mewajibkan koneksi terenkripsi."}
                </p>
              </div>
              <Toggle label="Gunakan SSL" checked={draft.ssl} onChange={(value) => update("ssl", value)} />
            </div>
          )}

          <SectionLabel>Kredensial</SectionLabel>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className={labelClassName}>{label.username}</span>
              <input
                value={draft.username}
                placeholder={label.usernamePlaceholder}
                onChange={(event) => update("username", event.target.value)}
                autoComplete="off"
                className={monoInputClassName}
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className={labelClassName}>{label.password}</span>
              <span className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={draft.password}
                  onChange={(event) => update("password", event.target.value)}
                  placeholder={koneksi.adaPassword ? "Kosongkan bila tidak diubah" : "Belum diisi"}
                  autoComplete="new-password"
                  className={`${inputClassName} pr-10`}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7280] hover:text-[#191c1d]"
                >
                  <EyeIcon className="size-4" />
                </button>
              </span>
            </label>
          </div>

          <div className={`flex items-center justify-between gap-4 rounded-lg border px-4 py-3 ${statusBox}`}>
            <div>
              <p className="font-inter text-sm font-semibold">
                {uji ? (uji.ok ? "Uji koneksi berhasil" : "Uji koneksi gagal") : statusLabel[koneksi.status]}
                {uji ? "" : ` — sinkron terakhir ${waktuRelatif(koneksi.terakhirSinkron).toLowerCase()}`}
              </p>
              {pesanStatus ? <p className="pt-0.5 font-inter text-xs">{pesanStatus.pesan}</p> : null}
            </div>
            {didukung ? (
              <button
                type="button"
                disabled={testing}
                onClick={() => startTesting(async () => setUji(await ujiDraf(draft, koneksi.id)))}
                className="shrink-0 rounded-lg border border-[#e5e7eb] bg-white px-3 py-1.5 font-inter text-xs font-semibold text-[#003421] hover:bg-[#f9fafb] disabled:opacity-60"
              >
                {testing ? "Menguji..." : "Uji Ulang Koneksi"}
              </button>
            ) : null}
          </div>

          <SectionLabel>Preferensi Sinkronisasi</SectionLabel>
          <div className="flex items-center justify-between gap-4 rounded-lg border border-[#e5e7eb] px-4 py-3">
            <div>
              <p className="font-inter text-sm font-semibold text-[#191c1d]">Sumber Aktif</p>
              <p className="font-inter text-xs text-[#6b7280]">Sumber nonaktif tidak disinkronkan, tetapi datanya tetap tersimpan.</p>
            </div>
            <Toggle label="Sumber aktif" checked={draft.aktif} onChange={(value) => update("aktif", value)} />
          </div>
          <div className="flex items-center justify-between gap-4 rounded-lg border border-[#e5e7eb] px-4 py-3">
            <div>
              <p className="font-inter text-sm font-semibold text-[#191c1d]">Sinkronisasi Otomatis</p>
              <p className="font-inter text-xs text-[#6b7280]">Tarik data terbaru secara berkala sesuai interval.</p>
            </div>
            <div className="flex items-center gap-3">
              <select
                aria-label="Interval sinkronisasi"
                value={draft.interval}
                disabled={!draft.sinkronOtomatis}
                onChange={(event) => update("interval", event.target.value as KoneksiInput["interval"])}
                className="rounded-lg border border-[#e5e7eb] bg-[#f8f9fa] px-3 py-1.5 font-inter text-xs text-[#191c1d] disabled:opacity-50"
              >
                {INTERVAL_SINKRON.map((option) => (
                  <option key={option} value={option}>
                    {intervalLabel[option]}
                  </option>
                ))}
              </select>
              <Toggle
                label="Sinkronisasi otomatis"
                checked={draft.sinkronOtomatis}
                onChange={(value) => update("sinkronOtomatis", value)}
              />
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 rounded-lg border border-[#e5e7eb] px-4 py-3">
            <div>
              <p className="font-inter text-sm font-semibold text-[#191c1d]">Notifikasi Gangguan</p>
              <p className="font-inter text-xs text-[#6b7280]">Catat peringatan di log server bila sinkronisasi gagal.</p>
            </div>
            <Toggle
              label="Notifikasi gangguan"
              checked={draft.notifikasiGangguan}
              onChange={(value) => update("notifikasiGangguan", value)}
            />
          </div>

          {error ? (
            <p role="alert" className="rounded-lg bg-[#fee2e2] px-4 py-2 font-inter text-xs text-[#b91c1c]">
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-8 border-t border-[#e5e7eb] bg-[#eff4ff] px-8 py-5">
          <button type="button" onClick={onClose} className="font-inter text-base text-[#005032] hover:underline">
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#003421] px-7 py-3 font-inter text-base font-medium text-white hover:bg-[#004d33] disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
