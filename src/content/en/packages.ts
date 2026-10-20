// الباقات وقائمة الأسعار بالإنجليزي (النصوص بس). الأسعار في src/data/prices.ts وتتشارك مع العربي.
// الأنواع ماخوذة من الملف العربي، فلو نسينا خدمة أو مفتاح هني، الـbuild يطيح ويقولنا.
import type {
  packages as packagesAr,
  monthlyPackage as monthlyPackageAr,
  priceGroups as priceGroupsAr,
  pricingNotes as pricingNotesAr,
} from "../ar/packages";

export const currency = "LYD";

// أسماء الباقات تقعد بالليبي (بحروف لاتينية)، لأنها أسماء علامة مش كلمات نترجموها
export const packages: typeof packagesAr = [
  {
    slug: "safra",
    priceKey: "safra",
    name: "Safra",
    forWhom: "For restaurants and cafés",
    items: ["orderMenu", "googleBusiness", "whatsappBusiness", "socialTemplates", "reviewCard"],
    sector: "restaurants",
  },
  {
    slug: "mawid",
    priceKey: "mawid",
    name: "Mawid",
    forWhom: "For clinics",
    items: ["bookings", "googleBusiness", "whatsappBusiness", "bot"],
    sector: "clinics",
  },
  {
    slug: "dukkan",
    priceKey: "dukkan",
    name: "Dukkan",
    forWhom: "For stores",
    items: ["simpleStore", "whatsappBusiness", "productPreview", "socialTemplates", "productEntry"],
  },
];

export const monthlyPackage: typeof monthlyPackageAr = {
  slug: "dimaMaak",
  priceKey: "dimaMaak",
  name: "Dima Maak",
  forWhom: "After launch, we stay with you every month",
  items: ["maintenance", "contentPlan", "ads"],
  suffix: "per month + ad budget",
};

export const priceGroups: typeof priceGroupsAr = [
  {
    slug: "sites",
    title: "Websites and systems",
    items: [
      { key: "landingPage", name: "Landing page", details: "One page, WhatsApp button, mobile-friendly" },
      { key: "profileSite", name: "Business website", details: "3 to 5 pages, contact, map" },
      { key: "advancedSite", name: "Advanced company or clinic website", details: "Up to 10 pages, two languages, dark mode, full SEO" },
      { key: "qrMenu", name: "QR digital menu", details: "Sections, items and prices, with a QR code for tables" },
      { key: "orderMenu", name: "Menu with ordering", details: "Menu + cart + orders arrive on WhatsApp" },
      { key: "restaurantOrders", name: "Restaurant ordering system", details: "Menu + orders + dashboard + order alerts" },
      { key: "bookings", name: "Booking system", details: "Appointments for clinics or salons + dashboard + reminders" },
      { key: "simpleStore", name: "Simple store", details: "Products + cart + orders on WhatsApp" },
      { key: "fullStore", name: "Full store", details: "Accounts, tracking, dashboard, cities and delivery" },
      { key: "inventoryStore", name: "Store with inventory and reports", details: "Batches, expiry dates, profit and reports" },
      { key: "webApp", name: "Internal system (Web App)", details: "Inventory, orders, or reports for your business" },
      { key: "customPwa", name: "Custom app (PWA)", details: "Installs on the phone, works offline, sends notifications" },
      { key: "loyaltyCard", name: "Digital loyalty card", details: "A stamp every visit, the tenth one is free" },
      { name: "Redesign of an old website", details: "You have a site, but it's outdated and doesn't work for you", label: "70% of a new site's price" },
      { key: "speedSeo", name: "Speed and SEO tune-up", details: "For an existing site, and we show you the difference in numbers" },
    ],
  },
  {
    slug: "addons",
    title: "Website add-ons",
    items: [
      { key: "pwaConvert", name: "Turn your website into an installable app (PWA)" },
      { key: "push", name: "Push notifications", details: "For customers or admins" },
      { key: "aiAssistant", name: "AI assistant on your website" },
      { key: "payments", name: "Online payments on your website", details: "Sadad, Edfali, and local cards" },
      { name: "Second-language version", label: "30% of the site's price" },
      { key: "form", name: "Contact or booking form" },
      { key: "productPreview", name: "Your products show with image and price on WhatsApp and Google" },
      { key: "domainHosting", name: "Domain and hosting setup" },
      { key: "domainEmail", name: "Email with your business name", details: "e.g. info@yourbusiness.ly" },
      { key: "analytics", name: "Meta Pixel and Google Analytics setup", details: "So you know whether your ads brought customers" },
      { key: "productEntry", name: "Adding products to your store", details: "Photos, prices and categories", note: "per 50 products" },
    ],
  },
  {
    slug: "identity",
    title: "Brand identity",
    items: [
      { key: "logo", name: "Logo" },
      { key: "briefIdentity", name: "Brief identity", details: "Logo, colors, fonts" },
      { key: "fullIdentity", name: "Full identity + usage guide" },
      { key: "socialTemplates", name: "Social media templates", details: "10 templates" },
      { key: "printedMenu", name: "Printed menu" },
    ],
  },
  {
    slug: "setup",
    title: "Digital setup",
    items: [
      { name: "Digital audit", details: "We look at where your business stands and tell you what helps now", label: "Free" },
      {
        key: "ideaStudy",
        name: "Preliminary idea study",
        details: "Target customer, competitors, rough costs, pricing, break-even, and a digital presence plan. Not a bank or official study",
      },
      { key: "googleBusiness", name: "Google Business and Google Maps" },
      { key: "whatsappBusiness", name: "WhatsApp Business", details: "Catalog, quick replies, automatic messages" },
      { key: "socialPages", name: "Social media pages cleanup" },
      { key: "bot", name: "Auto-reply bot", details: "Messenger or WhatsApp" },
      { key: "ordersSetup", name: "Organizing how orders come in" },
      { key: "reviewCard", name: "QR review card", details: "On the table or counter, opens your Google review page" },
      { key: "businessCard", name: "Digital business card", details: "QR or NFC that saves your number and links" },
      { key: "training", name: "Training for you and your staff", note: "per session" },
    ],
  },
  {
    slug: "monthly",
    title: "Monthly and content",
    items: [
      { key: "maintenance", name: "Website maintenance and small edits", note: "per month" },
      { key: "contentPlan", name: "Content plan + 8 posts", note: "per month" },
      { key: "ads", name: "Paid ads management", note: "per month + ad budget" },
      { key: "googleBusinessMonthly", name: "Google Business management", details: "Replying to reviews, posts, photos", note: "per month" },
      { key: "copywriting", name: "Website copy or 10 product descriptions" },
      { key: "photography", name: "Product photography", details: "With a freelance photographer" },
      { key: "reels", name: "Reels editing", details: "From your own videos", note: "per reel" },
    ],
  },
  {
    slug: "occasions",
    title: "Occasions",
    items: [
      {
        key: "invitation",
        name: "Digital invitation for occasions",
        details: "An animated page with music, a countdown, time, place and map, and one link to share on WhatsApp",
      },
      { key: "rsvp", name: "Add-on: RSVP", details: "Guests reply, and you see the list" },
      { key: "gallery", name: "Add-on: photo gallery", details: "Your photos inside the invitation" },
      { key: "guestName", name: "Add-on: each guest's name on their invitation", details: "Every guest gets a link with their name" },
    ],
  },
  {
    slug: "students",
    title: "For students",
    items: [
      { key: "studentReview", name: "Graduation project review and mentoring (IT)", details: "You build it, we review your code and design and guide you" },
      { key: "studentSlides", name: "Presentation design", details: "From your own content, clear and well organized" },
      { key: "studentEditing", name: "Formatting and proofreading", details: "For the research you wrote" },
      { key: "studentDefense", name: "Defense preparation", details: "Practice the presentation and the likely questions" },
    ],
  },
];

export const pricingNotes: typeof pricingNotesAr = [
  "50% upfront before we start, and 50% before final delivery or launch.",
  "Payment methods: cash, bank transfer, or local e-wallets.",
  "Monthly services have a 3-month minimum, with a discount if you pay 6 or 12 months upfront.",
  "The ad budget is always separate from the service fee.",
  "Your domain and hosting have a separate yearly fee.",
  "The digital audit is free for serious businesses.",
  "Special projects (large systems, packaging, professional video): quoted per project.",
];
