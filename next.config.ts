import type { NextConfig } from "next";

const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
console.log(
  `[build check] NEXT_PUBLIC_MAPBOX_TOKEN: ${
    token ? `present, starts "${token.slice(0, 3)}", length ${token.length}` : "MISSING"
  }`,
);

const nextConfig: NextConfig = {
  /* config options here */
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
