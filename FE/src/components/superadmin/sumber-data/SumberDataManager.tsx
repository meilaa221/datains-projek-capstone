"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState, useTransition, type ReactNode } from "react";
import { hapusSumber, sinkronkanSekarang, ujiKoneksi } from "@/app/superadmin/(panel)/sumber-data/actions";
import {
  CheckCircleIcon,
  ChevronDownIcon,
  DatabaseIcon,
  FileUpIcon,
  FilterIcon,
  GaugeIcon,
  NodesIcon,
  PencilIcon,
  PlusCircleIcon,
  RefreshIcon,
  TrashIcon,
  ZapIcon,
} from "@/components/shared/LineIcons";
import { Modal } from "../Modal";
import { Toast, type ToastMessage } from "../Toast";
import { AddSourceModal } from "./AddSourceModal";
import { DatasetSinkronModal } from "./DatasetSinkronModal";
import { EditSourceModal } from "./EditSourceModal";
import { ImportFileModal, type DatasetTujuan } from "./ImportFileModal";
import {
  STATUS_KONEKSI,
  TIPE_DATABASE,
  TIPE_DIDUKUNG,
  intervalLabel,
  statusLabel,
  statusStyle,
  tipeLabel,
  tipeStyle,
  waktuRelatif,
  type Koneksi,
  type StatusKoneksi,
  type TipeDatabase,
} from "./data";

const PAGE_SIZE = 6;

function StatCard({
  icon,
  badge,
  badgeClassName,
  label,
  value,
}: {
  icon: ReactNode;
  badge: string;
  badgeClassName: string;
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="flex flex-col rounded-xl border border-[#bfc9c1] bg-[#eff4ff] px-6 py-6">
      <div className="flex items-start justify-between">
        <span className="flex size-10 items-center justify-center rounded-lg bg-white text-[#003421]">{icon}</span>
        <span className={`font-inter text-xs font-bold uppercase tracking-[0.6px] ${badgeClassName}`}>{badge}</span>
      </div>
      <p className="pt-6 font-inter text-base text-[#191c1d]">{label}</p>
      <p className="pt-1 font-inter text-4xl font-bold text-[#003421]">{value}</p>
    </div>
  );
}

function FilterSelect<T extends string>({
  label,
  value,
  options,
  optionLabel,
  onChange,
}: {
  label: string;
  value: T | "";
  options: readonly T[];
  optionLabel: Record<T, string>;
  onChange: (value: T | "") => void;
}) {
  return (
    <span className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value as T | "")}
        className="appearance-none rounded-lg border border-[#bfc9c1] bg-white py-2 pl-3 pr-9 font-inter text-xs text-[#191c1d] focus:border-[#005032] focus:outline-none"
      >
        <option value="">{label}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {optionLabel[option]}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-[#404943]" />
    </span>
  );
}

const headerCellClassName = "px-6 py-4 font-inter text-base font-medium leading-6 text-[#191c1d]";

function ActionButton({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`rounded p-1 disabled:cursor-not-allowed disabled:opacity-40 ${
        danger ? "hover:bg-[#fef2f2] hover:text-[#dc2626]" : "hover:bg-[#f2f4f5] hover:text-[#003421]"
      }`}
    >
      {children}
    </button>
  );
}

export function SumberDataManager({ initialKoneksi, datasetManual }: { initialKoneksi: Koneksi[]; datasetManual: DatasetTujuan[] }) {
  const router = useRouter();
  const [rows, setRows] = useState<Koneksi[]>(initialKoneksi);
  const [importing, setImporting] = useState(false);
  const [tipeFilter, setTipeFilter] = useState<TipeDatabase | "">("");
  const [statusFilter, setStatusFilter] = useState<StatusKoneksi | "">("");
  const [page, setPage] = useState(0);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Koneksi | null>(null);
  const [datasetFor, setDatasetFor] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Koneksi | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [, startAction] = useTransition();
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((title: string, description: string, tone: ToastMessage["tone"] = "success") => {
    setToast({ id: Date.now(), title, description, tone });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  const filtered = rows.filter(
    (row) => (!tipeFilter || row.tipe === tipeFilter) && (!statusFilter || row.status === statusFilter),
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(currentPage * PAGE_SIZE, currentPage * PAGE_SIZE + PAGE_SIZE);

  const aktif = rows.filter((row) => row.aktif);
  const aktifCount = aktif.filter((row) => row.status !== "GANGGUAN").length;
  const sehatPersen = aktif.length ? Math.round((aktifCount / aktif.length) * 100) : 0;
  const latensi = rows.map((row) => row.latensiMs).filter((value): value is number => value !== null);
  const rataLatensi = latensi.length ? Math.round(latensi.reduce((sum, value) => sum + value, 0) / latensi.length) : null;
  const datasetFocus = rows.find((row) => row.id === datasetFor) ?? null;

  /** Jalankan aksi server untuk satu baris, lalu ganti seluruh daftar dengan data terbaru dari server. */
  function runAction(
    koneksi: Koneksi,
    action: (id: string) => Promise<{ error: string } | { koneksi: Koneksi[]; pesan: string; ok: boolean }>,
    judul: string,
    optimistic?: Partial<Koneksi>,
  ) {
    setBusyId(koneksi.id);
    if (optimistic) setRows((current) => current.map((row) => (row.id === koneksi.id ? { ...row, ...optimistic } : row)));
    startAction(async () => {
      try {
        const hasil = await action(koneksi.id);
        if ("error" in hasil) {
          showToast(judul, hasil.error, "error");
          return;
        }
        setRows(hasil.koneksi);
        showToast(judul, hasil.pesan, hasil.ok ? "success" : "error");
      } catch {
        showToast(judul, "Terjadi kesalahan di server. Coba lagi.", "error");
      } finally {
        setBusyId(null);
      }
    });
  }

  return (
    <>
      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={() => setImporting(true)}
          className="flex items-center gap-2 rounded-lg border border-[#003421] bg-white px-6 py-3 font-inter text-sm font-semibold text-[#003421] hover:bg-[#f0fdf4]"
        >
          <FileUpIcon className="size-5" />
          Unggah CSV / Excel
        </button>
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="flex items-center gap-2 rounded-lg bg-[#003421] px-6 py-3 font-inter text-sm font-semibold text-white hover:bg-[#004d33]"
        >
          <PlusCircleIcon className="size-5" />
          Tambah Sumber Data Baru
        </button>
      </div>

      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<NodesIcon className="size-5" />}
          badge="Global"
          badgeClassName="text-[#6b7280]"
          label="Total Koneksi"
          value={rows.length}
        />
        <StatCard
          icon={<CheckCircleIcon className="size-5" />}
          badge="Aktif"
          badgeClassName="text-[#16a374]"
          label="Koneksi Aktif"
          value={aktifCount}
        />
        <StatCard
          icon={<RefreshIcon className="size-5" />}
          badge={sehatPersen === 100 ? "Sehat" : aktif.length ? "Perlu Cek" : "—"}
          badgeClassName={sehatPersen === 100 ? "text-[#16a374]" : "text-[#dc2626]"}
          label="Koneksi Sehat"
          value={`${sehatPersen}%`}
        />
        <StatCard
          icon={<GaugeIcon className="size-5 text-[#dc2626]" />}
          badge={rataLatensi === null ? "—" : rataLatensi <= 200 ? "Optimal" : "Lambat"}
          badgeClassName={rataLatensi !== null && rataLatensi <= 200 ? "text-[#16a374]" : "text-[#dc2626]"}
          label="Rata-rata Latensi"
          value={
            rataLatensi === null ? (
              "—"
            ) : (
              <>
                {rataLatensi}
                <span className="text-xl">ms</span>
              </>
            )
          }
        />
      </section>

      <section className="overflow-hidden rounded-xl border border-[#bfc9c1] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-6">
          <h2 className="font-inter text-base font-semibold text-[#003421]">Daftar Koneksi Database</h2>
          <div className="flex items-center gap-3">
            <FilterSelect
              label="Semua Tipe DB"
              value={tipeFilter}
              options={TIPE_DATABASE}
              optionLabel={tipeLabel}
              onChange={(value) => {
                setTipeFilter(value);
                setPage(0);
              }}
            />
            <FilterSelect
              label="Semua Status"
              value={statusFilter}
              options={STATUS_KONEKSI}
              optionLabel={statusLabel}
              onChange={(value) => {
                setStatusFilter(value);
                setPage(0);
              }}
            />
            <button
              type="button"
              aria-label="Reset filter"
              title="Reset filter"
              onClick={() => {
                setTipeFilter("");
                setStatusFilter("");
                setPage(0);
              }}
              className="flex size-9 items-center justify-center rounded-lg border border-[#bfc9c1] text-[#191c1d] hover:bg-[#f2f4f5]"
            >
              <FilterIcon className="size-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left">
            <thead className="border-y border-[#bfc9c1] bg-[#eff4ff]">
              <tr>
                <th className={`${headerCellClassName} w-[170px]`}>Nama Sistem</th>
                <th className={`${headerCellClassName} w-[170px]`}>Tipe Database</th>
                <th className={headerCellClassName}>Host/Endpoint</th>
                <th className={headerCellClassName}>Status</th>
                <th className={`${headerCellClassName} w-[150px]`}>Terakhir Sinkron</th>
                <th className={`${headerCellClassName} w-[120px]`}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row, index) => {
                const didukung = TIPE_DIDUKUNG.includes(row.tipe);
                const busy = busyId === row.id;
                return (
                  <tr key={row.id} className={`border-t border-[#d9dee0] ${index % 2 === 1 ? "bg-[#f8f9fa]" : ""}`}>
                    <td className="px-6 py-5">
                      <p className="font-inter text-sm font-bold text-[#003421]">{row.nama}</p>
                      <p className="pt-0.5 font-inter text-xs text-[#6b7280]">
                        {row.datasets.length} dataset · {row.sinkronOtomatis ? intervalLabel[row.interval] : "Manual"}
                      </p>
                    </td>
                    <td className="px-6 py-5">
                      <span className="flex items-center gap-2 font-inter text-sm text-[#191c1d]">
                        <span className={`flex size-6 shrink-0 items-center justify-center rounded-md ${tipeStyle[row.tipe]}`}>
                          <span className="h-2.5 w-3 border-y-2 border-current" />
                        </span>
                        {tipeLabel[row.tipe]}
                      </span>
                    </td>
                    <td className="max-w-[240px] break-all px-6 py-5 font-mono text-xs text-[#191c1d]">
                      {row.host}:{row.port}
                      {row.database ? <span className="text-[#6b7280]">/{row.database}</span> : null}
                    </td>
                    <td className="px-6 py-5">
                      <span
                        title={row.pesanStatus || undefined}
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 font-inter text-xs font-semibold ${
                          statusStyle[row.status].pill
                        }`}
                      >
                        <span className={`size-1.5 rounded-full ${statusStyle[row.status].dot}`} />
                        {statusLabel[row.status]}
                      </span>
                      {row.status === "GANGGUAN" && row.pesanStatus ? (
                        <p className="max-w-[220px] pt-1.5 font-inter text-[11px] leading-4 text-[#b91c1c]">{row.pesanStatus}</p>
                      ) : null}
                    </td>
                    <td className="px-6 py-5 font-inter text-sm text-[#404943]" suppressHydrationWarning>
                      {waktuRelatif(row.terakhirSinkron)}
                    </td>
                    <td className="px-6 py-5">
                      <div className="grid grid-cols-3 gap-1 text-[#404943]">
                        <ActionButton
                          label={`Sinkronkan ${row.nama} sekarang`}
                          disabled={!didukung || busy || !row.aktif}
                          onClick={() => runAction(row, sinkronkanSekarang, `Sinkronisasi ${row.nama}`, { status: "SINKRONISASI" })}
                        >
                          <RefreshIcon className={`size-[18px] ${busy && row.status === "SINKRONISASI" ? "animate-spin" : ""}`} />
                        </ActionButton>
                        <ActionButton
                          label={`Uji koneksi ${row.nama}`}
                          disabled={!didukung || busy}
                          onClick={() => runAction(row, ujiKoneksi, `Uji koneksi ${row.nama}`)}
                        >
                          <ZapIcon className="size-[18px]" />
                        </ActionButton>
                        <ActionButton label={`Atur dataset ${row.nama}`} disabled={!didukung} onClick={() => setDatasetFor(row.id)}>
                          <DatabaseIcon className="size-[18px]" />
                        </ActionButton>
                        <ActionButton label={`Edit ${row.nama}`} onClick={() => setEditing(row)}>
                          <PencilIcon className="size-[18px]" />
                        </ActionButton>
                        <ActionButton label={`Hapus ${row.nama}`} danger onClick={() => setDeleting(row)}>
                          <TrashIcon className="size-[18px]" />
                        </ActionButton>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center font-inter text-sm text-[#6b7280]">
                    {rows.length === 0
                      ? "Belum ada sumber data. Klik \"Tambah Sumber Data Baru\" untuk menghubungkan database kampus."
                      : "Tidak ada sumber data yang cocok dengan filter."}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#bfc9c1] bg-[#eff4ff] px-6 py-5">
          <p className="font-inter text-xs text-[#191c1d]">
            Menampilkan {visible.length} dari {filtered.length} sumber data
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={currentPage === 0}
              onClick={() => setPage(currentPage - 1)}
              className="rounded-lg border border-[#bfc9c1] bg-white px-4 py-2 font-inter text-xs font-medium text-[#191c1d] hover:bg-[#f9fafb] disabled:bg-transparent disabled:text-[#9ca3af]"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={currentPage >= pageCount - 1}
              onClick={() => setPage(currentPage + 1)}
              className="rounded-lg border border-[#bfc9c1] bg-white px-4 py-2 font-inter text-xs font-medium text-[#191c1d] hover:bg-[#f9fafb] disabled:bg-transparent disabled:text-[#9ca3af]"
            >
              Selanjutnya
            </button>
          </div>
        </div>
      </section>

      <AddSourceModal
        open={adding}
        onClose={() => setAdding(false)}
        onSaved={(koneksi, pesan, ok) => {
          setRows(koneksi);
          setAdding(false);
          showToast("Sumber data ditambahkan", pesan, ok ? "success" : "error");
        }}
      />

      {editing ? (
        <EditSourceModal
          key={editing.id}
          koneksi={editing}
          onClose={() => setEditing(null)}
          onSaved={(koneksi, pesan, ok) => {
            setRows(koneksi);
            setEditing(null);
            showToast("Sumber data diperbarui", pesan, ok ? "success" : "error");
          }}
        />
      ) : null}

      {datasetFocus ? (
        <DatasetSinkronModal
          key={datasetFocus.id}
          koneksi={datasetFocus}
          onClose={() => setDatasetFor(null)}
          onChanged={(koneksi, pesan) => {
            setRows(koneksi);
            showToast("Dataset diperbarui", pesan);
          }}
        />
      ) : null}

      <ImportFileModal
        open={importing}
        datasets={datasetManual}
        onClose={() => setImporting(false)}
        onImported={(pesan) => {
          setImporting(false);
          showToast("File berhasil diunggah", pesan);
          router.refresh();
        }}
      />

      <Modal open={deleting !== null} onClose={() => setDeleting(null)} labelledBy="hapus-sumber-title" maxWidthClassName="max-w-[420px]">
        <div className="flex flex-col gap-3 px-7 py-6">
          <span className="flex size-10 items-center justify-center rounded-full bg-[#fee2e2] text-[#dc2626]">
            <TrashIcon className="size-5" />
          </span>
          <h2 id="hapus-sumber-title" className="font-inter text-lg font-bold text-[#191c1d]">
            Hapus sumber data {deleting?.nama}?
          </h2>
          <p className="font-inter text-sm text-[#404943]">
            Koneksi dan jadwal sinkronisasinya akan dihapus. Dataset yang sudah tersalin tetap ada di menu Dataset, tetapi
            tidak lagi diperbarui.
          </p>
        </div>
        <div className="flex justify-end gap-3 border-t border-[#e5e7eb] bg-[#f9fafb] px-7 py-4">
          <button
            type="button"
            onClick={() => setDeleting(null)}
            className="rounded-lg border border-[#d1d5db] bg-white px-4 py-2 font-inter text-sm font-medium text-[#191c1d] hover:bg-[#f3f4f6]"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              if (!deleting) return;
              runAction(deleting, hapusSumber, "Sumber data dihapus");
              setDeleting(null);
            }}
            className="rounded-lg bg-[#dc2626] px-4 py-2 font-inter text-sm font-semibold text-white hover:bg-[#b91c1c]"
          >
            Hapus
          </button>
        </div>
      </Modal>

      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
