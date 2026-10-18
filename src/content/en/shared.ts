/** نصوص تتكرر في أكثر من صفحة (بالإنجليزي). نفس شكل content/ar/shared.ts */
import type { shared as sharedAr } from "../ar/shared";

export const shared: typeof sharedAr = {
  workComingSoon: {
    title: "Our first projects are on the way",
    text: "We won't show you borrowed photos and call them our work. Our first projects are being built right now, and they'll show up here with real numbers as soon as they launch.",
    invite: "Want your business to be one of the first? Early clients get our full attention and launch pricing.",
    button: "Get your free digital audit",
    iconsLabel: "Projects we built",
  },

  /** الدعوة الختامية اللي في آخر كل صفحة */
  finalCta: {
    title: "Your free digital audit",
    text: "We review your business online and send you what's missing and what to fix first. If you want to work together, you have a clear starting point. If not, keep the notes and use them.",
    auditButton: "Get your free digital audit",
    whatsappButton: "Message us on WhatsApp",
    checksTitle: "What the audit covers",
    checks: [
      "Your social media pages",
      "How you show up on Google Maps",
      "WhatsApp and replies",
      "How orders and bookings reach you",
    ],
  },

  header: {
    whatsappButton: "WhatsApp",
  },

  footer: {
    siteTitle: "Site",
    sectorsTitle: "Sectors",
    contactTitle: "Contact",
    contactPage: "Contact page",
    rights: "All rights reserved.",
  },
};
