/**
 * نصوص الصفحة الرئيسية بالإنجليزي.
 * نفس شكل content/ar/home.ts بالضبط. لو زدنا حاجة في العربي، TypeScript يطيّح البناء لين نزيدوها هني كمان.
 */
import type { home as homeAr } from "../ar/home";

export const home: typeof homeAr = {
  hero: {
    title: "A presence that fits your business",
    text: "A small studio in Tripoli. We sort out how customers reach you, order, and pay, then build the look your business deserves.",
    whatsappButton: "Message us on WhatsApp",
    auditButton: "Get your free digital audit",
  },

  note: {
    text: "We treat your business like it's part of us, a small HYBARA. We do what actually helps you and skip what doesn't matter for you right now. We pick what's right for you, not what's right for us and happens to be our most expensive package :)",
    signature: "HYBARA",
    characterAlt: "Hybara, the studio's character, holding a coffee mug with the logo",
  },

  order: {
    title: "What we do, and in what order",
    steps: [
      {
        when: "First",
        text: "Before any design: customers need to find you, ask and get an answer, then order and pay without hassle.",
        services: ["digital-setup"],
      },
      {
        when: "Then",
        text: "Once the basics work, we build you a consistent look and a proper home online.",
        services: ["brand", "web"],
      },
      {
        when: "When you're ready to grow",
        text: "Photos, posts, and ads, once you have something people should see and room for more customers.",
        services: ["content", "growth"],
      },
    ],
    link: "Details for each service",
  },

  sectors: {
    title: "Restaurants, clinics, and stores first",
    storesLink: "Run a store? Talk to us",
  },

  prices: {
    title: "Prices are written down before we start",
    text: "Packages start from {price}. You know what you get, what it costs, and when, from day one.",
    link: "See packages",
  },
};
