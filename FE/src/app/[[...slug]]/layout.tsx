import { DashboardShell } from "@/components/layout/DashboardShell";

// Rangka dashboard publik dipasang di layout agar sidebar & bilah atas tetap ada saat berpindah halaman,
// dan loading.tsx / not-found.tsx tampil di dalam rangka.
export default function DashboardLayout({ children }: LayoutProps<"/[[...slug]]">) {
  return <DashboardShell>{children}</DashboardShell>;
}
