// بيانات القطاعين: المشاكل والحلول لكل قطاع.

import type { LucideIcon } from "lucide-react";
import { Stethoscope, UtensilsCrossed } from "lucide-react";

export type Sector = {
  slug: "restaurants" | "clinics";
  href: string;
  title: string;
  icon: LucideIcon;
  short: string;
  problems: string[];
  solution: string[];
};

export const sectors: Sector[] = [
  {
    slug: "restaurants",
    href: "/sectors/restaurants/",
    title: "المطاعم والمقاهي",
    icon: UtensilsCrossed,
    short: "منيو QR، طلبات منظمة، وتصوير أكل يفتح النفس.",
    problems: [
      "الزبون يختار من الصورة قبل الطعم، والصور الحالية ما تعطيش حق الأكل",
      "الطلبات جاية من الماسنجر والواتساب والمكالمات، وفي منها يضيع",
      "المنيو الورقي يتبدل سعره وما يتبدلش هو",
    ],
    solution: [
      "باقة قطاع بمنيو QR وطلبات",
      "تصوير أكل ومكان حقيقي",
      "واتساب بيزنس منظم بكتالوج وردود جاهزة",
    ],
  },
  {
    slug: "clinics",
    href: "/sectors/clinics/",
    title: "العيادات",
    icon: Stethoscope,
    short: "حجوزات وتذكير، حضور واضح على الخرائط، وردود جاهزة.",
    problems: [
      "الحجز بالتلفون يضيع وقت السكرتارية والمرضى",
      "المريض يدور عليك في خرائط جوجل وما يلقاش معلومات صحيحة",
      "نفس الأسئلة على المواعيد والأسعار تتكرر كل يوم",
    ],
    solution: [
      "نظام حجوزات وتذكير بالمواعيد",
      "حضور منظم على خرائط جوجل",
      "ردود آلية للاستفسارات المتكررة",
    ],
  },
];
