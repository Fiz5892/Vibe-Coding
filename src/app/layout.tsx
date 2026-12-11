import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "BelajarVibe — Belajar Konsep Software untuk Vibe Coding",
    template: "%s | BelajarVibe",
  },
  description:
    "Platform belajar online berbasis modul berbahasa Indonesia untuk memahami konsep dasar software saat membangun aplikasi bersama AI.",
  openGraph: {
    title: "BelajarVibe — Belajar Konsep Software untuk Vibe Coding",
    description:
      "Pahami konsep fundamental software bersama AI: client, server, web, API, database, alat developer, kuis, proyek akhir, dan sertifikat.",
    locale: "id_ID",
    type: "website",
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('belajarvibe-theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        {children}
      </body>
    </html>
  );
}
