import type { ChartTemplate } from "@/lib/charts/types";

// Ikon kecil per template untuk tombol pilihan di Pembuat Grafik.
export function TemplateIcon({ template, className }: { template: ChartTemplate; className?: string }) {
  const common = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className, "aria-hidden": true };
  switch (template) {
    case "BAR":
      return (
        <svg {...common}>
          <path d="M3 21h18" />
          <path d="M6 17V11M10 17V6M14 17v-8M18 17V4" />
        </svg>
      );
    case "LINE":
      return (
        <svg {...common}>
          <path d="M3 21h18" />
          <path d="m4 15 5-5 4 3 7-7" />
        </svg>
      );
    case "DONUT":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3.5" />
          <path d="M12 4v4.5M15.2 13.5l4.2 2" />
        </svg>
      );
    case "KPI":
      return (
        <svg {...common}>
          <rect width="18" height="14" x="3" y="5" rx="2" />
          <path d="M7 15V9l2 6 2-6v6M14 9h3M14 12h3M14 15h3" />
        </svg>
      );
    case "TABLE":
      return (
        <svg {...common}>
          <rect width="18" height="16" x="3" y="4" rx="2" />
          <path d="M3 10h18M3 15h18M10 4v16" />
        </svg>
      );
    case "PROGRES":
      return (
        <svg {...common}>
          <path d="M4 6h16M4 12h16M4 18h16" strokeOpacity="0.3" />
          <path d="M4 6h12M4 12h7M4 18h14" />
        </svg>
      );
    case "RINCIAN":
      return (
        <svg {...common}>
          <rect width="18" height="16" x="3" y="4" rx="2" />
          <path d="M3 9h18M3 14h18M8 9v11" />
          <path d="M11 11.5h7M11 16.5h5" strokeOpacity="0.5" />
        </svg>
      );
    case "PETA":
      return (
        <svg {...common}>
          <path d="m3 7 6-3 6 3 6-3v13l-6 3-6-3-6 3z" />
          <path d="M9 4v13M15 7v13" />
        </svg>
      );
  }
}
