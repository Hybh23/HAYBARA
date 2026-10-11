// الباقات والاشتراكات بالإنجليزي (النصوص بس). الأسعار في src/data/prices.ts وتتشارك مع العربي.
import type {
  packages as packagesAr,
  subscriptions as subscriptionsAr,
  pricingNotes as pricingNotesAr,
} from "../ar/packages";

export const currency = "LYD";

export const packages: typeof packagesAr = [
  {
    slug: "launch",
    priceKey: "launch",
    name: "Launch",
    forWhom: "A new business, or one with no setup at all",
    includes: [
      "Simple logo and short brand identity",
      "Social media templates",
      "Landing page",
      "WhatsApp Business, Google Maps, and ready replies set up",
    ],
    duration: "2 weeks",
  },
  {
    slug: "presence",
    priceKey: "presence",
    name: "Presence",
    forWhom: "An existing business that wants to look professional",
    includes: [
      "Full brand identity",
      "Website or PWA, up to 7 pages",
      "Photo shoot",
      "First month of content",
    ],
    duration: "3–4 weeks",
    featured: true,
  },
  {
    slug: "sector",
    priceKey: "sector",
    name: "Sector package",
    forWhom: "A restaurant, clinic, or store",
    includes: [
      "Everything in Presence",
      "Sector tools: QR menu and orders, or bookings and reminders, or a store with payments",
    ],
    duration: "4–5 weeks",
  },
];

export const subscriptions: typeof subscriptionsAr = [
  {
    slug: "operate",
    priceKey: "operate",
    name: "Operate",
    includes: [
      "8 posts using your brand templates",
      "Website maintenance",
      "Monitoring auto-replies",
      "Short monthly report",
    ],
  },
  {
    slug: "grow",
    priceKey: "grow",
    name: "Grow",
    includes: [
      "12 posts",
      "Paid ads management",
      "Bot",
      "Detailed report",
    ],
    suffix: "+ ad budget",
  },
];

export const pricingNotes: typeof pricingNotesAr = [
  "50% upfront before we start, and 50% before final delivery or launch.",
  "Subscriptions have a 3-month minimum, with a discount for paying 6 or 12 months upfront.",
  "Payment: cash, bank transfer, certified cheque, or local e-wallets.",
  "Domain and hosting for client websites are a separate yearly fee.",
  "The digital audit is free for serious businesses.",
  "Special projects (web apps, systems, packaging, professional video): quoted per project.",
];
