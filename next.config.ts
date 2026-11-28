import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The active language comes from a cookie, so every page is rendered per
  // request. That keeps server HTML and the first client render identical
  // (no language flash, no hydration mismatch).
  cacheComponents: false,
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
