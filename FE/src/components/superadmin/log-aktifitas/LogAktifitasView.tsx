"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition, type ComponentType, type ReactNode } from "react";
import {
  AlertIcon,
  CalendarIcon,
  ChartSquareIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DatabaseIcon,
  DocumentIcon,
  DownloadIcon,
  IdCardIcon,
  LaptopIcon,
  MapPinUserIcon,
  NetworkIcon,
  SettingsIcon,
  ShieldIcon,
  UsersIcon,
} from "@/components/shared/LineIcons";
import { initials } from "@/lib/initials";
import {
  LOG_PAGE_SIZE,
  PERAN_LOG,
  PERIODE_LOG,
  STATUS_LOG,
  type FilterLog,
  type JenisObjek,
  type LogAktivitas,
  type StatistikLog,
} from "./data";

const objekIcon: Record<JenisObjek, ComponentType<{ className?: string }>> = {
  sistem: LaptopIcon,
  data: DatabaseIcon,
  halaman: DocumentIcon,
  menu: NetworkIcon,
  pengguna: UsersIcon,
};

const peranStyle: Record<string, string> = {
  Superadmin: "bg-[#dbe5fb] text-[#1e3a8a]",
  Editor: "bg-[#fef3c7] text-[#92400e]",
  Pimpinan: "bg-[#e3efe8] text-[#005032]",
};

function StatCard({
  icon,
  iconBgClassName,
  badge,
  label,
  value,
  valueClassName,
  footer,
}: {
  icon: ReactNode;
  iconBgClassName: string;
  badge: ReactNode;
  label: string;
  value: number;
  valueClassName: string;
  footer: ReactNode;
}) {
  return (
    <div className="flex flex-col rounded-xl border border-[#e1e3e4] bg-white px-6 py-6 shadow-[0px_1px_3px_rgba(0,0,0,0.04)]">
      <div className="flex items-start justify-between">
        <span className={`flex size-10 items-center justify-center rounded-lg ${iconBgClassName}`}>{icon}</span>
        {badge}
      </div>
      <p className="pt-4 font-inter text-sm text-[#404943]">{label}</p>
      <p className={`font-inter text-4xl font-bold leading-[44px] ${valueClassName}`}>{value.toLocaleString("id-ID")}</p>
      <div className="pt-1 font-inter text-xs">{footer}</div>
    </div>
  );
}

function FilterSelect<T extends string>({
  icon,
  label,
  value,
  options,
  onChange,
  allLabel,
}: {
  icon: ReactNode;
  label: string;
  value: T | "";
  options: readonly T[];
  onChange: (value: T | "") => void;
  allLabel?: string;
}) {
  return (
    <span className="relative flex items-center">
      <span className="pointer-events-none absolute left-3 text-[#404943]">{icon}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value as T | "")}
        className="appearance-none rounded-lg border border-[#c3c6d7] bg-white py-2 pl-10 pr-9 font-inter text-sm text-[#191c1d] focus:border-[#005032] focus:outline-none"
      >
        {allLabel ? <option value="">{allLabel}</option> : null}
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-3 size-4 text-[#404943]" />
    </span>
  );
}

function query(filter: FilterLog) {
  const params = new URLSearchParams({ periode: filter.periode });
  if (filter.peran) params.set("peran", filter.peran);
  if (filter.status) params.set("status", filter.status);
  if (filter.page > 1) params.set("page", String(filter.page));
  return params.toString();
}

const headerCellClassName = "px-6 py-4 font-inter text-sm font-semibold text-[#191c1d]";
const formatTanggal = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" });
const formatJam = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

export function LogAktifitasView({
  rows,
  jumlah,
  statistik,
  filter,
}: {
  rows: LogAktivitas[];
  jumlah: number;
  statistik: StatistikLog;
  filter: FilterLog;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const pageCount = Math.max(1, Math.ceil(jumlah / LOG_PAGE_SIZE));
  const currentPage = Math.min(filter.page, pageCount);
  // Tampilkan paling banyak 7 nomor halaman di sekitar halaman aktif.
  const awal = Math.max(1, Math.min(currentPage - 3, pageCount - 6));
  const nomorHalaman = Array.from({ length: Math.min(7, pageCount) }, (_, index) => awal + index);

  function ubah(patch: Partial<FilterLog>) {
    startTransition(() => router.push(`${pathname}?${query({ ...filter, page: 1, ...patch })}`, { scroll: false }));
  }

  return (
    <>
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<ChartSquareIcon className="size-5 text-[#003421]" />}
          iconBgClassName="bg-[#eceeef]"
          badge={<span className="rounded-md bg-[#dbe5fb] px-2 py-1 font-inter text-xs font-semibold text-[#1e3a8a]">{filter.periode}</span>}
          label="Total Aktivitas"
          value={statistik.total}
          valueClassName="text-[#003421]"
          footer={<span className="text-[#404943]">Semua aktivitas tercatat</span>}
        />
        <StatCard
          icon={<ShieldIcon className="size-5 text-[#dc2626]" />}
          iconBgClassName="bg-[#fef2f2]"
          badge={
            statistik.gagal ? (
              <span className="rounded-md bg-[#fecaca] px-2 py-1 font-inter text-xs font-semibold text-[#991b1b]">Perlu Cek</span>
            ) : null
          }
          label="Aktivitas Gagal"
          value={statistik.gagal}
          valueClassName="text-[#b91c1c]"
          footer={
            <span className="flex items-center gap-1 text-[#b91c1c]">
              <AlertIcon className="size-3.5" /> Termasuk percobaan login gagal
            </span>
          }
        />
        <StatCard
          icon={<SettingsIcon className="size-5 text-[#006b44]" />}
          iconBgClassName="bg-[#e3f5ec]"
          badge={null}
          label="Perubahan Konfigurasi"
          value={statistik.perubahan}
          valueClassName="text-[#191c1d]"
          footer={<span className="text-[#404943]">Data, halaman, menu, pengguna</span>}
        />
        <StatCard
          icon={<MapPinUserIcon className="size-5 text-[#006b44]" />}
          iconBgClassName="bg-[#e3f5ec]"
          badge={null}
          label="Pengguna Login"
          value={statistik.penggunaLogin}
          valueClassName="text-[#191c1d]"
          footer={<span className="text-[#404943]">Akun berbeda yang login</span>}
        />
      </section>

      <section className={`overflow-hidden rounded-xl border border-[#c3c6d7] bg-white ${pending ? "opacity-60" : ""}`}>
        <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex flex-wrap gap-3">
            <FilterSelect
              icon={<CalendarIcon className="size-4" />}
              label="Periode"
              value={filter.periode}
              options={PERIODE_LOG}
              onChange={(value) => value && ubah({ periode: value })}
            />
            <FilterSelect
              icon={<IdCardIcon className="size-4" />}
              label="Semua Peran"
              allLabel="Semua Peran"
              value={filter.peran}
              options={PERAN_LOG}
              onChange={(value) => ubah({ peran: value })}
            />
            <FilterSelect
              icon={<CheckCircleIcon className="size-4" />}
              label="Semua Status"
              allLabel="Semua Status"
              value={filter.status}
              options={STATUS_LOG}
              onChange={(value) => ubah({ status: value })}
            />
          </div>
          <a
            href={`${pathname}/ekspor?${query({ ...filter, page: 1 })}`}
            className="flex items-center gap-2 rounded-lg border border-[#c3c6d7] px-4 py-2 font-inter text-sm text-[#191c1d] hover:bg-[#f9fafb]"
          >
            <DownloadIcon className="size-4" />
            Ekspor Log (CSV)
          </a>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead className="border-y border-[#c3c6d7] bg-[#eff4ff]">
              <tr>
                <th className={headerCellClassName}>Waktu</th>
                <th className={headerCellClassName}>Pengguna</th>
                <th className={headerCellClassName}>Peran</th>
                <th className={headerCellClassName}>Aktivitas</th>
                <th className={headerCellClassName}>Objek</th>
                <th className={headerCellClassName}>Status</th>
                <th className={headerCellClassName}>Alamat IP</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => {
                const ObjekIcon = objekIcon[row.jenisObjek] ?? LaptopIcon;
                const gagal = !row.berhasil;
                const waktu = new Date(row.waktu);
                return (
                  <tr key={row.id} className={`border-t border-[#c3c6d7] ${index % 2 === 1 ? "bg-[#f8f9fe]" : ""}`}>
                    <td className="px-6 py-4" suppressHydrationWarning>
                      <p className="font-inter text-sm font-medium text-[#191c1d]">{formatTanggal.format(waktu)}</p>
                      <p className="font-inter text-xs text-[#404943]">{formatJam.format(waktu)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#a7f3d0] font-inter text-xs font-bold text-[#065f46]">
                          {initials(row.nama)}
                        </span>
                        <div>
                          <p className="font-inter text-sm font-medium text-[#191c1d]">{row.nama}</p>
                          <p className="font-inter text-xs text-[#404943]">{row.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {row.peran ? (
                        <span className={`rounded-md px-2 py-1 font-inter text-xs font-semibold ${peranStyle[row.peran] ?? "bg-[#eceeef] text-[#404943]"}`}>
                          {row.peran}
                        </span>
                      ) : (
                        <span className="font-inter text-xs text-[#9ca3af]">—</span>
                      )}
                    </td>
                    <td className={`max-w-[200px] px-6 py-4 font-inter text-sm ${gagal ? "text-[#b91c1c]" : "text-[#191c1d]"}`}>{row.aktivitas}</td>
                    <td className="px-6 py-4">
                      <span className="flex max-w-[240px] items-start gap-1.5 break-words font-inter text-sm text-[#404943]">
                        <ObjekIcon className="mt-0.5 size-4 shrink-0" />
                        {row.objek || "—"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-inter text-xs font-semibold ${
                          gagal ? "bg-[#fef2f2] text-[#b91c1c]" : "bg-[#dcfce7] text-[#166534]"
                        }`}
                      >
                        <span className={`size-1.5 rounded-full ${gagal ? "bg-[#b91c1c]" : "bg-[#166534]"}`} />
                        {gagal ? "Gagal" : "Berhasil"}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-[#404943]">{row.alamatIp || "—"}</td>
                  </tr>
                );
              })}
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center font-inter text-sm text-[#6b7280]">
                    Tidak ada aktivitas yang cocok dengan filter.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#c3c6d7] px-4 py-4">
          <p className="font-inter text-sm text-[#191c1d]">
            Menampilkan {rows.length ? (currentPage - 1) * LOG_PAGE_SIZE + 1 : 0}-{(currentPage - 1) * LOG_PAGE_SIZE + rows.length} dari{" "}
            {jumlah.toLocaleString("id-ID")} aktivitas
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Halaman sebelumnya"
              disabled={currentPage <= 1}
              onClick={() => ubah({ page: currentPage - 1 })}
              className="flex size-9 items-center justify-center rounded-lg border border-[#e5e7eb] text-[#191c1d] disabled:text-[#c3c6d7]"
            >
              <ChevronLeftIcon className="size-4" />
            </button>
            {nomorHalaman.map((nomor) => (
              <button
                key={nomor}
                type="button"
                onClick={() => ubah({ page: nomor })}
                aria-current={nomor === currentPage ? "page" : undefined}
                className={`flex size-9 items-center justify-center rounded-lg font-inter text-sm ${
                  nomor === currentPage ? "bg-[#003421] font-semibold text-white" : "border border-[#e5e7eb] text-[#191c1d] hover:bg-[#f9fafb]"
                }`}
              >
                {nomor}
              </button>
            ))}
            <button
              type="button"
              aria-label="Halaman berikutnya"
              disabled={currentPage >= pageCount}
              onClick={() => ubah({ page: currentPage + 1 })}
              className="flex size-9 items-center justify-center rounded-lg border border-[#e5e7eb] text-[#191c1d] disabled:text-[#c3c6d7]"
            >
              <ChevronRightIcon className="size-4" />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
