import { Alexandria, IBM_Plex_Sans_Arabic, Sora } from "next/font/google";

export const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  weight: ["500", "700", "800"],
  display: "swap",
  variable: "--font-alexandria",
  fallback: ["Tahoma", "sans-serif"],
});

export const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-plex-arabic",
  fallback: ["Tahoma", "sans-serif"],
});

export const sora = Sora({
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  variable: "--font-sora",
  fallback: ["Tahoma", "sans-serif"],
});
