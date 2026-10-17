// القطاعين بالإنجليزي. نفس الـslug اللي في content/ar/sectors.ts
import type { sectors as sectorsAr } from "../ar/sectors";

export const sectors: typeof sectorsAr = [
  {
    slug: "restaurants",
    title: "Restaurants & cafés",
    short: "QR menus, organized orders, and food photography that makes people hungry.",
    problems: [
      "Customers choose by the photo before the taste, and your current photos don't do the food justice",
      "Orders come through Messenger, WhatsApp, and calls, and some get lost",
      "Prices change but the paper menu doesn't",
    ],
    solution: [
      "A menu with orders that reach you on WhatsApp",
      "Real food and venue photography",
      "Organized WhatsApp Business with a catalog and ready replies",
    ],
  },
  {
    slug: "clinics",
    title: "Clinics",
    short: "Bookings and reminders, a clear presence on Maps, and ready replies.",
    problems: [
      "Phone bookings waste the time of reception staff and patients",
      "Patients look you up on Google Maps and find wrong or missing information",
      "The same questions about hours and prices come in every day",
    ],
    solution: [
      "Booking system with appointment reminders",
      "An organized presence on Google Maps",
      "Auto-replies for common questions",
    ],
  },
];
