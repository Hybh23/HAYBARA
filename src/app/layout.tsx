// الهيكل الثابت لكل صفحات الموقع: <html dir=rtl>، الخطوط، الهيدر، الفوتر، زر واتساب الثابت.
// أي حاجة تحطيها هني تظهر في كل صفحة. العنوان والوصف الافتراضي لجوجل هني كمان.

import type { Metadata, Viewport } from "next";
import "./globals.css";
import { alexandria, plexArabic, sora } from "./fonts";
import { themeScript } from "@/lib/dark-mode-script";
import { isSet, siteConfig } from "@/config/site";
import { BusinessInfoForGoogle } from "@/components/seo/BusinessInfoForGoogle";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileWhatsApp } from "@/components/layout/MobileWhatsApp";

export const metadata: Metadata = {
  metadataBase: new URL(isSet(siteConfig.url) ? siteConfig.url : "http://localhost:3000"),
  applicationName: siteConfig.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ar_LY",
    siteName: siteConfig.name,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  title: {
    default: `${siteConfig.name} — ${siteConfig.descriptor} في طرابلس`,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFAFA" },
    { media: "(prefers-color-scheme: dark)", color: "#141317" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${alexandria.variable} ${plexArabic.variable} ${sora.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-card focus:px-4 focus:py-2"
        >
          تخطّى للمحتوى
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <MobileWhatsApp />
        <BusinessInfoForGoogle />
      </body>
    </html>
  );
}
