import type { Metadata } from "next";
import type { ComponentProps } from "react";
import { PageHero } from "@/components/layout/PageHero";
import { LogAktifitasView } from "@/components/superadmin/log-aktifitas/LogAktifitasView";
import { parseFilterLog } from "@/components/superadmin/log-aktifitas/data";
import { apiGet } from "@/lib/api";
import { halamanSuperadmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Log Aktivitas" };

type HasilLog = Pick<ComponentProps<typeof LogAktifitasView>, "rows" | "jumlah" | "statistik">;

export default async function LogAktifitasPage(props: PageProps<"/superadmin/log-aktifitas">) {
  await halamanSuperadmin();
  const filter = parseFilterLog(await props.searchParams);
  const query = new URLSearchParams({ periode: filter.periode, peran: filter.peran, status: filter.status, page: String(filter.page) });
  const { rows, jumlah, statistik } = await apiGet<HasilLog>(`/admin/log?${query}`);
  return (
    <>
      <PageHero
        eyebrow="Audit & Keamanan"
        title="Log Aktivitas"
        description="Jejak audit seluruh aktivitas panel admin: siapa mengubah apa, kapan, dan dari alamat mana."
      />
      <LogAktifitasView rows={rows} jumlah={jumlah} statistik={statistik} filter={filter} />
    </>
  );
}
