// أيقونة كل خدمة وكل قطاع. الأيقونات ما تتترجمش، فنحطوها هني مرة وحدة للغتين.
// الأسماء من lucide-react: https://lucide.dev/icons

import type { LucideIcon } from "lucide-react";
import {
  Camera,
  Monitor,
  Palette,
  Settings2,
  Stethoscope,
  TrendingUp,
  UtensilsCrossed,
} from "lucide-react";

/** المفتاح هو slug الخدمة في content/ar/services.ts */
export const serviceIcons: Record<string, LucideIcon> = {
  "digital-setup": Settings2,
  brand: Palette,
  web: Monitor,
  content: Camera,
  growth: TrendingUp,
};

/** المفتاح هو slug القطاع في content/ar/sectors.ts */
export const sectorIcons: Record<string, LucideIcon> = {
  restaurants: UtensilsCrossed,
  clinics: Stethoscope,
};
