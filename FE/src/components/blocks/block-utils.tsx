import type { CSSProperties, ComponentType } from "react";
import {
  AlertIcon,
  ArchiveIcon,
  AwardIcon,
  BanknoteIcon,
  BriefcaseIcon,
  BuildingIcon,
  CalendarIcon,
  ChartSearchIcon,
  ChartSquareIcon,
  CheckCircleIcon,
  ChecklistIcon,
  ClipboardCheckIcon,
  ClipboardClockIcon,
  ClockIcon,
  DatabaseIcon,
  DocumentIcon,
  FolderUserIcon,
  GaugeIcon,
  GlobeIcon,
  GraduationCapIcon,
  GridIcon,
  HandshakeIcon,
  IdCardIcon,
  InfoIcon,
  LaptopIcon,
  PaletteIcon,
  ShieldCheckOutlineIcon,
  ShieldIcon,
  StarIcon,
  SwapIcon,
  TrendUpIcon,
  UserCheckIcon,
  UserIcon,
  UserPlusIcon,
  UsersIcon,
  WalletIcon,
} from "@/components/shared/LineIcons";
import { namaIkonBootstrap } from "@/lib/charts/tampilan";
import { WARNA, type Ikon, type Tampilan, type Warna, type WarnaNama } from "@/lib/blocks/types";

// Ikon garis bawaan lama; nama lain dianggap ikon Bootstrap.
const ICONS: Record<string, ComponentType<{ className?: string }>> = {
  users: UsersIcon,
  "user-check": UserCheckIcon,
  "user-plus": UserPlusIcon,
  user: UserIcon,
  graduation: GraduationCapIcon,
  "id-card": IdCardIcon,
  briefcase: BriefcaseIcon,
  banknote: BanknoteIcon,
  wallet: WalletIcon,
  chart: ChartSquareIcon,
  "chart-search": ChartSearchIcon,
  "check-circle": CheckCircleIcon,
  "clipboard-check": ClipboardCheckIcon,
  "clipboard-clock": ClipboardClockIcon,
  document: DocumentIcon,
  "folder-user": FolderUserIcon,
  checklist: ChecklistIcon,
  award: AwardIcon,
  star: StarIcon,
  globe: GlobeIcon,
  swap: SwapIcon,
  handshake: HandshakeIcon,
  building: BuildingIcon,
  archive: ArchiveIcon,
  database: DatabaseIcon,
  gauge: GaugeIcon,
  clock: ClockIcon,
  calendar: CalendarIcon,
  shield: ShieldIcon,
  "shield-check": ShieldCheckOutlineIcon,
  alert: AlertIcon,
  info: InfoIcon,
  "trend-up": TrendUpIcon,
  palette: PaletteIcon,
  laptop: LaptopIcon,
  grid: GridIcon,
};

export function BlockIcon({ ikon, className }: { ikon: Ikon; className?: string }) {
  if (!ikon) return null;
  const Icon = ICONS[ikon];
  if (Icon) return <Icon className={className} />;
  const nama = namaIkonBootstrap(ikon);
  // Ikon Bootstrap berupa font: ukurannya mengikuti font-size, jadi disamakan dengan tinggi ikon garis.
  return nama ? <i className={`bi bi-${nama} inline-flex items-center justify-center leading-none ${className ?? ""}`} style={{ fontSize: "1.15em" }} aria-hidden="true" /> : null;
}

export function hex(warna: Warna | string | undefined) {
  if (typeof warna === "string" && /^#[0-9a-f]{6}$/i.test(warna)) return warna;
  return WARNA[(warna ?? "hijau") as WarnaNama] ?? WARNA.hijau;
}

/** Warna latar lembut dari warna utama (hex + alpha). */
export function tint(warna: Warna | string | undefined, alpha = 0.12) {
  const value = hex(warna).replace("#", "");
  const [r, g, b] = [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function clampPercent(value: string | number) {
  const number = typeof value === "number" ? value : Number(String(value).replace(",", "."));
  return Number.isFinite(number) ? Math.min(100, Math.max(0, number)) : null;
}

export const blockCardClassName = "blok-kotak";

/** Variabel CSS untuk `.blok-kotak` (globals.css) sesuai gaya kotak & warna yang dipilih admin. */
export function tampilanStyle({ kotak, warna }: Tampilan): CSSProperties {
  const vars: Record<string, string> = {};
  switch (kotak) {
    case "garis":
      vars["--blok-garis"] = hex(warna);
      vars["--blok-garis-tebal"] = "2px";
      break;
    case "aksen":
      vars["--blok-bayangan"] = `inset 0 4px 0 ${hex(warna)}`;
      break;
    case "lembut":
      vars["--blok-latar"] = tint(warna, 0.07);
      vars["--blok-garis"] = tint(warna, 0.3);
      break;
    case "bayangan":
      vars["--blok-garis"] = "transparent";
      vars["--blok-bayangan"] = "0 8px 24px rgba(0, 52, 33, 0.10)";
      break;
    case "tanpa":
      vars["--blok-garis"] = "transparent";
      vars["--blok-latar"] = "transparent";
      break;
  }
  return vars as CSSProperties;
}
