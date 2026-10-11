// صفحة 404 لكل الموقع (أي رابط مش موجود، عربي أو إنجليزي).
// لازم تكون صفحة كاملة بـ<html> لأن عندنا layout لكل لغة، وما فيش layout واحد يلفها.
// الشكل نفسه في src/page-templates/NotFoundPage.tsx

import type { Metadata } from "next";
import "./globals.css";
import { alexandria, plexArabic, sora } from "./fonts";
import { themeScript } from "@/lib/dark-mode-script";
import { siteConfig } from "@/config/site";
import { NotFoundPage } from "@/page-templates/NotFoundPage";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: "404 — HYBARA",
  robots: { index: false },
};

export default function GlobalNotFound() {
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
      <body>
        <main>
          <NotFoundPage />
        </main>
      </body>
    </html>
  );
}
