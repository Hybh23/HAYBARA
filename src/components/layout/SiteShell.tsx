// الهيكل المشترك لكل صفحة في اللغتين: <html> بالاتجاه الصحيح، الخطوط، الهيدر، الفوتر، وزر واتساب الثابت.
// يستعمله src/app/(ar)/layout.tsx للعربي و src/app/en/layout.tsx للإنجليزي.

import type { ReactNode } from "react";
import { alexandria, plexArabic, sora } from "@/app/fonts";
import { themeScript } from "@/lib/dark-mode-script";
import { getContent } from "@/content";
import { dirOf, type Lang } from "@/lib/i18n";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { MobileWhatsApp } from "./MobileWhatsApp";
import { BusinessInfoForGoogle } from "@/components/seo/BusinessInfoForGoogle";

export function SiteShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  const { site } = getContent(lang);
  return (
    <html
      lang={lang}
      dir={dirOf(lang)}
      suppressHydrationWarning
      className={`${alexandria.variable} ${plexArabic.variable} ${sora.variable}`}
    >
      {/* <head> عادي صحيح هني (App Router). القاعدة هذي متاع Pages Router القديم وتطلع غلط لأن الملف مش اسمه layout. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-card focus:px-4 focus:py-2"
        >
          {site.ui.skipToContent}
        </a>
        <Header lang={lang} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer lang={lang} />
        <MobileWhatsApp lang={lang} />
        <BusinessInfoForGoogle lang={lang} />
      </body>
    </html>
  );
}
