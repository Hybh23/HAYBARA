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

  beforeAfter: {
    title: "Orders, before and after",
    lead: "This is what happens in most shops today, and this is what we sort out for you.",
    exampleBadge: "Example",
    before: {
      label: "Today",
      caption: "Four places, and one order got lost",
      messages: [
        { kind: "message", channel: "Messenger", text: "Hi, how much is the large pizza?", time: "3 hours ago" },
        { kind: "call", channel: "Missed call", text: "Twice", time: "2 hours ago" },
        { kind: "message", channel: "WhatsApp", text: "Same order as yesterday, but no onions", time: "1 hour ago" },
        { kind: "message", channel: "Instagram", text: "Do you deliver to Gargaresh?", time: "Yesterday" },
      ],
    },
    after: {
      label: "With us",
      caption: "One place, and every order is clear",
      orderTitle: "New order",
      orderNumber: "24",
      rows: [
        { label: "Name", value: "Ahmed" },
        { label: "Order", value: "2 large pizzas, no onions" },
        { label: "Delivery", value: "Gargaresh" },
        { label: "Total", value: "54 LYD" },
      ],
      status: "Arrived on WhatsApp, confirmed",
    },
  },

  note: {
    label: "HYBARA",
    text: "We treat your business like it's HYBARA. We do only what it needs, and leave the rest for later. And the most expensive isn't always the right one ;)",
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
