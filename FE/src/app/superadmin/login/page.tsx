import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getSesi } from "@/lib/auth";
import { getPengaturan } from "@/lib/pengaturan";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Masuk Panel Admin | Datains",
  robots: { index: false, follow: false },
};

export default async function SuperadminLoginPage() {
  if (await getSesi()) redirect("/superadmin/beranda");
  // Logo & nama kampus dari Pengaturan; bila backend mati, tetap tampil dengan identitas bawaan.
  const pengaturan = await getPengaturan().catch(() => null);
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f9fafb] px-4 py-12">
      <div className="w-full max-w-[420px] rounded-2xl border border-[#bfc9c1] bg-white p-10 shadow-[0px_4px_20px_0px_rgba(0,0,0,0.05)]">
        <div className="flex flex-col items-center gap-3 pb-8 text-center">
          <div className="rounded-xl bg-[#003421] p-2">
            {pengaturan?.logo ? (
              <img src={pengaturan.logo} alt={pengaturan.namaSingkat} className="size-[72px] object-contain" />
            ) : (
              <Image src="/shared/logo.png" alt="Datains" width={72} height={72} priority />
            )}
          </div>
          <p className="font-manrope text-xs font-semibold uppercase tracking-[1.4px] text-[#446464]">{pengaturan?.namaSingkat || "Datains"} · Panel Admin</p>
          <h1 className="font-noto-serif text-2xl font-bold leading-8 text-[#191c1d]">Masuk ke Panel Admin</h1>
          <p className="font-manrope text-sm leading-5 text-[#3f4942]">Kelola sumber data, dataset, grafik, halaman dashboard, dan pengguna.</p>
        </div>

        <LoginForm />
      </div>
    </main>
  );
}
