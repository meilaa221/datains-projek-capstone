"use client";

import { useCallback, useState, useTransition, type ReactNode } from "react";
import { hapusPengguna } from "@/app/superadmin/(panel)/pengguna/actions";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ClipboardClockIcon,
  InfoIcon,
  PencilIcon,
  TrashIcon,
  UserCheckIcon,
  UserPlusIcon,
  UsersIcon,
} from "@/components/shared/LineIcons";
import { Modal } from "../Modal";
import { Toast, type ToastMessage } from "../Toast";
import { waktuRelatif } from "../sumber-data/data";
import { UserAvatar } from "./UserAvatar";
import { UserFormModal } from "./UserFormModal";
import { peranLabel, peranStyle, type Pengguna } from "./data";

const PAGE_SIZE = 10;

function StatCard({
  icon,
  iconBgClassName,
  label,
  value,
  valueClassName,
}: {
  icon: ReactNode;
  iconBgClassName: string;
  label: string;
  value: number;
  valueClassName: string;
}) {
  return (
    <div className="flex items-center gap-5 rounded-xl border border-[#bfc9c1] bg-white px-6 py-6">
      <span className={`flex size-12 items-center justify-center rounded-full ${iconBgClassName}`}>{icon}</span>
      <div>
        <p className="font-inter text-sm text-[#191c1d]">{label}</p>
        <p className={`font-inter text-[32px] font-bold leading-10 ${valueClassName}`}>{value.toLocaleString("id-ID")}</p>
      </div>
    </div>
  );
}

const headerCellClassName = "px-4 py-3 font-inter text-sm font-semibold text-[#191c1d]";

export function PenggunaManager({ initialPengguna, sesiId }: { initialPengguna: Pengguna[]; sesiId: string | null }) {
  const [rows, setRows] = useState<Pengguna[]>(initialPengguna);
  const [page, setPage] = useState(0);
  // undefined = form tertutup; null = tambah baru; selain itu pengguna yang diubah.
  const [form, setForm] = useState<Pengguna | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Pengguna | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [removing, startRemoving] = useTransition();

  const showToast = useCallback((title: string, description: string, tone: ToastMessage["tone"] = "success") => {
    setToast({ id: Date.now(), title, description, tone });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = rows.slice(currentPage * PAGE_SIZE, currentPage * PAGE_SIZE + PAGE_SIZE);

  return (
    <>
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <StatCard
          icon={<UsersIcon className="size-5 text-[#005032]" />}
          iconBgClassName="bg-[#eff4ff]"
          label="Total Pengguna"
          value={rows.length}
          valueClassName="text-[#003421]"
        />
        <StatCard
          icon={<UserCheckIcon className="size-5 text-[#005032]" />}
          iconBgClassName="bg-[#e3efe8]"
          label="Akun Aktif"
          value={rows.filter((row) => row.aktif).length}
          valueClassName="text-[#006b44]"
        />
        <StatCard
          icon={<ClipboardClockIcon className="size-5 text-[#2d7a5c]" />}
          iconBgClassName="bg-[#dbe5fb]"
          label="Belum Pernah Login"
          value={rows.filter((row) => !row.terakhirLogin).length}
          valueClassName="text-[#2d7a5c]"
        />
      </section>

      <section className="overflow-hidden rounded-xl border border-[#bfc9c1] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4">
          <h2 className="font-inter text-base font-semibold text-[#191c1d]">Daftar Pengguna</h2>
          <button
            type="button"
            onClick={() => setForm(null)}
            className="flex items-center gap-2 rounded-lg bg-[#006b44] px-6 py-2.5 font-inter text-sm font-semibold text-white hover:bg-[#005032]"
          >
            <UserPlusIcon className="size-4" />
            Tambah Pengguna Baru
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead className="border-y border-[#bfc9c1] bg-[#eff4ff]">
              <tr>
                <th className={headerCellClassName}>Nama &amp; Email</th>
                <th className={headerCellClassName}>Peran</th>
                <th className={headerCellClassName}>Status</th>
                <th className={headerCellClassName}>Login Terakhir</th>
                <th className={`${headerCellClassName} text-center`}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row.id} className="border-t border-[#e5e7eb] first:border-t-0">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <UserAvatar nama={row.nama} />
                      <div>
                        <p className="font-inter text-sm font-semibold text-[#191c1d]">
                          {row.nama}
                          {row.id === sesiId ? <span className="pl-2 font-normal text-[#6b7280]">(Anda)</span> : null}
                        </p>
                        <p className="font-inter text-xs text-[#404943]">
                          {row.email}
                          {row.unit ? ` · ${row.unit}` : ""}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`rounded-full px-3 py-1 font-inter text-[11px] font-bold uppercase tracking-[0.5px] ${peranStyle[row.peran]}`}>
                      {peranLabel[row.peran]}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`flex items-center gap-2 font-inter text-sm ${row.aktif ? "text-[#006b44]" : "text-[#6b7280]"}`}>
                      <span className={`size-1.5 rounded-full ${row.aktif ? "bg-[#006b44]" : "bg-[#9ca3af]"}`} />
                      {row.aktif ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="px-4 py-4 font-inter text-sm text-[#404943]" suppressHydrationWarning>
                    {waktuRelatif(row.terakhirLogin)}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex justify-center gap-3 text-[#404943]">
                      <button
                        type="button"
                        aria-label={`Edit ${row.nama}`}
                        title="Edit"
                        onClick={() => setForm(row)}
                        className="rounded p-1 hover:bg-[#f2f4f5] hover:text-[#003421]"
                      >
                        <PencilIcon className="size-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus ${row.nama}`}
                        title={row.id === sesiId ? "Tidak bisa menghapus akun sendiri" : "Hapus"}
                        disabled={row.id === sesiId}
                        onClick={() => setDeleting(row)}
                        className="rounded p-1 hover:bg-[#fef2f2] hover:text-[#dc2626] disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <TrashIcon className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center font-inter text-sm text-[#6b7280]">
                    Belum ada pengguna. Saat ini hanya akun superadmin cadangan dari file .env yang bisa login.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#bfc9c1] px-4 py-4">
          <p className="flex items-center gap-2 font-inter text-sm text-[#404943]">
            <InfoIcon className="size-4 shrink-0 text-[#005032]" />
            Akun superadmin cadangan dari file .env tidak tampil di sini dan selalu bisa login.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Halaman sebelumnya"
              disabled={currentPage === 0}
              onClick={() => setPage(currentPage - 1)}
              className="flex size-9 items-center justify-center rounded-lg border border-[#e5e7eb] text-[#191c1d] disabled:text-[#c3c6d7]"
            >
              <ChevronLeftIcon className="size-4" />
            </button>
            {Array.from({ length: pageCount }, (_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setPage(index)}
                aria-current={index === currentPage ? "page" : undefined}
                className={`flex size-9 items-center justify-center rounded-lg font-inter text-sm ${
                  index === currentPage ? "bg-[#006b44] font-semibold text-white" : "border border-[#e5e7eb] text-[#191c1d] hover:bg-[#f9fafb]"
                }`}
              >
                {index + 1}
              </button>
            ))}
            <button
              type="button"
              aria-label="Halaman berikutnya"
              disabled={currentPage >= pageCount - 1}
              onClick={() => setPage(currentPage + 1)}
              className="flex size-9 items-center justify-center rounded-lg border border-[#e5e7eb] text-[#191c1d] disabled:text-[#c3c6d7]"
            >
              <ChevronRightIcon className="size-4" />
            </button>
          </div>
        </div>
      </section>

      {form !== undefined ? (
        <UserFormModal
          key={form?.id ?? "baru"}
          pengguna={form}
          onClose={() => setForm(undefined)}
          onSaved={(pengguna, pesan) => {
            setRows(pengguna);
            setForm(undefined);
            showToast(form ? "Perubahan disimpan" : "Pengguna ditambahkan", pesan);
          }}
        />
      ) : null}

      <Modal open={deleting !== null} onClose={() => setDeleting(null)} labelledBy="hapus-pengguna-title" maxWidthClassName="max-w-[420px]">
        <div className="flex flex-col gap-3 px-7 py-6">
          <span className="flex size-10 items-center justify-center rounded-full bg-[#fee2e2] text-[#dc2626]">
            <TrashIcon className="size-5" />
          </span>
          <h2 id="hapus-pengguna-title" className="font-inter text-lg font-bold text-[#191c1d]">
            Hapus pengguna {deleting?.nama}?
          </h2>
          <p className="font-inter text-sm text-[#404943]">
            Akun ini tidak akan bisa masuk lagi ke panel. Riwayat aktivitasnya di log tetap tersimpan. Bila hanya ingin
            memblokir sementara, nonaktifkan akunnya saja.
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
            disabled={removing}
            onClick={() => {
              if (!deleting) return;
              const target = deleting;
              startRemoving(async () => {
                try {
                  const hasil = await hapusPengguna(target.id);
                  if ("error" in hasil) showToast("Gagal menghapus", hasil.error, "error");
                  else {
                    setRows(hasil.pengguna);
                    showToast("Pengguna dihapus", hasil.pesan);
                  }
                } catch {
                  showToast("Gagal menghapus", "Terjadi kesalahan di server. Coba lagi.", "error");
                } finally {
                  setDeleting(null);
                }
              });
            }}
            className="rounded-lg bg-[#dc2626] px-4 py-2 font-inter text-sm font-semibold text-white hover:bg-[#b91c1c] disabled:opacity-60"
          >
            Hapus
          </button>
        </div>
      </Modal>

      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
