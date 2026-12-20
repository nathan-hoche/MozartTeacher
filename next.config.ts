import type { NextConfig } from "next";

// Set at build time for sub-path hosting (e.g. GitHub Pages project sites);
// empty for the Android/Capacitor build, which serves from the root.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  // The phone build is a static export bundled into the native app.
  output: "export",
  trailingSlash: true,
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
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
