import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // Dev only: allow opening the dev server via 127.0.0.1 as well as localhost (HMR websocket).
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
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
