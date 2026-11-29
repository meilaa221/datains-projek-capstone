import type { Metadata } from "next";
import {
  Public_Sans,
  Abhaya_Libre,
  Noto_Serif,
  Work_Sans,
  Manrope,
  Inter,
  Plus_Jakarta_Sans,
  Alan_Sans,
} from "next/font/google";
import "bootstrap-icons/font/bootstrap-icons.min.css";
import "./globals.css";

const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
});

const abhayaLibre = Abhaya_Libre({
  variable: "--font-abhaya-libre",
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

const notoSerif = Noto_Serif({
  variable: "--font-noto-serif",
  subsets: ["latin"],
});

const workSans = Work_Sans({
  variable: "--font-work-sans",
  subsets: ["latin"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
});

const alanSans = Alan_Sans({
  variable: "--font-alan-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Datains",
  description: "Dashboard akreditasi, akademik, dan sumber daya pendidikan",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${publicSans.variable} ${abhayaLibre.variable} ${notoSerif.variable} ${workSans.variable} ${manrope.variable} ${inter.variable} ${plusJakartaSans.variable} ${alanSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-[family-name:var(--font-public-sans)]">
        {children}
      </body>
    </html>
  );
}
