import type { NextConfig } from "next";

const produksi = process.env.NODE_ENV === "production";

/**
 * Content Security Policy: browser hanya menjalankan skrip & gaya dari situs sendiri, tidak mengirim data ke
 * domain lain, dan halaman tidak bisa dibingkai situs lain. Gambar boleh dari URL luar (foto dosen, blok gambar),
 * video bantuan boleh dari YouTube. 'unsafe-inline' dibutuhkan skrip hidrasi Next.js; mode pengembangan juga
 * butuh 'unsafe-eval' dan websocket untuk muat-ulang otomatis.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${produksi ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https: http:",
  "font-src 'self' data:",
  `connect-src 'self'${produksi ? "" : " ws: wss:"}`,
  "media-src 'self' blob:",
  "frame-src 'self' https://www.youtube-nocookie.com",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const headerKeamanan = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Hanya boleh dibingkai halaman sendiri (pratinjau di Penyusun Halaman); mencegah clickjacking.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // Browser hanya mematuhi HSTS bila situs dibuka lewat HTTPS; lewat HTTP header ini diabaikan.
  ...(produksi ? [{ key: "Strict-Transport-Security", value: "max-age=15552000" }] : []),
];

const nextConfig: NextConfig = {
  // Image Docker produksi memakai output "standalone" (server.js mandiri); lihat Dockerfile.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  poweredByHeader: false,
  experimental: {
    serverActions: {
      // Unggah CSV/Excel di menu Sumber Data (file maks. 10 MB + overhead multipart), diteruskan ke backend.
      bodySizeLimit: "11mb",
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: headerKeamanan },
      // Halaman panel admin berisi data internal: jangan disimpan di cache dan jangan diindeks mesin pencari.
      {
        source: "/superadmin/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};

export default nextConfig;
