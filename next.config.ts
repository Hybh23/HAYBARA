import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // موقع ثابت بالكامل: بلا سيرفر، يتنشر على أي استضافة مجانية.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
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
