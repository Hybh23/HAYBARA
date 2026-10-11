// نصوص عامة للموقع بالإنجليزي. نفس شكل content/ar/site.ts
import type { site as siteAr } from "../ar/site";

export const site: typeof siteAr = {
  tagline: "A presence that looks like you",
  descriptor: "Digital creative studio",
  defaultTitle: "HYBARA — Digital creative studio in Tripoli",
  description:
    "A digital creative studio in Tripoli, Libya. We build your brand, website, and content, and set up how you take orders, bookings, and payments. Prices published upfront.",
  city: "Tripoli, Libya",

  whatsappMessage: "Hello, I'd like to know more about HYBARA's services for my business.",
  auditMessage: "Hello, I'd like to request the free digital audit for my business.",

  nav: {
    services: "Services",
    packages: "Packages & pricing",
    work: "Work",
    process: "How we work",
    about: "About",
    contact: "Contact",
  },
  sectorNav: {
    restaurants: "Restaurants & cafés",
    clinics: "Clinics",
  },

  ui: {
    skipToContent: "Skip to content",
    home: "Home",
    mainMenu: "Main menu",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    toggleTheme: "Toggle light and dark mode",
    switchLanguage: "عربي",
    switchLanguageLabel: "التحويل للعربي",
    whatsapp: "WhatsApp",
    whatsappLong: "Message us on WhatsApp",
    email: "Email",
    demoBadge: "Demo project",
    phasesOf: (done: number, total: number) => `${done} of ${total} phases`,
    workspaceCaption: "An illustrative example of following a project phase by phase in the client space.",
  },
};
