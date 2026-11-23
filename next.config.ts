import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page in this app reads live queue and booking data, so static
  // prerendering of the shell brings no benefit and only adds complexity.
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
