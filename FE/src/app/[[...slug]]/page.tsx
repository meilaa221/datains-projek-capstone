import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { loadPage } from "@/lib/blocks/load";
import { getPengaturan } from "@/lib/pengaturan";

// Semua halaman dashboard publik dirender dari database (disusun di panel admin › Halaman & Menu),
// jadi isinya selalu dibaca saat request agar perubahan admin langsung tampil.
export const dynamic = "force-dynamic";

function toPath(slug: string[] | undefined) {
  return `/${(slug ?? []).map((part) => decodeURIComponent(part).toLowerCase()).join("/")}`;
}

export async function generateMetadata(props: PageProps<"/[[...slug]]">): Promise<Metadata> {
  const { slug } = await props.params;
  const [page, pengaturan] = await Promise.all([loadPage(toPath(slug)).catch(() => null), getPengaturan().catch(() => null)]);
  const situs = pengaturan?.namaSingkat || "Datains";
  if (!page) return { title: `Halaman tidak ditemukan · ${situs}` };
  return {
    title: toPath(slug) === "/" ? `${situs} · Dashboard Data Kampus` : `${page.judul} · ${situs}`,
    description: `${page.judul}: dashboard data ${pengaturan?.namaUniversitas ?? "kampus"}, diperbarui otomatis dari sistem kampus.`,
  };
}

export default async function DashboardPage(props: PageProps<"/[[...slug]]">) {
  const { slug } = await props.params;
  // Tanpa loading.tsx di segmen [[...slug]], Next.js menunggu loadPage selesai sebelum mengirim header status,
  // sehingga pemanggilan notFound() mengembalikan HTTP 404 asli (bukan Soft 404 HTTP 200).
  const page = await loadPage(toPath(slug));
  if (!page) notFound();

  return <BlockRenderer page={page} />;
}
