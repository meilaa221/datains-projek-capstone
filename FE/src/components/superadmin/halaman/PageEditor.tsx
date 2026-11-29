"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState, useTransition, type DragEvent } from "react";
import { addBlock, deleteBlock, deletePage, duplicateBlock, reorderBlocks, updateBlock, updatePage } from "@/app/superadmin/(panel)/halaman/actions";
import { ChevronLeftIcon, GridIcon, PaletteIcon, PencilIcon, SaveIcon, TrashIcon } from "@/components/shared/LineIcons";
import { findPreset, presetDariGrafik } from "@/lib/blocks/presets";
import { BLOCK_INFO, type BlockData, type LebarBlok } from "@/lib/blocks/types";
import { Modal } from "../Modal";
import { Toast, type ToastMessage } from "../Toast";
import { BlockEditorModal } from "./BlockEditorModal";
import { BlockPalette } from "./BlockPalette";
import { FolderGrafikPalette } from "./FolderGrafikPalette";
import { InertBlock, presetToBlock, type CanvasData } from "./block-preview";
import { inputClassName, labelClassName, type EditorContext } from "./FieldEditor";
import { TampilanPanel, type BlockPatch } from "./TampilanPanel";

function FolderIcon({ className }: { className?: string }) {
  return <i className={`bi bi-folder2 inline-flex items-center justify-center text-[15px] leading-none ${className ?? ""}`} aria-hidden="true" />;
}

// Kanvas memakai container query, bukan lebar layar, karena sebagian layar terpakai galeri blok.
const LEBAR_KANVAS: Record<LebarBlok, string> = {
  penuh: "@3xl:col-span-12",
  tigaperempat: "@3xl:col-span-9",
  duapertiga: "@3xl:col-span-8",
  setengah: "@3xl:col-span-6",
  sepertiga: "@3xl:col-span-4",
  seperempat: "@3xl:col-span-3",
};

type Drag = { kind: "block" | "preset"; id: string };
type DropAt = { index: number; blockId: string | null; side: "before" | "after"; horizontal: boolean };

const INDICATOR_CLASS = {
  before: { vertical: "inset-x-0 -top-[14px] h-1", horizontal: "inset-y-0 -left-[14px] w-1" },
  after: { vertical: "inset-x-0 -bottom-[14px] h-1", horizontal: "inset-y-0 -right-[14px] w-1" },
} as const;

export function PageEditor({
  page,
  blocks,
  data,
  context,
}: {
  page: { id: string; judul: string; path: string };
  blocks: BlockData[];
  data: CanvasData;
  context: EditorContext;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"susun" | "pratinjau">("susun");
  const [panel, setPanel] = useState<"blok" | "folder" | "tampilan">("blok");
  // Grafik tersimpan (sudah dihitung) beserta foldernya, untuk tab "Dari Folder".
  const grafikTersimpan = useMemo(
    () => context.charts.flatMap((item) => (data.charts[item.id] ? [{ ...data.charts[item.id], folderId: item.folderId }] : [])),
    [context.charts, data.charts],
  );
  const [judul, setJudul] = useState(page.judul);
  const [path, setPath] = useState(page.path);
  const [items, setItems] = useState(blocks);
  const [sourceBlocks, setSourceBlocks] = useState(blocks);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [dropAt, setDropAt] = useState<DropAt | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<"page" | string | null>(null);
  const [previewKey, setPreviewKey] = useState(0);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [pending, startTransition] = useTransition();
  const canvasRef = useRef<HTMLDivElement>(null);

  // Data server terbaru (setelah router.refresh) menggantikan perubahan optimistis lokal.
  if (blocks !== sourceBlocks) {
    setSourceBlocks(blocks);
    setItems(blocks);
  }

  const dismissToast = useCallback(() => setToast(null), []);
  const editing = items.find((block) => block.id === editingId) ?? null;
  const selected = items.find((block) => block.id === selectedId) ?? null;
  const dirtyMeta = judul !== page.judul || path !== page.path;

  function notify(title: string, description = "Halaman dashboard sudah diperbarui.", tone: ToastMessage["tone"] = "success") {
    setToast({ id: Date.now(), title, description, tone });
  }

  function run(action: () => Promise<unknown>, message?: string) {
    startTransition(async () => {
      const response = (await action()) as { error?: string } | undefined;
      if (response?.error) notify("Gagal menyimpan", response.error, "info");
      router.refresh();
      setPreviewKey((key) => key + 1);
      if (message && !response?.error) notify(message);
    });
  }

  function select(id: string | null) {
    setSelectedId(id);
    setPanel(id ? "tampilan" : "blok");
  }

  /** Preset galeri, atau blok Grafik berisi grafik tersimpan ("grafik:<id>" dari tab Dari Folder). */
  function cariPreset(presetId: string) {
    if (!presetId.startsWith("grafik:")) return findPreset(presetId);
    const chart = data.charts[presetId.slice("grafik:".length)];
    return chart ? presetDariGrafik(chart) : null;
  }

  function insertPreset(presetId: string, index: number) {
    const preset = cariPreset(presetId);
    if (!preset) return;
    // Tampilkan blok sementara langsung; diganti blok asli begitu server selesai menyimpan.
    const temp = { ...presetToBlock(preset), id: `baru-${Date.now()}` };
    setItems((current) => [...current.slice(0, index), temp, ...current.slice(index)]);
    setSelectedId(temp.id);
    startTransition(async () => {
      const response = await addBlock(page.id, preset.tipe, { props: preset.props, lebar: preset.lebar, index });
      if ("error" in response) {
        notify("Gagal menambah blok", response.error, "info");
        setItems((current) => current.filter((block) => block.id !== temp.id));
        return;
      }
      select(response.id);
      // Blok grafik dari galeri belum berisi apa pun sampai grafiknya dipilih; dari folder sudah terisi.
      if (preset.tipe === "grafik" && !(preset.props as { chartId?: string }).chartId) setEditingId(response.id);
      router.refresh();
      setPreviewKey((key) => key + 1);
    });
  }

  function moveTo(blockId: string, index: number) {
    const from = items.findIndex((block) => block.id === blockId);
    if (from < 0) return;
    const to = from < index ? index - 1 : index;
    if (to === from) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setItems(next);
    run(() => reorderBlocks(page.id, next.map((block) => block.id)));
  }

  function patchBlock(id: string, patch: BlockPatch) {
    const block = items.find((item) => item.id === id);
    if (!block || id.startsWith("baru-")) return;
    const next = { ...block, ...patch } as BlockData;
    setItems((current) => current.map((item) => (item.id === id ? next : item)));
    run(() => updateBlock(id, next.lebar, next.props, next.tampilan));
  }

  function pickPreset(presetId: string) {
    const index = selected ? items.indexOf(selected) + 1 : items.length;
    insertPreset(presetId, index);
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    const current = drag;
    const index = dropAt?.index ?? items.length;
    setDrag(null);
    setDropAt(null);
    if (!current) return;
    if (current.kind === "preset") insertPreset(current.id, index);
    else moveTo(current.id, index);
  }

  function handleBlockDragOver(event: DragEvent<HTMLDivElement>, index: number, blockId: string) {
    if (!drag) return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = drag.kind === "preset" ? "copy" : "move";
    const rect = event.currentTarget.getBoundingClientRect();
    const canvasWidth = canvasRef.current?.getBoundingClientRect().width ?? rect.width;
    // Blok yang berjajar ke samping disisipi kiri/kanan; blok selebar kanvas disisipi atas/bawah.
    const horizontal = rect.width < canvasWidth * 0.8;
    const after = horizontal ? event.clientX > rect.left + rect.width / 2 : event.clientY > rect.top + rect.height / 2;
    const target = { index: index + (after ? 1 : 0), blockId, side: after ? "after" : "before", horizontal } as const;
    if (dropAt?.index !== target.index || dropAt.blockId !== blockId || dropAt.side !== target.side) setDropAt(target);
  }

  return (
    <>
      <div className="flex flex-col gap-4 rounded-xl border border-[#bfc9c1] bg-white p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1fr_auto]">
          <label className="flex flex-col gap-1.5">
            <span className={labelClassName}>Judul halaman (untuk panel admin)</span>
            <input value={judul} onChange={(event) => setJudul(event.target.value)} className={inputClassName} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={labelClassName}>Alamat halaman</span>
            <input value={path} onChange={(event) => setPath(event.target.value)} className={`${inputClassName} font-mono`} />
          </label>
          <div className="flex items-end gap-2">
            <button
              type="button"
              disabled={!dirtyMeta || pending}
              onClick={() => run(() => updatePage(page.id, judul, path), "Info halaman disimpan")}
              className="flex items-center gap-2 rounded-lg bg-[#003421] px-4 py-2 font-inter text-sm font-semibold text-white hover:bg-[#004d33] disabled:opacity-40"
            >
              <SaveIcon className="size-4" />
              Simpan
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eceeef] pt-4">
          <Link href="/superadmin/halaman" className="flex items-center gap-1 font-inter text-sm text-[#404943] hover:text-[#191c1d]">
            <ChevronLeftIcon className="size-4" />
            Semua halaman
          </Link>
          <div className="flex flex-wrap gap-2">
            <Link
              href={page.path}
              target="_blank"
              className="rounded-lg border border-[#d1d5db] px-4 py-2 font-inter text-sm text-[#191c1d] hover:bg-[#f9fafb]"
            >
              Buka halaman ↗
            </Link>
            <button
              type="button"
              onClick={() => setConfirmDelete("page")}
              className="rounded-lg border border-[#fecaca] px-4 py-2 font-inter text-sm text-[#b91c1c] hover:bg-[#fef2f2]"
            >
              Hapus halaman
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#bfc9c1]">
        <div className="flex gap-2" role="tablist">
          {(["susun", "pratinjau"] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={tab === value}
              onClick={() => setTab(value)}
              className={`-mb-px border-b-2 px-4 py-2.5 font-inter text-sm font-semibold ${
                tab === value ? "border-[#005032] text-[#005032]" : "border-transparent text-[#6b7280] hover:text-[#191c1d]"
              }`}
            >
              {value === "susun" ? `Susun Halaman (${items.length} blok)` : "Pratinjau"}
            </button>
          ))}
        </div>
        <span aria-live="polite" className="pb-2.5 font-inter text-xs text-[#6b7280]">
          {pending ? "Menyimpan..." : "Semua perubahan tersimpan otomatis"}
        </span>
      </div>

      {tab === "susun" ? (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[282px_minmax(0,1fr)]">
          <aside className="flex flex-col gap-4 rounded-xl border border-[#bfc9c1] bg-white p-4 lg:sticky lg:top-4">
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#f2f4f5] p-1" role="tablist">
              {(
                [
                  ["blok", "Blok", GridIcon],
                  ["folder", "Dari Folder", FolderIcon],
                  ["tampilan", "Tampilan", PaletteIcon],
                ] as const
              ).map(([value, label, Icon]) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={panel === value}
                  disabled={value === "tampilan" && !selected}
                  onClick={() => setPanel(value)}
                  className={`flex items-center justify-center gap-1 rounded-md px-1.5 py-1.5 font-inter text-xs font-semibold disabled:text-[#9ca3af] ${
                    panel === value ? "bg-white text-[#003421] shadow-sm" : "text-[#404943] hover:text-[#191c1d]"
                  }`}
                >
                  <Icon className="size-4" />
                  {label}
                </button>
              ))}
            </div>

            {panel === "tampilan" && selected ? (
              <TampilanPanel block={selected} onPatch={(patch) => patchBlock(selected.id, patch)} onEdit={() => setEditingId(selected.id)} />
            ) : panel === "folder" ? (
              <>
                <p className="font-inter text-xs leading-5 text-[#404943]">
                  Grafik & Kartu Angka dari <strong className="text-[#191c1d]">Pembuat Grafik</strong>. Seret ke halaman, atau klik untuk menambahkannya
                  {selected ? " setelah blok terpilih." : " di bagian akhir."}
                </p>
                <FolderGrafikPalette
                  charts={grafikTersimpan}
                  folders={context.folders}
                  onPick={pickPreset}
                  onDragStart={(id) => setDrag({ kind: "preset", id })}
                  onDragEnd={() => {
                    setDrag(null);
                    setDropAt(null);
                  }}
                />
              </>
            ) : (
              <>
                <p className="font-inter text-xs leading-5 text-[#404943]">
                  <strong className="text-[#191c1d]">Seret</strong> blok ke halaman di kanan, atau klik untuk menambahkannya
                  {selected ? " setelah blok terpilih." : " di bagian akhir."}
                </p>
                <BlockPalette
                  onPick={pickPreset}
                  onDragStart={(id) => setDrag({ kind: "preset", id })}
                  onDragEnd={() => {
                    setDrag(null);
                    setDropAt(null);
                  }}
                />
              </>
            )}
          </aside>

          <div
            ref={canvasRef}
            onClick={() => select(null)}
            onDragOver={(event) => {
              if (!drag) return;
              event.preventDefault();
              if (!dropAt) setDropAt({ index: items.length, blockId: null, side: "after", horizontal: false });
            }}
            onDrop={handleDrop}
            className={`@container min-h-[70vh] rounded-xl border-2 border-dashed p-5 transition-colors ${
              drag ? "border-[#005032] bg-[#eef6f1]" : "border-[#cfd8d2] bg-[#f7f9f8]"
            }`}
          >
            {items.length === 0 ? (
              <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-white text-[#005032] shadow-sm">
                  <GridIcon className="size-7" />
                </span>
                <p className="font-inter text-base font-semibold text-[#191c1d]">Halaman masih kosong</p>
                <p className="max-w-sm font-inter text-sm text-[#6b7280]">Seret blok dari galeri di kiri lalu lepaskan di sini.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 items-start gap-6 @3xl:grid-cols-12">
                {items.map((block, index) => {
                  const isSelected = block.id === selectedId;
                  const isTemp = block.id.startsWith("baru-");
                  const indicator = dropAt?.blockId === block.id ? INDICATOR_CLASS[dropAt.side][dropAt.horizontal ? "horizontal" : "vertical"] : null;
                  return (
                    <div
                      key={block.id}
                      draggable={!isTemp}
                      onDragStart={(event) => {
                        event.dataTransfer.setData("text/plain", block.id);
                        event.dataTransfer.effectAllowed = "move";
                        setDrag({ kind: "block", id: block.id });
                      }}
                      onDragEnd={() => {
                        setDrag(null);
                        setDropAt(null);
                      }}
                      onDragOver={(event) => handleBlockDragOver(event, index, block.id)}
                      onDrop={handleDrop}
                      onClick={(event) => {
                        event.stopPropagation();
                        if (!isTemp) select(block.id);
                      }}
                      onDoubleClick={() => !isTemp && setEditingId(block.id)}
                      className={`group relative min-w-0 ${LEBAR_KANVAS[block.lebar]} ${block.lebar === "penuh" ? "" : "self-stretch"} ${
                        isTemp ? "animate-pulse" : "cursor-grab active:cursor-grabbing"
                      }`}
                    >
                      <div
                        className={`h-full rounded-xl ring-offset-4 ring-offset-[#f7f9f8] transition ${
                          isSelected ? "ring-2 ring-[#005032]" : "group-hover:ring-2 group-hover:ring-[#82d8a8]"
                        } ${drag?.kind === "block" && drag.id === block.id ? "opacity-40" : ""}`}
                      >
                        <InertBlock block={block} data={data} />
                      </div>

                      {indicator ? <span className={`pointer-events-none absolute z-10 rounded-full bg-[#005032] ${indicator}`} /> : null}

                      {!isTemp ? (
                        <div
                          className={`absolute -top-3 right-3 z-20 flex items-center gap-0.5 rounded-lg bg-[#003421] p-0.5 text-white shadow-lg transition ${
                            isSelected ? "opacity-100" : "pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100"
                          }`}
                        >
                          <span className="px-2 font-inter text-[11px] font-semibold">{BLOCK_INFO[block.tipe].label}</span>
                          <button type="button" aria-label="Naikkan blok" disabled={index === 0 || pending} onClick={() => moveTo(block.id, index - 1)} className="rounded px-1.5 py-1 text-xs hover:bg-white/15 disabled:opacity-30">
                            ↑
                          </button>
                          <button type="button" aria-label="Turunkan blok" disabled={index === items.length - 1 || pending} onClick={() => moveTo(block.id, index + 2)} className="rounded px-1.5 py-1 text-xs hover:bg-white/15 disabled:opacity-30">
                            ↓
                          </button>
                          <button type="button" aria-label="Edit isi blok" title="Edit isi" onClick={() => setEditingId(block.id)} className="rounded p-1.5 hover:bg-white/15">
                            <PencilIcon className="size-3.5" />
                          </button>
                          <button type="button" title="Duplikat" disabled={pending} onClick={() => run(() => duplicateBlock(block.id), "Blok diduplikat")} className="rounded px-1.5 py-1 font-inter text-[11px] font-semibold hover:bg-white/15">
                            Duplikat
                          </button>
                          <button type="button" aria-label="Hapus blok" onClick={() => setConfirmDelete(block.id)} className="rounded p-1.5 hover:bg-[#dc2626]">
                            <TrashIcon className="size-3.5" />
                          </button>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}

            {drag && items.length > 0 ? (
              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  if (dropAt?.blockId !== null || dropAt?.index !== items.length) setDropAt({ index: items.length, blockId: null, side: "after", horizontal: false });
                }}
                onDrop={handleDrop}
                className={`mt-6 rounded-xl border-2 border-dashed py-6 text-center font-inter text-sm font-semibold ${
                  dropAt?.blockId === null ? "border-[#005032] bg-white text-[#005032]" : "border-[#cfd8d2] text-[#6b7280]"
                }`}
              >
                Lepas di sini untuk menaruh di bagian akhir
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#bfc9c1] bg-white">
          <iframe key={previewKey} src={page.path} title={`Pratinjau ${page.judul}`} className="h-[80vh] w-full" />
        </div>
      )}

      {editing ? (
        <BlockEditorModal
          key={editing.id}
          block={editing}
          data={data}
          context={context}
          onClose={() => setEditingId(null)}
          onSaved={() => {
            setEditingId(null);
            router.refresh();
            setPreviewKey((key) => key + 1);
            notify("Blok disimpan");
          }}
        />
      ) : null}

      <Modal open={confirmDelete !== null} onClose={() => setConfirmDelete(null)} labelledBy="hapus-konfirmasi-title" maxWidthClassName="max-w-[420px]">
        <div className="flex flex-col gap-3 px-7 py-6">
          <h2 id="hapus-konfirmasi-title" className="font-inter text-lg font-bold text-[#191c1d]">
            {confirmDelete === "page" ? `Hapus halaman "${page.judul}"?` : "Hapus blok ini?"}
          </h2>
          <p className="font-inter text-sm text-[#404943]">
            {confirmDelete === "page"
              ? "Semua blok di halaman ini ikut terhapus. Menu yang mengarah ke alamat ini akan menampilkan halaman tidak ditemukan."
              : "Isi blok akan hilang. Tindakan ini tidak bisa dibatalkan."}
          </p>
        </div>
        <div className="flex justify-end gap-3 border-t border-[#e5e7eb] bg-[#f9fafb] px-7 py-4">
          <button type="button" onClick={() => setConfirmDelete(null)} className="rounded-lg border border-[#d1d5db] bg-white px-4 py-2 font-inter text-sm font-medium text-[#191c1d] hover:bg-[#f3f4f6]">
            Batal
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              const target = confirmDelete;
              setConfirmDelete(null);
              if (target === "page") {
                startTransition(async () => {
                  await deletePage(page.id);
                  router.push("/superadmin/halaman");
                  router.refresh();
                });
              } else if (target) {
                if (target === selectedId) select(null);
                setItems((current) => current.filter((block) => block.id !== target));
                run(() => deleteBlock(target), "Blok dihapus");
              }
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
