"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { buatFolder, hapusFolder, pindahGrafik, salinGrafik, ubahNamaFolder, type HasilFolder } from "@/app/superadmin/(panel)/grafik/actions";
import { PlusCircleIcon } from "@/components/shared/LineIcons";
import type { RenderedChart } from "@/lib/charts/queries";
import { Toast, type ToastMessage } from "../Toast";
import { ChartListCard } from "./ChartListCard";
import { sedangMengetik } from "@/lib/teks";

type GrafikTersimpan = RenderedChart & { datasetNama: string; folderId: string | null };
/** "semua" = semua grafik, "tanpa" = grafik tanpa folder, selain itu id folder. */
type Pilihan = "semua" | "tanpa" | string;

const inputClassName =
  "w-full rounded-lg border border-[#d1d5db] bg-white px-3 py-2 font-inter text-sm text-[#191c1d] focus:border-[#005032] focus:outline-none focus:ring-2 focus:ring-[#005032]/15";
const tombolKecil =
  "flex items-center gap-1.5 rounded-lg border border-[#d1d5db] bg-white px-3 py-1.5 font-inter text-xs font-semibold text-[#191c1d] hover:bg-[#f3f4f6] disabled:opacity-40";


/**
 * Daftar grafik tersimpan dengan folder: pilih folder lewat dropdown; pindahkan grafik dengan
 * Salin/Potong/Tempel (juga Ctrl+C / Ctrl+X / Ctrl+V) atau "Pindahkan ke…".
 */
export function GrafikManager({
  charts,
  folders,
  pagesByChart,
  folderAwal,
}: {
  charts: GrafikTersimpan[];
  folders: { id: string; nama: string }[];
  pagesByChart: Record<string, { judul: string; path: string }[]>;
  folderAwal: Pilihan;
}) {
  const router = useRouter();
  const [aktif, setAktif] = useState<Pilihan>(folders.some((folder) => folder.id === folderAwal) || folderAwal === "tanpa" ? folderAwal : "semua");
  const [dipilih, setDipilih] = useState<Set<string>>(new Set());
  const [papan, setPapan] = useState<{ mode: "salin" | "potong"; ids: string[] } | null>(null);
  const [folderBaru, setFolderBaru] = useState<string | null>(null);
  const [ubahNama, setUbahNama] = useState<{ id: string; nama: string } | null>(null);
  const [konfirmasiHapus, setKonfirmasiHapus] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [pending, startTransition] = useTransition();
  const dismissToast = useCallback(() => setToast(null), []);

  const namaFolder = useMemo(() => new Map(folders.map((folder) => [folder.id, folder.nama])), [folders]);
  const tampil = charts.filter((chart) => (aktif === "semua" ? true : aktif === "tanpa" ? !chart.folderId : chart.folderId === aktif));
  const jumlah = (pilihan: Pilihan) => charts.filter((chart) => (pilihan === "tanpa" ? !chart.folderId : chart.folderId === pilihan)).length;
  // Tempel/Buat grafik di "Semua grafik" masuk ke Tanpa folder.
  const folderTujuan = aktif === "semua" || aktif === "tanpa" ? null : aktif;
  const labelPilihan = (pilihan: Pilihan) => (pilihan === "semua" ? "Semua grafik" : pilihan === "tanpa" ? "Tanpa folder" : (namaFolder.get(pilihan) ?? "Folder"));

  function pilihFolder(pilihan: Pilihan) {
    setAktif(pilihan);
    setDipilih(new Set());
    // Folder yang dibuka disimpan di alamat halaman agar tetap terbuka setelah kembali dari Edit Grafik.
    const url = new URL(window.location.href);
    if (pilihan === "semua") url.searchParams.delete("folder");
    else url.searchParams.set("folder", pilihan);
    window.history.replaceState(null, "", url);
  }

  function jalankan(aksi: () => Promise<HasilFolder>, judul: string, setelah?: () => void) {
    startTransition(async () => {
      const hasil = await aksi();
      if ("error" in hasil) {
        setToast({ id: Date.now(), title: "Gagal", description: hasil.error, tone: "error" });
        return;
      }
      setToast({ id: Date.now(), title: judul, description: hasil.pesan, tone: "success" });
      setelah?.();
      router.refresh();
    });
  }

  function kirimKe(tujuan: Pilihan, ids: string[], mode: "salin" | "pindah") {
    const folderId = tujuan === "semua" || tujuan === "tanpa" ? null : tujuan;
    jalankan(
      () => (mode === "salin" ? salinGrafik(ids, folderId) : pindahGrafik(ids, folderId)),
      mode === "salin" ? `Disalin ke ${labelPilihan(tujuan === "semua" ? "tanpa" : tujuan)}` : `Dipindah ke ${labelPilihan(tujuan === "semua" ? "tanpa" : tujuan)}`,
      () => setDipilih(new Set()),
    );
  }

  function salinAtauPotong(mode: "salin" | "potong") {
    if (!dipilih.size) return;
    setPapan({ mode, ids: [...dipilih] });
    setToast({
      id: Date.now(),
      title: mode === "salin" ? "Disalin" : "Dipotong",
      description: `${dipilih.size} grafik siap ditempel. Buka folder tujuan lalu klik Tempel (Ctrl+V).`,
      tone: "info",
    });
  }

  function tempel() {
    if (!papan) return;
    const ids = papan.ids.filter((id) => charts.some((chart) => chart.id === id));
    if (!ids.length) return setPapan(null);
    kirimKe(aktif, ids, papan.mode === "salin" ? "salin" : "pindah");
    // Hasil potong hanya bisa ditempel sekali; hasil salin bisa ditempel berkali-kali.
    if (papan.mode === "potong") setPapan(null);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || sedangMengetik(event.target) || window.getSelection()?.toString()) return;
      const key = event.key.toLowerCase();
      if (key === "c" && dipilih.size) salinAtauPotong("salin");
      else if (key === "x" && dipilih.size) salinAtauPotong("potong");
      else if (key === "v" && papan) tempel();
      else if (key === "a" && tampil.length) setDipilih(new Set(tampil.map((chart) => chart.id)));
      else return;
      event.preventDefault();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const folderAktif = aktif !== "semua" && aktif !== "tanpa" ? aktif : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 rounded-xl border border-[#bfc9c1] bg-white p-3">
        {ubahNama ? (
          <form
            className="flex flex-wrap items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              jalankan(() => ubahNamaFolder(ubahNama.id, ubahNama.nama), "Folder diganti nama", () => setUbahNama(null));
            }}
          >
            <input
              autoFocus
              value={ubahNama.nama}
              maxLength={80}
              aria-label="Nama folder"
              onChange={(event) => setUbahNama({ id: ubahNama.id, nama: event.target.value })}
              onKeyDown={(event) => event.key === "Escape" && setUbahNama(null)}
              className={`${inputClassName} sm:max-w-xs`}
            />
            <button type="submit" disabled={pending || !ubahNama.nama.trim()} className="rounded-lg bg-[#003421] px-3 py-2 font-inter text-xs font-semibold text-white disabled:opacity-50">
              Simpan
            </button>
            <button type="button" onClick={() => setUbahNama(null)} className="px-2 font-inter text-xs font-medium text-[#404943] hover:underline">
              Batal
            </button>
          </form>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="pilih-folder" className="font-inter text-xs font-bold uppercase tracking-[0.6px] text-[#404943]">
              Folder
            </label>
            <select id="pilih-folder" value={aktif} onChange={(event) => pilihFolder(event.target.value)} className={`${inputClassName} sm:max-w-xs`}>
              <option value="semua">Semua grafik ({charts.length})</option>
              <option value="tanpa">Tanpa folder ({jumlah("tanpa")})</option>
              {folders.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.nama} ({jumlah(folder.id)})
                </option>
              ))}
            </select>
            {folderAktif ? (
              <>
                <button type="button" title="Ganti nama folder" aria-label="Ganti nama folder" onClick={() => setUbahNama({ id: folderAktif, nama: labelPilihan(folderAktif) })} className={tombolKecil}>
                  <i className="bi bi-pencil" aria-hidden="true" />
                </button>
                <button type="button" title="Hapus folder" aria-label="Hapus folder" onClick={() => setKonfirmasiHapus(folderAktif)} className={`${tombolKecil} hover:text-[#dc2626]`}>
                  <i className="bi bi-trash" aria-hidden="true" />
                </button>
              </>
            ) : null}
            {folderBaru === null ? (
              <button type="button" onClick={() => setFolderBaru("")} className={tombolKecil}>
                <i className="bi bi-folder-plus" aria-hidden="true" /> Folder baru
              </button>
            ) : (
              <form
                className="flex flex-wrap items-center gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  jalankan(() => buatFolder(folderBaru), "Folder dibuat", () => setFolderBaru(null));
                }}
              >
                <input
                  autoFocus
                  value={folderBaru}
                  maxLength={80}
                  placeholder="Mis. Dashboard Utama"
                  aria-label="Nama folder baru"
                  onChange={(event) => setFolderBaru(event.target.value)}
                  onKeyDown={(event) => event.key === "Escape" && setFolderBaru(null)}
                  className={`${inputClassName} sm:w-56`}
                />
                <button type="submit" disabled={pending || !folderBaru.trim()} className="rounded-lg bg-[#003421] px-3 py-2 font-inter text-xs font-semibold text-white disabled:opacity-50">
                  Buat
                </button>
                <button type="button" onClick={() => setFolderBaru(null)} className="px-2 font-inter text-xs font-medium text-[#404943] hover:underline">
                  Batal
                </button>
              </form>
            )}
          </div>
        )}
        {konfirmasiHapus ? (
          <div className="flex flex-col gap-2 rounded-lg border border-[#fecaca] bg-[#fef2f2] p-3 font-inter text-xs text-[#7f1d1d]">
            Hapus folder “{labelPilihan(konfirmasiHapus)}”? {jumlah(konfirmasiHapus) ? `${jumlah(konfirmasiHapus)} grafik di dalamnya tidak ikut terhapus, tetapi pindah ke Tanpa folder.` : "Folder ini kosong."}
            <span className="flex gap-2">
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  jalankan(() => hapusFolder(konfirmasiHapus), "Folder dihapus", () => {
                    if (aktif === konfirmasiHapus) pilihFolder("semua");
                    setKonfirmasiHapus(null);
                  })
                }
                className="rounded-md bg-[#dc2626] px-3 py-1.5 font-semibold text-white disabled:opacity-60"
              >
                Hapus
              </button>
              <button type="button" onClick={() => setKonfirmasiHapus(null)} className="px-2 py-1.5 font-medium text-[#404943] hover:underline">
                Batal
              </button>
            </span>
          </div>
        ) : null}
      </div>

      <section className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-inter text-lg font-bold text-[#191c1d]">{labelPilihan(aktif)}</h2>
            <p className="font-inter text-sm text-[#404943]">{tampil.length} grafik</p>
          </div>
          <Link
            href={folderTujuan ? `/superadmin/grafik/baru?folder=${folderTujuan}` : "/superadmin/grafik/baru"}
            className="flex items-center gap-2 rounded-lg bg-[#003421] px-6 py-3 font-inter text-sm font-semibold text-white hover:bg-[#004d33]"
          >
            <PlusCircleIcon className="size-5" />
            Buat Grafik Baru
          </Link>
        </div>

        {/* Bilah aksi: muncul saat ada grafik dipilih atau ada isi papan salin. */}
        {dipilih.size || papan ? (
          <div className="sticky top-2 z-10 flex flex-wrap items-center gap-2 rounded-xl border border-[#bfc9c1] bg-white/95 px-4 py-2.5 shadow-sm backdrop-blur">
            {dipilih.size ? <span className="font-inter text-sm font-semibold text-[#003421]">{dipilih.size} dipilih</span> : null}
            <button type="button" disabled={!dipilih.size} onClick={() => salinAtauPotong("salin")} title="Ctrl+C" className={tombolKecil}>
              <i className="bi bi-copy" aria-hidden="true" /> Salin
            </button>
            <button type="button" disabled={!dipilih.size} onClick={() => salinAtauPotong("potong")} title="Ctrl+X" className={tombolKecil}>
              <i className="bi bi-scissors" aria-hidden="true" /> Potong
            </button>
            <button type="button" disabled={!papan || pending} onClick={tempel} title="Ctrl+V" className={tombolKecil}>
              <i className="bi bi-clipboard-check" aria-hidden="true" /> Tempel {papan ? `(${papan.ids.length})` : ""} di sini
            </button>
            {dipilih.size ? (
              <select
                value=""
                aria-label="Pindahkan ke folder"
                onChange={(event) => event.target.value && kirimKe(event.target.value, [...dipilih], "pindah")}
                className="rounded-lg border border-[#d1d5db] bg-white px-2 py-1.5 font-inter text-xs font-semibold text-[#191c1d]"
              >
                <option value="">Pindahkan ke…</option>
                <option value="tanpa">Tanpa folder</option>
                {folders.map((folder) => (
                  <option key={folder.id} value={folder.id}>
                    {folder.nama}
                  </option>
                ))}
              </select>
            ) : null}
            <span className="ml-auto flex gap-3 font-inter text-xs">
              {tampil.length && dipilih.size < tampil.length ? (
                <button type="button" onClick={() => setDipilih(new Set(tampil.map((chart) => chart.id)))} className="font-semibold text-[#005032] hover:underline">
                  Pilih semua
                </button>
              ) : null}
              {dipilih.size ? (
                <button type="button" onClick={() => setDipilih(new Set())} className="font-medium text-[#404943] hover:underline">
                  Batal pilih
                </button>
              ) : null}
              {papan ? (
                <button type="button" onClick={() => setPapan(null)} className="font-medium text-[#404943] hover:underline">
                  Kosongkan papan
                </button>
              ) : null}
            </span>
          </div>
        ) : null}

        {tampil.length ? (
          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
            {tampil.map((chart) => (
              <div key={chart.id} className={papan?.mode === "potong" && papan.ids.includes(chart.id) ? "opacity-50" : undefined}>
                <ChartListCard
                  chart={chart}
                  datasetNama={chart.datasetNama}
                  pages={pagesByChart[chart.id] ?? []}
                  folderNama={aktif === "semua" && chart.folderId ? namaFolder.get(chart.folderId) : undefined}
                  dipilih={dipilih.has(chart.id)}
                  onPilih={(nilai) =>
                    setDipilih((current) => {
                      const next = new Set(current);
                      if (nilai) next.add(chart.id);
                      else next.delete(chart.id);
                      return next;
                    })
                  }
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#bfc9c1] bg-white px-6 py-16 text-center">
            <p className="font-inter text-base font-semibold text-[#191c1d]">{charts.length ? "Folder ini masih kosong" : "Belum ada grafik"}</p>
            <p className="font-inter text-sm text-[#404943]">
              {charts.length ? "Tempel hasil salinan atau buat grafik baru." : "Mulai dengan menekan tombol “Buat Grafik Baru”."}
            </p>
          </div>
        )}
      </section>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
