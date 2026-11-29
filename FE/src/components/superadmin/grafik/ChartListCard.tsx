"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteChart } from "@/app/superadmin/(panel)/grafik/actions";
import { ChartView, JudulGrafik } from "@/components/charts/ChartView";
import { PencilIcon, TrashIcon } from "@/components/shared/LineIcons";
import type { RenderedChart } from "@/lib/charts/queries";
import { TEMPLATE_RULES } from "@/lib/charts/types";
import { Modal } from "../Modal";
import { TemplateIcon } from "./TemplateIcon";

export function ChartListCard({
  chart,
  datasetNama,
  pages,
  folderNama,
  dipilih = false,
  onPilih,
}: {
  chart: RenderedChart;
  datasetNama: string;
  pages: { judul: string; path: string }[];
  /** Nama folder grafik ini, ditampilkan saat melihat "Semua grafik". */
  folderNama?: string;
  dipilih?: boolean;
  /** Bila ada, kartu bisa dicentang untuk salin/potong/pindah. */
  onPilih?: (dipilih: boolean) => void;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, startDeleting] = useTransition();

  return (
    <article className={`flex min-w-0 flex-col gap-4 rounded-xl border bg-white p-5 ${dipilih ? "border-[#005032] ring-2 ring-[#005032]/20" : "border-[#bfc9c1]"}`}>
      <div className="flex items-start justify-between gap-3">
        {onPilih ? (
          <input
            type="checkbox"
            checked={dipilih}
            onChange={(event) => onPilih(event.target.checked)}
            aria-label={`Pilih ${chart.judul}`}
            className="mt-1 size-4 shrink-0 cursor-pointer accent-[#005032]"
          />
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 font-inter text-xs font-semibold text-[#006b44]">
            <TemplateIcon template={chart.template} className="size-4" />
            {TEMPLATE_RULES[chart.template].label} · {datasetNama}
            {folderNama ? (
              <span className="flex items-center gap-1 rounded-full bg-[#f3f4f6] px-2 py-0.5 font-medium text-[#404943]">
                <i className="bi bi-folder2" aria-hidden="true" />
                {folderNama}
              </span>
            ) : null}
          </p>
          <JudulGrafik judul={chart.judul} chart={chart} className="pt-1 font-inter text-base font-semibold text-[#191c1d]" />
          {chart.deskripsi ? <p className="font-inter text-sm text-[#404943]">{chart.deskripsi}</p> : null}
        </div>
        <div className="flex shrink-0 gap-1 text-[#404943]">
          <Link
            href={`/superadmin/grafik/${chart.id}`}
            aria-label={`Edit ${chart.judul}`}
            title="Edit"
            className="rounded p-1.5 hover:bg-[#f2f4f5] hover:text-[#003421]"
          >
            <PencilIcon className="size-4" />
          </Link>
          <button
            type="button"
            aria-label={`Hapus ${chart.judul}`}
            title="Hapus"
            onClick={() => setConfirming(true)}
            className="rounded p-1.5 hover:bg-[#fef2f2] hover:text-[#dc2626]"
          >
            <TrashIcon className="size-4" />
          </button>
        </div>
      </div>

      <ChartView chart={chart} />

      <div className="flex flex-wrap items-center gap-2 border-t border-[#eceeef] pt-3">
        <span className="font-inter text-xs text-[#6b7280]">Dipakai di:</span>
        {pages.length ? (
          pages.map((page) => (
            <Link
              key={page.path}
              href={page.path}
              target="_blank"
              className="rounded-full bg-[#e3efe8] px-2.5 py-0.5 font-inter text-xs font-medium text-[#005032] hover:underline"
            >
              {page.judul}
            </Link>
          ))
        ) : (
          <span className="font-inter text-xs text-[#6b7280]">Belum dipakai di halaman mana pun</span>
        )}
      </div>

      <Modal open={confirming} onClose={() => setConfirming(false)} labelledBy={`hapus-${chart.id}`} maxWidthClassName="max-w-[420px]">
        <div className="flex flex-col gap-3 px-7 py-6">
          <h2 id={`hapus-${chart.id}`} className="font-inter text-lg font-bold text-[#191c1d]">
            Hapus grafik &ldquo;{chart.judul}&rdquo;?
          </h2>
          <p className="font-inter text-sm text-[#404943]">
            {pages.length
              ? `Grafik ini dipakai di ${pages.length} halaman dashboard; bloknya akan menampilkan pesan "grafik sudah dihapus".`
              : "Tindakan ini tidak bisa dibatalkan."}
          </p>
        </div>
        <div className="flex justify-end gap-3 border-t border-[#e5e7eb] bg-[#f9fafb] px-7 py-4">
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="rounded-lg border border-[#d1d5db] bg-white px-4 py-2 font-inter text-sm font-medium text-[#191c1d] hover:bg-[#f3f4f6]"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() =>
              startDeleting(async () => {
                await deleteChart(chart.id);
                setConfirming(false);
                router.refresh();
              })
            }
            className="rounded-lg bg-[#dc2626] px-4 py-2 font-inter text-sm font-semibold text-white hover:bg-[#b91c1c] disabled:opacity-60"
          >
            {deleting ? "Menghapus..." : "Hapus"}
          </button>
        </div>
      </Modal>
    </article>
  );
}
