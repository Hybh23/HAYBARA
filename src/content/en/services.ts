// الخدمات الخمس بالإنجليزي. نفس الترتيب ونفس الـslug اللي في content/ar/services.ts
import type { services as servicesAr } from "../ar/services";

export const services: typeof servicesAr = [
  {
    slug: "digital-setup",
    title: "Digital business setup",
    summary:
      "We set up WhatsApp Business, Google Maps, replies, bookings, and payments, so orders reach you organized.",
    includes: [
      "Digital audit of where your business stands today",
      "Cleaning up your social media pages",
      "Google Business and Google Maps",
      "WhatsApp Business: catalog, quick replies, automated messages",
      "Auto-replies and bots for Messenger and WhatsApp",
      "Organizing how orders come in",
      "Booking and contact forms",
      "Online payments on your website: Sadad, Edfali, and local cards",
      "Connecting store platforms like Matajer and Liysta",
      "Simple training for you and your staff",
    ],
    forWhom:
      "Any business where orders come from everywhere and get lost between messages and calls.",
    outcome:
      "Customers find you on the map, ask and get an answer, order or book and pay, and you know where every order is.",
  },
  {
    slug: "brand",
    title: "Brand identity",
    summary: "Logo, colors, fonts, and templates that make your business recognizable at a glance.",
    includes: [
      "Logo",
      "Colors and fonts",
      "Full visual identity",
      "Social media templates",
      "Menus and print",
      "Packaging (with a partner print shop)",
      "Brand guidelines",
    ],
    forWhom: "A new business that wants to start right, or an existing one whose look doesn't represent it.",
    outcome: "A consistent, clear look everywhere: your page, your menu, your box, and your posts.",
  },
  {
    slug: "web",
    title: "Websites and digital tools",
    summary: "Websites, QR menus, booking, and PWAs, built in-house without an outside developer.",
    includes: [
      "Business websites and landing pages",
      "Websites for companies, restaurants, and stores",
      "QR digital menus",
      "Booking websites",
      "Web apps and PWAs",
      "WhatsApp, form, and payment gateway integrations",
      "Domain and hosting",
      "Maintenance",
    ],
    forWhom: "A business that wants an official home online that actually works, not just a Facebook page.",
    outcome: "A fast mobile website that brings in orders and bookings, and that you can rely on.",
  },
  {
    slug: "content",
    title: "Content",
    summary: "Real photography, short videos, and copywriting, with a clear monthly plan.",
    includes: [
      "Photography of products, spaces, food, and services",
      "Short videos and Reels",
      "Website copy and product descriptions",
      "Ideas and posts",
      "Monthly content plans",
    ],
    forWhom: "A business with something worth seeing, but no time or tools to capture it properly.",
    outcome: "Pages full of real photos that sell, not borrowed images.",
  },
  {
    slug: "growth",
    title: "Growth and ads",
    summary: "Paid ads written in Libyan dialect, targeted properly, with a report every month.",
    includes: [
      "Managing Facebook, Instagram, and TikTok ads",
      "Ad design and copywriting in Libyan dialect",
      "Targeting and retargeting",
      "Monthly reports",
    ],
    forWhom: "A business ready for customers that wants to reach more people.",
    outcome: "You know what every dinar spent on ads brought back.",
    note: "The ad budget is always separate from the service fee.",
  },
];
