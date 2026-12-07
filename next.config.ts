import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The phone build is a static export bundled into the native app.
  output: "export",
  trailingSlash: true,
  // The active language comes from a client cookie, so every page is static.
  cacheComponents: false,
  images: {
    unoptimized: true,
  },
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
