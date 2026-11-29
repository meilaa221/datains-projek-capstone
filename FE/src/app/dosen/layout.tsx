import { DashboardShell } from "@/components/layout/DashboardShell";

export default function DosenLayout({ children }: LayoutProps<"/dosen">) {
  return <DashboardShell>{children}</DashboardShell>;
}
