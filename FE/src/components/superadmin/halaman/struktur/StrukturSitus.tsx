"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import { createPage, deletePage, updatePage } from "@/app/superadmin/(panel)/halaman/actions";
import { createMenuItem, deleteMenuItem, moveMenuItem, pindahIndukMenu, updateMenuItem } from "@/app/superadmin/(panel)/halaman/menu-actions";
import { EyeIcon, PlusCircleIcon } from "@/components/shared/LineIcons";
import type { MenuNode } from "@/lib/menu-shared";
import { Modal } from "../../Modal";
import { Toast, type ToastMessage } from "../../Toast";
import { BelumDiMenu } from "./BelumDiMenu";
import { BuatHalamanModal, type LetakBaru } from "./BuatHalamanModal";
import { GrupMenu, type AksiMenu, type InfoHalaman } from "./GrupMenu";
import { HapusHalamanModal, UbahHalamanModal } from "./UbahHapusHalaman";

type Hasil = { error?: string } | void;

/**
 * Menu "Halaman & Menu": halaman situs publik ditampilkan sesuai susunan sidebar-nya. Dari sini halaman dibuat,
 * diberi nama & ikon di sidebar, dipindah antar-grup, diurutkan, dan dibuka untuk diedit isinya.
 */
export function StrukturSitus({ menu, halaman }: { menu: MenuNode[]; halaman: InfoHalaman[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [buat, setBuat] = useState<{ letakAwal: string } | null>(null);
  const [galatBuat, setGalatBuat] = useState("");
  const [hapusGrup, setHapusGrup] = useState<{ id: string; label: string } | null>(null);
  const [namaGrup, setNamaGrup] = useState("");
  const [diubah, setDiubah] = useState<InfoHalaman | null>(null);
  const [galatUbah, setGalatUbah] = useState("");
  const [dihapus, setDihapus] = useState<InfoHalaman | null>(null);
  const tutupToast = useCallback(() => setToast(null), []);

  const halamanPerAlamat = new Map(halaman.map((page) => [page.path, page]));
  const dipakai = new Set(menu.flatMap((item) => [item.path, ...item.children.map((anak) => anak.path)]).filter(Boolean));
  const belumDiMenu = halaman.filter((page) => !dipakai.has(page.path));

  function jalankan(aksi: () => Promise<Hasil>, pesan?: string) {
    startTransition(async () => {
      const hasil = await aksi();
      if (hasil?.error) {
        setToast({ id: Date.now(), title: "Belum tersimpan", description: hasil.error, tone: "info" });
        return;
      }
      router.refresh();
      if (pesan) setToast({ id: Date.now(), title: pesan, description: "Sidebar situs publik sudah diperbarui.", tone: "success" });
    });
  }

  const aksi: AksiMenu = {
    pending,
    halaman: halamanPerAlamat,
    pilihanInduk: menu.map((item) => ({ id: item.id, label: item.label })),
    ubah: (id, label, ikon, path) => jalankan(() => updateMenuItem(id, label, ikon, path), "Tersimpan"),
    geser: (id, arah) => jalankan(() => moveMenuItem(id, arah)),
    pindahInduk: (id, label, parentId) =>
      jalankan(
        () => pindahIndukMenu(id, parentId),
        `“${label}” dipindah ke ${parentId ? `dalam “${menu.find((item) => item.id === parentId)?.label}”` : "menu utama"}`,
      ),
    lepas: (id, label, grup) => (grup ? setHapusGrup({ id, label }) : jalankan(() => deleteMenuItem(id), `“${label}” dilepas dari sidebar`)),
    ubahHalaman: (page) => {
      setGalatUbah("");
      setDiubah(page);
    },
    hapusHalaman: setDihapus,
    tambahHalaman: (parentId) => {
      setGalatBuat("");
      setBuat({ letakAwal: parentId });
    },
  };

  function buatHalaman(judul: string, path: string, { letak, ikon }: LetakBaru) {
    setGalatBuat("");
    startTransition(async () => {
      const halamanBaru = await createPage(judul, path);
      if ("error" in halamanBaru) {
        setGalatBuat(halamanBaru.error);
        return;
      }
      if (letak !== "tidak") {
        const menuBaru = await createMenuItem(letak === "utama" ? null : letak, judul, path);
        // Menu utama baru berikon bawaan "dashboard"; ganti bila dipilih ikon lain.
        if (letak === "utama" && menuBaru.id && ikon !== "dashboard") await updateMenuItem(menuBaru.id, judul, ikon, path);
      }
      router.push(`/superadmin/halaman/${halamanBaru.id}`);
    });
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => aksi.tambahHalaman("utama")}
          className="flex items-center gap-2 rounded-lg bg-[#003421] px-5 py-2.5 font-inter text-sm font-semibold text-white hover:bg-[#004d33]"
        >
          <PlusCircleIcon className="size-4" />
          Buat Halaman
        </button>
        <form
          className="flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!namaGrup.trim()) return;
            jalankan(() => createMenuItem(null, namaGrup.trim()), `Grup “${namaGrup.trim()}” ditambahkan`);
            setNamaGrup("");
          }}
        >
          <input
            value={namaGrup}
            onChange={(event) => setNamaGrup(event.target.value)}
            placeholder="Nama grup menu baru, mis. Kemahasiswaan"
            aria-label="Nama grup menu baru"
            className="w-[260px] rounded-lg border border-[#d1d5db] bg-white px-3 py-2 font-inter text-sm focus:border-[#005032] focus:outline-none focus:ring-2 focus:ring-[#005032]/15"
          />
          <button
            type="submit"
            disabled={pending || !namaGrup.trim()}
            className="rounded-lg border border-[#003421] px-4 py-2 font-inter text-sm font-semibold text-[#003421] hover:bg-[#f0fdf4] disabled:opacity-50"
          >
            + Tambah Grup
          </button>
        </form>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="ml-auto flex items-center gap-1.5 font-inter text-sm font-semibold text-[#005032] hover:underline"
        >
          <EyeIcon className="size-4" /> Lihat situs ↗
        </a>
      </div>

      <p className="font-inter text-sm text-[#404943]">
        Susunan di bawah sama dengan sidebar situs publik. Klik nama untuk menggantinya, pakai <b>Pindah ke</b> untuk memindahkan halaman ke grup lain, dan{" "}
        <b>↑ ↓</b> untuk mengubah urutan.
      </p>

      <div className="flex flex-col gap-3">
        {menu.map((item, index) => (
          <GrupMenu key={item.id} item={item} pertama={index === 0} terakhir={index === menu.length - 1} aksi={aksi} />
        ))}
        {menu.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#bfc9c1] bg-white px-6 py-10 text-center font-inter text-sm text-[#6b7280]">
            Sidebar masih kosong. Buat halaman pertama atau tambahkan grup menu.
          </p>
        ) : null}
      </div>

      <BelumDiMenu
        onUbah={aksi.ubahHalaman}
        onHapus={aksi.hapusHalaman}
        halaman={belumDiMenu}
        semuaAlamat={new Set(halaman.map((page) => page.path))}
        menu={menu}
        pending={pending}
        onTambah={(page, parentId) => jalankan(() => createMenuItem(parentId, page.judul, page.path), `“${page.judul}” dipasang di sidebar`)}
        onTambahSemua={(daftar) =>
          jalankan(async () => {
            // Berurutan agar urutan di sidebar sama dengan urutan daftar (IKU 1, 2, … 11).
            for (const { page, parentId } of daftar) {
              const hasil = await createMenuItem(parentId, page.judul, page.path);
              if (hasil.error) return hasil;
            }
            return {};
          }, `${daftar.length} halaman dipasang di sidebar`)
        }
      />

      <BuatHalamanModal
        open={buat !== null}
        onClose={() => setBuat(null)}
        menu={menu}
        letakAwal={buat?.letakAwal ?? "utama"}
        pending={pending}
        galat={galatBuat}
        onBuat={buatHalaman}
      />

      <Modal open={hapusGrup !== null} onClose={() => setHapusGrup(null)} labelledBy="hapus-grup-title" maxWidthClassName="max-w-[440px]">
        <div className="flex flex-col gap-3 px-7 py-6">
          <h2 id="hapus-grup-title" className="font-inter text-lg font-bold text-[#191c1d]">
            Hapus “{hapusGrup?.label}” dari sidebar?
          </h2>
          <p className="font-inter text-sm leading-6 text-[#404943]">
            Menu ini dan isinya hilang dari sidebar. <b>Halaman-halamannya tidak terhapus</b>; mereka pindah ke daftar “Belum ada di sidebar” dan bisa dipasang
            lagi.
          </p>
        </div>
        <div className="flex justify-end gap-3 border-t border-[#e5e7eb] bg-[#f9fafb] px-7 py-4">
          <button
            type="button"
            onClick={() => setHapusGrup(null)}
            className="rounded-lg border border-[#d1d5db] bg-white px-4 py-2 font-inter text-sm font-medium text-[#191c1d] hover:bg-[#f3f4f6]"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              const target = hapusGrup;
              setHapusGrup(null);
              if (target) jalankan(() => deleteMenuItem(target.id), `“${target.label}” dihapus dari sidebar`);
            }}
            className="rounded-lg bg-[#dc2626] px-4 py-2 font-inter text-sm font-semibold text-white hover:bg-[#b91c1c]"
          >
            Hapus dari sidebar
          </button>
        </div>
      </Modal>

      <UbahHalamanModal
        halaman={diubah}
        pending={pending}
        galat={galatUbah}
        onClose={() => setDiubah(null)}
        onSimpan={(judul, path) => {
          const target = diubah;
          if (!target) return;
          startTransition(async () => {
            const hasil = await updatePage(target.id, judul, path);
            if (hasil.error) {
              setGalatUbah(hasil.error);
              return;
            }
            setDiubah(null);
            router.refresh();
            setToast({ id: Date.now(), title: "Halaman diperbarui", description: `Alamatnya sekarang ${path}.`, tone: "success" });
          });
        }}
      />

      <HapusHalamanModal
        halaman={dihapus}
        onClose={() => setDihapus(null)}
        onHapus={() => {
          const target = dihapus;
          setDihapus(null);
          if (target) jalankan(() => deletePage(target.id), `Halaman “${target.judul}” dihapus`);
        }}
      />

      <Toast toast={toast} onDismiss={tutupToast} />
    </>
  );
}
