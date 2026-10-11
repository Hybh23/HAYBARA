// الـlayout الأساسي لكل صفحات الإنجليزي. الهيكل نفسه (الهيدر، الفوتر...) في src/components/layout/SiteShell.tsx
// كل لغة عندها layout مستقل باش <html lang dir> يكون صحيح من أول ما الصفحة تتحمل.

import type { ReactNode } from "react";
import type { Viewport } from "next";
import "../globals.css";
import { SiteShell } from "@/components/layout/SiteShell";
import { layoutSeo } from "@/lib/page-seo";

export const metadata = layoutSeo("en");

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFAFA" },
    { media: "(prefers-color-scheme: dark)", color: "#141317" },
  ],
};

export default function Layout({ children }: { children: ReactNode }) {
  return <SiteShell lang="en">{children}</SiteShell>;
}
