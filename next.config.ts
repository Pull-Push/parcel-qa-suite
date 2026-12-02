import type { NextConfig } from "next";

if (!process.env.NEXT_PUBLIC_MAPBOX_TOKEN) {
  throw new Error(
    "NEXT_PUBLIC_MAPBOX_TOKEN is not set. Add it to .env.local (local) " +
      "or to the project's Environment Variables in Vercel (deploys).",
  );
}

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
