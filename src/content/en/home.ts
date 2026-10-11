/**
 * نصوص الصفحة الرئيسية بالإنجليزي.
 * نفس شكل content/ar/home.ts بالضبط. لو زدت حاجة في العربي، TypeScript يطيّح البناء لين نزيدها هني كمان.
 */
import type { home as homeAr } from "../ar/home";

export const home: typeof homeAr = {
  hero: {
    badge: "Digital creative studio — Tripoli",
    title: "A digital presence that fits your business",
    text: "Brand, website, and content. On top of that, we set up how you work with customers: orders, replies, bookings, and payments. With prices you know from day one.",
    whatsappButton: "Message us on WhatsApp",
    auditButton: "Get your free digital audit",
    note: "The audit is free: we look at where you stand online and tell you what's missing. No strings attached.",
  },

  /** الكارت التوضيحي جنب العنوان (مثال، مش عميل حقيقي) */
  workspacePreview: {
    label: "Project space",
    projectName: "Seafood restaurant",
    exampleBadge: "Example",
    progressLabel: "Progress",
    phases: [
      { name: "Audit & agreement", state: "done" },
      { name: "Brand identity", state: "done" },
      { name: "Website & menu", state: "review" },
      { name: "WhatsApp & Maps", state: "todo" },
      { name: "Launch", state: "todo" },
    ],
    reviewLabel: "Waiting for your approval",
    footerText: "Menu draft is ready for review",
    approveButton: "Approve",
  },

  why: {
    eyebrow: "Why HYBARA",
    title: "Looking good alone doesn't bring customers",
    lead: "We build a look that suits your business, and a system that makes it easy for customers to reach you, order, and pay.",
    items: [
      {
        title: "We set things up and run them, not just design",
        text: "Most studios hand you a logo and leave. We also set up how orders reach you, how you reply, how you take bookings, and how customers pay you.",
      },
      {
        title: "Follow your project step by step",
        text: "You get a private space showing where we are, what we need from you, and your files. We don't move to the next step until you approve.",
      },
      {
        title: "Prices published upfront",
        text: "Our packages and prices are right here on the site. You know what you get and what it costs before you even talk to us.",
      },
    ],
  },

  services: {
    eyebrow: "Services",
    title: "Five services, starting with what makes your business run",
    lead: "Take a single service, or a package that bundles what you need.",
    featuredBadge: "What sets us apart",
    featuredLink: "See everything it includes",
    button: "See packages and prices",
  },

  sectors: {
    eyebrow: "Sectors",
    title: "Starting with restaurants, clinics, and stores",
    lead: "We know their problems well and have solutions ready. Every other kind of business is welcome too.",
    link: "What we do for you",
  },

  work: {
    eyebrow: "Work",
    title: "Real work, real numbers",
    button: "All work",
  },

  process: {
    eyebrow: "How we work",
    title: "Seven steps, with you in every one",
    button: "How we work, in detail",
  },
};
