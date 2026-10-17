// المشاريع المنشورة بالإنجليزي. نفس قاعدة العربي: ما نخترعوش عملاء ولا أرقام.
// لما نزيد مشروع في content/ar/work.ts، نزيد نسخته الإنجليزية هني بنفس الـslug.
import type { work as workAr } from "../ar/work";

export const work: typeof workAr = [
  {
    slug: "wedding-demo",
    name: "Wedding invitation: Youssef & Sara",
    sector: "Occasions",
    goal: "An invitation that opens with a tap on the heart, with music, a countdown, the wedding days, the venue, and RSVP.",
    services: ["Digital invitation", "RSVP", "Each guest's name on their invitation"],
    images: [{ src: "/work/wedding-demo.webp", alt: "Youssef and Sara's invitation cover: an old door with a heart in the middle" }],
    results: [],
    demo: true,
    // الدعوة نفسها بالعربي بس، لأن الأعراس عندنا بالعربي
    link: { href: "/demo/wedding/?guest=Guest", label: "Open the invitation (Arabic)" },
  },
];
