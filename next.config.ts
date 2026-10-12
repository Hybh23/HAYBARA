import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // موقع ثابت بالكامل: بلا سيرفر، يتنشر على أي استضافة مجانية.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // صفحة 404 وحدة لكل الموقع (src/app/global-not-found.tsx)، لأن عندنا layout لكل لغة
  experimental: { globalNotFound: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
