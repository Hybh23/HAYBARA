/**
 * نصوص باقي الصفحات بالإنجليزي. نفس شكل content/ar/pages.ts بالضبط.
 * meta = العنوان والوصف اللي يطلعوا في جوجل وفي معاينة الرابط.
 */
import type { pages as pagesAr } from "../ar/pages";

export const pages: typeof pagesAr = {
  services: {
    meta: {
      title: "Services",
      description:
        "Digital setup, brand identity, websites, content, and ads. What each service includes, who it's for, and the result.",
    },
    eyebrow: "Services",
    title: "Exactly what we do for you",
    lead: "Five services, ordered from what makes your business run to what makes it grow. Each one lists what it includes, who it's for, and what to expect after.",
    includesTitle: "What it includes",
    forWhomTitle: "Who it's for",
    outcomeTitle: "The result",
    packagesButton: "See packages and prices",
  },

  packages: {
    meta: {
      title: "Packages & pricing",
      description:
        "HYBARA's published prices: Safra for restaurants, Mawid for clinics, Dukkan for stores, the Dima Maak monthly package, and a full price list for every service.",
    },
    eyebrow: "Packages & pricing",
    title: "Know what you get and what it costs, from the start",
    lead: "A ready package for your sector at a lower price, or pick only the services you need from the list. These are launch prices for our first clients.",
    from: "Starting from",
    separately: "Separately: {price}",
    chooseButton: "I want this package",
    monthlyTitle: "After launch",
    monthlyLead: "We keep everything running and growing, instead of your website and pages going quiet after delivery.",
    priceListTitle: "Every service and its price",
    servicesCount: (n: number) => `${n} services`,
    priceListLead: "You can take any service on its own. Open the section you need. Not sure what you need? Start with the free audit and we'll tell you.",
    notesTitle: "Before you choose",
    whatsappMessage: (name: string) =>
      `Hello, I'd like to know more about the "${name}" package for my business.`,
  },

  sectors: {
    restaurants: {
      meta: {
        title: "Restaurants & cafés",
        description:
          "QR menus, organized orders, real food photography, and a well-run WhatsApp Business for your restaurant or café in Tripoli.",
      },
      eyebrow: "Restaurants & cafés",
      title: "People eat with their eyes first",
      lead: "Customers decide fast: they see a photo, ask a question, and order. If any of those steps breaks, they go somewhere else.",
    },
    clinics: {
      meta: {
        title: "Clinics",
        description:
          "Bookings and appointment reminders, a clear presence on Google Maps, and ready replies for your clinic.",
      },
      eyebrow: "Clinics",
      title: "An organized clinic from the first call",
      lead: "Patients want to know where you are, when you're free, and what it costs before they come. If they find the answer quickly, they book.",
    },
    problemsTitle: "What happens today",
    solutionTitle: "What we do for you",
    packageTitle: "The right package",
    packageText: "It bundles what your sector needs, for less than taking each service separately.",
    packageButton: "All packages and prices",
  },

  process: {
    meta: {
      title: "How we work",
      description:
        "Seven clear steps from the first meeting to follow-up after launch, and a private space to track your project.",
    },
    eyebrow: "How we work",
    title: "You always know where we are",
    lead: "No disappearing for weeks and then a surprise. Every phase has a date, and we don't move on until you approve.",
    workspace: {
      title: "A private space for your project",
      text: "Every client gets a shared Notion page that we keep up to date. You open it from your phone or computer and find:",
      items: [
        "The current phase",
        "What's done so far",
        "What we need from you, and when",
        "Files",
        "Notes",
        "Approvals",
      ],
    },
    rulesTitle: "Working rules",
  },

  about: {
    meta: {
      title: "About",
      description:
        "HYBARA is a digital creative studio in Tripoli. We build businesses a system that works, not just a look.",
    },
    eyebrow: "About",
    title: "We build a system that works, not just a look",
    paragraphs: [
      "We've seen many businesses with a nice logo and a tidy page, where orders still get lost in Messenger and customers ask for the price three times without an answer. Looks alone aren't enough.",
      "That's why HYBARA starts with the questions: how does a customer reach you, how do they order, and how do they pay? Then we build the brand, the website, and the content around the answer.",
      "Our founder is a developer who builds the bookings, payment integrations, and websites herself. For specialized work like photography and design, we work with independent photographers and designers we know and trust.",
    ],
    valuesTitle: "What we believe in",
    values: [
      { title: "Clarity", text: "The price, the timeline, and what you get are all in writing." },
      { title: "Real work", text: "We never show numbers or projects that didn't happen." },
      { title: "Partnership", text: "We stay with you after launch, instead of delivering and disappearing." },
    ],
  },

  work: {
    meta: {
      title: "Work",
      description: "HYBARA's real projects, with real numbers. Our first projects are being built now.",
    },
    eyebrow: "Work",
    title: "Real work, real numbers",
    lead: "Each real project here shows the problem, what we did, and the result in numbers. Demos are marked \"Demo project\", and you can try them yourself.",
  },

  contact: {
    meta: {
      title: "Contact",
      description: "Message us on WhatsApp or request your free digital audit.",
    },
    eyebrow: "Contact",
    title: "Tell us about your business",
    lead: "Write a couple of lines about your business, and we'll get back to you with a clear answer: what we can do for you and what it costs.",
    whatsappButton: "Message us on WhatsApp",
    form: {
      title: "Or fill in the form",
      note: "The form opens WhatsApp with your message already written, so you can send it with one tap.",
      name: "Name",
      phone: "Phone number",
      projectType: "Type of business",
      projectTypes: [
        "Restaurant or café",
        "Clinic",
        "Store",
        "Salon",
        "Startup",
        "Freelancer",
        "Home business",
        "Something else",
      ],
      chooseType: "Choose",
      message: "Short message",
      messagePlaceholder: "What do you want to do? What's missing today?",
      audit: "I'd like the free digital audit",
      submit: "Send on WhatsApp",
      submitEmail: "Send by email",
      greeting: "Hello,",
      auditGreeting: "Hello, I'd like the free digital audit.",
      emailSubject: "Request from the HYBARA website",
    },
    auditTitle: "Free digital audit",
    auditText:
      "We review your social media pages, how you appear on Google Maps, WhatsApp and replies, and how orders reach you. Then we send you what's missing and what to fix first. Free for serious businesses.",
    infoTitle: "Contact details",
    city: "Tripoli, Libya. We also work remotely across Libya.",
    unavailable: "Our contact details are being set up. Check back soon.",
  },

  notFound: {
    title: "This page doesn't exist",
    text: "The link may have changed, or the page isn't published yet.",
    homeButton: "Back to home",
  },
};
