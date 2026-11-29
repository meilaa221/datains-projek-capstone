"use client";

import { useState, useTransition, type FormEvent } from "react";
import { tambahSumber, ujiDraf } from "@/app/superadmin/(panel)/sumber-data/actions";
import {
  ChevronDownIcon,
  CloseIcon,
  DatabaseIcon,
  InfoIcon,
  LockIcon,
  UserIcon,
  ZapIcon,
} from "@/components/shared/LineIcons";
import { Modal } from "../Modal";
import { Toggle } from "../Toggle";
import {
  DEFAULT_PORT,
  INTERVAL_SINKRON,
  TIPE_DATABASE,
  TIPE_DIDUKUNG,
  intervalLabel,
  labelField,
  tipeLabel,
  type Koneksi,
  type KoneksiInput,
} from "./data";
import { TautanBantuan } from "@/components/superadmin/bantuan/TautanBantuan";

const labelClassName = "font-inter text-xs font-bold leading-4 text-[#191c1d]";
const inputClassName =
  "w-full rounded-lg border border-[#d1d5db] bg-white px-4 py-3 font-inter text-sm text-[#191c1d] placeholder:text-[#9ca3af] focus:border-[#005032] focus:outline-none focus:ring-2 focus:ring-[#005032]/15";

function infoTipe(tipe: KoneksiInput["tipe"]) {
  switch (tipe) {
    case "FEEDER":
      return "Datains memakai web service Neo Feeder hanya untuk membaca (operasi Get...), tidak pernah mengirim atau mengubah data ke PDDikti. Isi dengan akun login Neo Feeder kampus, dan pastikan port web service (bawaan 3003) bisa diakses dari server Datains. Password disimpan terenkripsi.";
    case "REST_API":
      return "Datains hanya mengirim permintaan GET ke API. Isi token/API key bila API memerlukannya: token dikirim sebagai Bearer, atau di header yang Anda tentukan. Kredensial disimpan terenkripsi.";
    case "SQLSERVER":
      return "Query dijalankan di dalam transaksi yang selalu dibatalkan (rollback), jadi database sumber tidak pernah berubah. Tetap gunakan akun dengan hak baca saja (db_datareader). Password disimpan terenkripsi.";
    default:
      return "Datains hanya membaca data (SELECT) dan tidak pernah mengubah database sumber. Sebaiknya gunakan akun database khusus yang hanya punya hak baca, dan pastikan firewall server sumber mengizinkan akses dari server Datains. Password disimpan terenkripsi.";
  }
}

function emptyInput(): KoneksiInput {
  return {
    nama: "",
    tipe: "FEEDER",
    host: "",
    port: DEFAULT_PORT.FEEDER,
    database: "",
    skema: "",
    deskripsi: "",
    username: "",
    password: "",
    ssl: false,
    aktif: true,
    interval: "HARIAN",
    sinkronOtomatis: true,
    notifikasiGangguan: false,
  };
}

export function AddSourceModal({
  open,
  onClose,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: (koneksi: Koneksi[], pesan: string, ok: boolean) => void;
}) {
  const [draft, setDraft] = useState<KoneksiInput>(emptyInput);
  const [error, setError] = useState("");
  const [uji, setUji] = useState<{ ok: boolean; pesan: string } | null>(null);
  const [saving, startSaving] = useTransition();
  const [testing, startTesting] = useTransition();

  function update<K extends keyof KoneksiInput>(key: K, value: KoneksiInput[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setUji(null);
  }

  function close() {
    setDraft(emptyInput());
    setError("");
    setUji(null);
    onClose();
  }

  const didukung = TIPE_DIDUKUNG.includes(draft.tipe);
  const label = labelField(draft.tipe);

  function validate() {
    if (!draft.nama.trim() || !draft.host.trim()) {
      setError("Nama sistem dan host wajib diisi.");
      return false;
    }
    setError("");
    return true;
  }

  function handleTest() {
    if (!validate()) return;
    startTesting(async () => setUji(await ujiDraf(draft)));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;
    startSaving(async () => {
      const hasil = await tambahSumber(draft);
      if ("error" in hasil) {
        setError(hasil.error);
        return;
      }
      setDraft(emptyInput());
      setUji(null);
      onSaved(hasil.koneksi, hasil.pesan, hasil.ok);
    });
  }

  return (
    <Modal open={open} onClose={close} labelledBy="tambah-sumber-title">
      <form onSubmit={handleSubmit}>
        <div className="flex items-center justify-between border-b border-[#e5e7eb] px-8 py-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-[#dcfce7] text-[#005032]">
              <DatabaseIcon className="size-5" />
            </span>
            <h2 id="tambah-sumber-title" className="font-inter text-lg font-bold text-[#003421]">
              Tambah Sumber Data Baru
            </h2>
          </div>
          <button type="button" aria-label="Tutup" onClick={close} className="text-[#404943] hover:text-[#191c1d]">
            <CloseIcon className="size-5" />
          </button>
        </div>

        <div className="flex max-h-[65vh] flex-col gap-5 overflow-y-auto px-8 py-7">
          <label className="flex flex-col gap-2">
            <span className={labelClassName}>Nama Sistem</span>
            <input
              value={draft.nama}
              onChange={(event) => update("nama", event.target.value)}
              placeholder="Contoh: SIAKAD, SIMPEG, atau e-Library"
              className={inputClassName}
            />
          </label>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className={labelClassName}>Tipe Database</span>
              <span className="relative">
                <select
                  value={draft.tipe}
                  onChange={(event) => {
                    const tipe = event.target.value as KoneksiInput["tipe"];
                    setDraft((current) => ({
                      ...current,
                      tipe,
                      // Port ikut berganti selama admin belum mengisinya sendiri.
                      port: current.port === DEFAULT_PORT[current.tipe] ? DEFAULT_PORT[tipe] : current.port,
                    }));
                    setUji(null);
                  }}
                  className={`${inputClassName} appearance-none pr-10`}
                >
                  {TIPE_DATABASE.map((option) => (
                    <option key={option} value={option}>
                      {tipeLabel[option]}
                      {TIPE_DIDUKUNG.includes(option) ? "" : " (segera)"}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#404943]" />
              </span>
            </label>
            <div className={label.port ? "grid grid-cols-[1fr_96px] gap-3" : "grid grid-cols-1"}>
              <label className="flex flex-col gap-2">
                <span className={labelClassName}>{label.host}</span>
                <input
                  value={draft.host}
                  onChange={(event) => update("host", event.target.value)}
                  placeholder={label.hostPlaceholder}
                  className={inputClassName}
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
            </div>
            {label.database ? (
              <label className="flex flex-col gap-2">
                <span className={labelClassName}>{label.database}</span>
                <input
                  value={draft.database}
                  onChange={(event) => update("database", event.target.value)}
                  placeholder={label.databasePlaceholder}
                  className={inputClassName}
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
                  className={inputClassName}
                />
              </label>
            ) : null}
            <label className="flex flex-col gap-2">
              <span className={labelClassName}>{label.username}</span>
              <span className="relative">
                <UserIcon className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#6b7280]" />
                <input
                  value={draft.username}
                  onChange={(event) => update("username", event.target.value)}
                  placeholder={label.usernamePlaceholder}
                  autoComplete="off"
                  className={`${inputClassName} pl-11`}
                />
              </span>
            </label>
            <label className="flex flex-col gap-2">
              <span className={labelClassName}>{label.password}</span>
              <span className="relative">
                <LockIcon className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#6b7280]" />
                <input
                  type="password"
                  value={draft.password}
                  onChange={(event) => update("password", event.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  className={`${inputClassName} pl-11`}
                />
              </span>
            </label>
            {draft.tipe === "REST_API" ? null : (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-[#d1d5db] px-4 py-3 sm:self-end">
                <span className="font-inter text-sm text-[#191c1d]">{draft.tipe === "FEEDER" ? "Gunakan HTTPS" : "Gunakan SSL"}</span>
                <Toggle label="Gunakan SSL" checked={draft.ssl} onChange={(value) => update("ssl", value)} />
              </div>
            )}
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className={`${labelClassName} pb-2`}>Interval Sinkronisasi</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {INTERVAL_SINKRON.map((option) => (
                <label
                  key={option}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 font-inter text-sm text-[#191c1d] ${
                    draft.interval === option ? "border-[#005032] bg-[#f0fdf4]" : "border-[#d1d5db] hover:bg-[#f9fafb]"
                  }`}
                >
                  <input
                    type="radio"
                    name="interval"
                    checked={draft.interval === option}
                    onChange={() => update("interval", option)}
                    className="size-4 accent-[#003421]"
                  />
                  {intervalLabel[option]}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex gap-3 rounded-lg border border-[#dbe5f7] bg-[#eff4ff] px-4 py-4">
            <InfoIcon className="mt-0.5 size-4 shrink-0 text-[#005032]" />
            <p className="font-inter text-xs leading-5 text-[#404943]">
              {infoTipe(draft.tipe)}{" "}
              <TautanBantuan
                topik={draft.tipe === "FEEDER" ? "hubungkan-feeder" : draft.tipe === "REST_API" ? "hubungkan-api" : "hubungkan-database"}
              />
            </p>
          </div>

          {uji ? (
            <p
              role="status"
              className={`rounded-lg px-4 py-2 font-inter text-xs ${uji.ok ? "bg-[#dcfce7] text-[#166534]" : "bg-[#fee2e2] text-[#b91c1c]"}`}
            >
              {uji.pesan}
            </p>
          ) : null}
          {error ? (
            <p role="alert" className="rounded-lg bg-[#fee2e2] px-4 py-2 font-inter text-xs text-[#b91c1c]">
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-6 border-t border-[#e5e7eb] bg-[#eff4ff] px-8 py-5">
          <button type="button" onClick={close} className="font-inter text-sm font-bold text-[#003421] hover:underline">
            Batal
          </button>
          {didukung ? (
            <button
              type="button"
              onClick={handleTest}
              disabled={testing || saving}
              className="rounded-lg border border-[#003421] bg-white px-5 py-3 font-inter text-sm font-bold text-[#003421] hover:bg-[#f0fdf4] disabled:opacity-60"
            >
              {testing ? "Menguji..." : "Uji Koneksi"}
            </button>
          ) : null}
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-[#003421] px-7 py-3 font-inter text-sm font-bold text-white hover:bg-[#004d33] disabled:opacity-60"
          >
            <ZapIcon className="size-4" />
            {saving ? "Menyimpan..." : "Simpan Koneksi"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
